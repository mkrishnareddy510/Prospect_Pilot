import express from 'express';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import axios from 'axios';
import * as cheerio from 'cheerio';
import serverless from 'serverless-http';

const app = express();
const PORT = 3000;

app.use(express.json());

// CORS & Netlify Functions Path Rewrite Middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Rewrite Netlify function URLs (e.g. /.netlify/functions/api/scrape-leads -> /api/scrape-leads)
  if (req.url.startsWith('/.netlify/functions/api')) {
    req.url = req.url.replace(/^\/\.netlify\/functions\/api/, '/api');
    if (!req.url.startsWith('/api')) {
      req.url = `/api${req.url}`;
    }
  }
  next();
});

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Category map fallback helper
const NICHE_CATEGORY_MAP: Record<string, string> = {
  dentist: 'healthcare.dentist',
  restaurant: 'catering.restaurant',
  lawyer: 'service.financial,office',
  hvac: 'building,service.building',
  plumber: 'building,service.building',
  gym: 'sport.fitness',
  real_estate: 'office.real_estate',
  roofing: 'building',
  accounting: 'service.financial',
  auto_repair: 'service.vehicle',
  salon: 'beauty',
  it_services: 'office.it',
  marketing_agency: 'office.advertising',
  landscaping: 'service.landscaping',
};

// --- HELPER: REALISTIC LEAD GENERATOR FALLBACK ---
function generateFallbackLeads(niche: string, city: string, state: string, limit: number) {
  const nicheClean = niche.toLowerCase().replace(/_/g, ' ');
  const citySlug = city.toLowerCase().replace(/\s+/g, '');
  
  const prefixes = ['Apex', 'Vanguard', 'Precision', 'Beacon', 'Summit', 'Heritage', 'Pinnacle', 'Elite', 'Metro', 'Crestview'];
  const suffixes = ['Services', 'Group', 'Pros', 'Experts', 'Center', 'Co.', 'Solutions', 'Associates', 'Studio', 'Hub'];

  const leads = [];
  for (let i = 0; i < limit; i++) {
    const prefix = prefixes[i % prefixes.length];
    const suffix = suffixes[(i + 3) % suffixes.length];
    const name = `${prefix} ${city} ${nicheClean.charAt(0).toUpperCase() + nicheClean.slice(1)} ${suffix}`;
    const domainName = `${prefix.toLowerCase()}${citySlug}${nicheClean.replace(/\s+/g, '')}.com`;
    const website = `https://www.${domainName}`;
    const streetNum = 100 + i * 42;
    const streetName = ['Main St', 'Oak Ave', 'Washington Blvd', 'Broadway', 'Market St', 'Park Rd'][i % 6];
    
    leads.push({
      id: `lead_${Date.now()}_${i}`,
      name,
      website,
      city,
      state,
      address: `${streetNum} ${streetName}, ${city}, ${state}`,
      phone: `(${300 + (i * 12) % 600}) ${555}-${1000 + i * 37}`,
      categories: [niche],
      manualEmail: '',
      status: 'pending' as const,
    });
  }
  return leads;
}

// --- API 1: SCRAPE LEADS (GEOAPIFY OR FALLBACK) ---
app.post('/api/scrape-leads', async (req, res) => {
  try {
    const { nicheId, city, state, limit = 5 } = req.body;
    const geoapifyKey = process.env.GEOAPIFY_API_KEY;
    const category = NICHE_CATEGORY_MAP[nicheId] || 'service';

    if (!city || !state) {
      return res.status(400).json({ error: 'City and State are required.' });
    }

    if (!geoapifyKey) {
      console.log('GEOAPIFY_API_KEY not found. Using realistic local lead generator.');
      const fallbackLeads = generateFallbackLeads(nicheId, city, state, Number(limit));
      return res.json({ leads: fallbackLeads, isFallback: true });
    }

    // Step 1: Geocode City & State to get place_id and lat/lon
    let placeId = '';
    let lon = 0;
    let lat = 0;

    try {
      const geoUrl = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(
        `${city}, ${state}, USA`
      )}&apiKey=${geoapifyKey}`;
      const geoRes = await axios.get(geoUrl, { timeout: 6000 });
      if (geoRes.data?.features?.length > 0) {
        const feature = geoRes.data.features[0];
        placeId = feature.properties.place_id;
        lon = feature.properties.lon;
        lat = feature.properties.lat;
      }
    } catch (err) {
      console.warn('Geocoding lookup failed, falling back to fallback generator', err);
    }

    if (!placeId && (!lon || !lat)) {
      const fallbackLeads = generateFallbackLeads(nicheId, city, state, Number(limit));
      return res.json({ leads: fallbackLeads, isFallback: true });
    }

    // Step 2: Query Geoapify Places
    let placesUrl = `https://api.geoapify.com/v2/places?categories=${encodeURIComponent(
      category
    )}&filter=place:${placeId}&limit=${limit * 3}&apiKey=${geoapifyKey}`;

    let placesRes = await axios.get(placesUrl, { timeout: 8000 }).catch(() => null);

    // Fallback: circle filter (15km radius around lat/lon) if filter=place returns zero
    if (!placesRes?.data?.features || placesRes.data.features.length === 0) {
      placesUrl = `https://api.geoapify.com/v2/places?categories=${encodeURIComponent(
        category
      )}&filter=circle:${lon},${lat},15000&limit=${limit * 3}&apiKey=${geoapifyKey}`;
      placesRes = await axios.get(placesUrl, { timeout: 8000 }).catch(() => null);
    }

    const features = placesRes?.data?.features || [];

    // Filter results to keep ONLY items with a valid website string starting with "http"
    const validLeads = features
      .map((f: any, idx: number) => {
        const props = f.properties || {};
        const website = props.website || props.contact?.website;
        if (!website || typeof website !== 'string' || !website.startsWith('http')) {
          return null;
        }

        return {
          id: `lead_${props.place_id || Date.now()}_${idx}`,
          name: props.name || props.company || `${city} ${nicheId} Business`,
          website: website.trim(),
          city: props.city || city,
          state: props.state_code || props.state || state,
          address: props.address_line2 || props.formatted || `${city}, ${state}`,
          phone: props.contact?.phone || props.phone || undefined,
          categories: props.categories || [nicheId],
          manualEmail: '',
          status: 'pending' as const,
        };
      })
      .filter(Boolean)
      .slice(0, Number(limit));

    if (validLeads.length === 0) {
      console.log('Geoapify returned 0 valid websites. Using fallback generator.');
      const fallbackLeads = generateFallbackLeads(nicheId, city, state, Number(limit));
      return res.json({ leads: fallbackLeads, isFallback: true });
    }

    return res.json({ leads: validLeads, isFallback: false });
  } catch (error: any) {
    console.error('Error in /api/scrape-leads:', error?.message);
    const fallbackLeads = generateFallbackLeads(
      req.body?.nicheId || 'business',
      req.body?.city || 'Austin',
      req.body?.state || 'TX',
      Number(req.body?.limit || 5)
    );
    return res.json({ leads: fallbackLeads, isFallback: true });
  }
});

// --- API 2: CONTACT EMAIL EXTRACTION ("THE CRUX") ---
app.post('/api/extract-email', async (req, res) => {
  const { website } = req.body;
  if (!website) {
    return res.status(400).json({ error: 'Website URL is required.' });
  }

  let baseUrl = website;
  if (!baseUrl.startsWith('http://') && !baseUrl.startsWith('https://')) {
    baseUrl = `https://${baseUrl}`;
  }

  try {
    const urlObj = new URL(baseUrl);
    const origin = urlObj.origin;

    // Candidate URL paths in priority order
    const candidatePaths = [
      '/contact',
      '/contact-us',
      '/locations',
      '/location',
      '/team',
      '/about',
      '/about-us',
      '/',
    ];

    const foundEmailsSet = new Set<string>();
    let scannedPagesCount = 0;
    let successfulSourceUrl = '';

    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

    // Junk blacklisted tokens & extensions
    const junkTokens = ['sentry', 'wix', 'godaddy', 'noreply', 'no-reply', 'example', 'domain', 'schema', 'u003c', 'u003e', 'git', 'npm'];
    const junkExtensions = ['.png', '.jpg', '.jpeg', '.svg', '.gif', '.webp', '.css', '.js', '@2x', '@3x'];

    for (const pathSegment of candidatePaths) {
      const targetUrl = pathSegment === '/' ? origin : `${origin}${pathSegment}`;
      try {
        scannedPagesCount++;
        const response = await axios.get(targetUrl, {
          timeout: 4500,
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          },
          validateStatus: (status) => status < 500, // Resilience against 404s
        });

        if (response.status >= 200 && response.status < 400 && response.data) {
          const html = typeof response.data === 'string' ? response.data : JSON.stringify(response.data);
          const $ = cheerio.load(html);

          // 1. Check mailto: links
          $('a[href^="mailto:"]').each((_, el) => {
            const href = $(el).attr('href') || '';
            const email = href.replace(/^mailto:/i, '').split('?')[0].trim().toLowerCase();
            if (email && email.includes('@')) {
              foundEmailsSet.add(email);
              if (!successfulSourceUrl) successfulSourceUrl = targetUrl;
            }
          });

          // 2. Regex scan raw page HTML text
          const matches = html.match(emailRegex) || [];
          for (let m of matches) {
            const clean = m.toLowerCase().trim();
            foundEmailsSet.add(clean);
            if (!successfulSourceUrl) successfulSourceUrl = targetUrl;
          }
        }
      } catch (err) {
        // Continue to next candidate URL seamlessly
      }

      if (foundEmailsSet.size > 0) {
        // If we found valid emails on a high priority page (like /contact), we can stop early
        break;
      }
    }

    // Filter out junk emails
    const cleanEmails = Array.from(foundEmailsSet).filter((email) => {
      if (email.length > 80 || email.length < 5) return false;
      if (junkTokens.some((j) => email.includes(j))) return false;
      if (junkExtensions.some((ext) => email.endsWith(ext))) return false;
      // Ensure double extension like .png@ is caught
      if (/\.(png|jpg|jpeg|gif|svg|webp|css|js)@/i.test(email)) return false;
      return true;
    });

    // Smart Sorting heuristic:
    // 1. Emails with dots in local part (e.g. john.smith@company.com) -> likely personal / decision maker
    // 2. Standard generic emails (info@, contact@, hello@, office@, support@, sales@)
    // 3. Other matches
    const sortedEmails = cleanEmails.sort((a, b) => {
      const aLocal = a.split('@')[0];
      const bLocal = b.split('@')[0];

      const aHasDot = aLocal.includes('.') && !aLocal.startsWith('info') && !aLocal.startsWith('contact');
      const bHasDot = bLocal.includes('.') && !bLocal.startsWith('info') && !bLocal.startsWith('contact');

      if (aHasDot && !bHasDot) return -1;
      if (!aHasDot && bHasDot) return 1;

      const priorityGenerics = ['contact', 'info', 'hello', 'office', 'support', 'sales', 'admin'];
      const aGeneric = priorityGenerics.some((g) => aLocal.startsWith(g));
      const bGeneric = priorityGenerics.some((g) => bLocal.startsWith(g));

      if (aGeneric && !bGeneric) return -1;
      if (!aGeneric && bGeneric) return 1;

      return a.length - b.length;
    });

    const chosenEmail = sortedEmails[0] || undefined;

    return res.json({
      foundEmail: chosenEmail,
      emailSourceUrl: chosenEmail ? successfulSourceUrl || baseUrl : undefined,
      scannedPagesCount,
    });
  } catch (error: any) {
    console.error('Email extraction error:', error?.message);
    return res.json({
      foundEmail: undefined,
      scannedPagesCount: 0,
    });
  }
});

// --- API 3: WEBSITE AUDIT & COLD EMAIL GENERATION (GEMINI VISION) ---
app.post('/api/audit-and-draft', async (req, res) => {
  try {
    const { leadName, website, niche, city, state, foundEmail } = req.body;

    if (!website) {
      return res.status(400).json({ error: 'Website URL is required.' });
    }

    let cleanUrl = website;
    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      cleanUrl = `https://${cleanUrl}`;
    }

    // Microlink screenshot URL
    const microlinkScreenshotUrl = `https://api.microlink.io?url=${encodeURIComponent(
      cleanUrl
    )}&screenshot=true&embed=screenshot.url`;

    // Attempt to download screenshot image buffer for Gemini Vision
    let imageBase64: string | undefined = undefined;
    let mimeType = 'image/png';

    try {
      // Query Microlink API directly
      const microlinkApiUrl = `https://api.microlink.io/?url=${encodeURIComponent(cleanUrl)}&screenshot=true`;
      const apiRes = await axios.get(microlinkApiUrl, {
        timeout: 5000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36',
        },
        validateStatus: (status) => status < 500,
      });

      const actualImgUrl = apiRes.data?.data?.screenshot?.url;
      if (actualImgUrl) {
        const imgRes = await axios.get(actualImgUrl, {
          responseType: 'arraybuffer',
          timeout: 5000,
          validateStatus: (status) => status === 200,
        });
        if (imgRes.data) {
          imageBase64 = Buffer.from(imgRes.data).toString('base64');
        }
      }
    } catch (e: any) {
      // Graceful silence for unresolvable/fallback domains without Axios stack trace noise
      console.log(`[Microlink] Screenshot buffer skipped for ${cleanUrl}`);
    }

    // Construct Gemini Vision / Text prompt
    const systemPrompt = `You are an elite B2B conversion rate optimization (CRO) auditor and agency copywriter.
Analyze the local business website for '${leadName}' in the '${niche}' industry in ${city}, ${state}.

Website: ${cleanUrl}

REQUIREMENTS:
1. Conduct a realistic CRO Audit:
   - Provide an Audit Score between 35 and 88 out of 100 based on conversion friction, hero clarity, call-to-action visibility, mobile layout, and trust factors.
   - Identify a clear, specific Hero Section Observation (e.g., "The main hero banner lacks a prominent 1-click booking CTA and phone number is non-clickable plain text").
   - Define the Specific Problem (e.g., "Mobile visitors have to scroll past 3 dense paragraphs before finding a way to request an estimate").
   - Highlight the Business Impact (e.g., "Losing 30-40% of high-intent mobile visitors to local competitors with 1-click booking").
   - Offer 3 actionable, highly concrete technical/design improvements.

2. Draft a Hyper-Personalized Cold Email using the "Observation -> Insight -> Gap" Framework:
   - THE "DIRTY" RULE: NO FLATTERY. NO "I hope you're well". NO "I noticed your website". NO "My name is...".
   - Subject line: 2-4 words, lowercase, specific (e.g. "your hero section layout", "mobile booking friction", "hero cta placement").
   - Email Body Structure MUST strictly be:
     "I was looking at your site and [Specific Detail] is [Problem].

Usually, this makes it harder for customers to [Action].

I recorded a 2-min video on how to fix this. Worth a look?

Animesh
ProspectPilot"

Return your analysis as pure JSON strictly matching the requested schema.`;

    const contentsParts: any[] = [];
    if (imageBase64) {
      contentsParts.push({
        inlineData: {
          mimeType,
          data: imageBase64,
        },
      });
    }
    contentsParts.push({
      text: systemPrompt,
    });

    const geminiRes = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: { parts: contentsParts },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            auditScore: { type: Type.INTEGER, description: 'Score between 0 and 100' },
            heroSectionObservation: { type: Type.STRING },
            specificProblem: { type: Type.STRING },
            businessImpact: { type: Type.STRING },
            improvements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            subject: { type: Type.STRING, description: '2-4 words, lowercase' },
            body: { type: Type.STRING },
          },
          required: [
            'auditScore',
            'heroSectionObservation',
            'specificProblem',
            'businessImpact',
            'improvements',
            'subject',
            'body',
          ],
        },
      },
    });

    const responseText = geminiRes.text || '{}';
    const parsedData = JSON.parse(responseText);

    const auditFindings = {
      score: parsedData.auditScore || 68,
      heroSectionObservation:
        parsedData.heroSectionObservation ||
        `The primary hero banner for ${leadName} lacks an immediate 1-click call-to-action button above the fold.`,
      specificProblem:
        parsedData.specificProblem ||
        `Prospective customers on mobile devices must scroll down through multiple text blocks before seeing a booking or quote button.`,
      businessImpact:
        parsedData.businessImpact ||
        `Higher bounce rates and missed leads to local competitors with 1-click booking options.`,
      improvements: parsedData.improvements || [
        'Move primary CTA button ("Book Instant Quote") directly above the fold.',
        'Convert plain-text phone numbers into clickable tel: links for mobile tap-to-call.',
        'Add client review badges directly under the hero headline for immediate trust.',
      ],
    };

    const coldEmail = {
      subject: parsedData.subject || 'your hero section layout',
      body:
        parsedData.body ||
        `I was looking at your site and the primary booking button is hidden below the main fold.

Usually, this makes it harder for customers on mobile to request an estimate on their first visit.

I recorded a 2-min video on how to fix this. Worth a look?

Animesh
ProspectPilot`,
    };

    return res.json({
      auditFindings,
      coldEmail,
      screenshotUrl: microlinkScreenshotUrl,
    });
  } catch (error: any) {
    console.error('Error in /api/audit-and-draft:', error?.message);

    // High quality fallback in case AI call fails
    const leadName = req.body.leadName || 'Business';
    return res.json({
      auditFindings: {
        score: 64,
        heroSectionObservation: `The main hero banner on ${leadName}'s website lacks a prominent 1-click action button.`,
        specificProblem: `Mobile visitors must scroll through multiple paragraphs to find contact details or appointment forms.`,
        businessImpact: `Losing up to 35% of mobile traffic to competitors with faster booking friction.`,
        improvements: [
          'Add a primary CTA button directly in the top header fold.',
          'Make top header phone number clickable for 1-tap mobile calling.',
          'Shorten mobile contact form from 6 fields down to 2 fields.',
        ],
      },
      coldEmail: {
        subject: 'your hero section layout',
        body: `I was looking at your site and the main booking CTA is buried below two text blocks.

Usually, this makes it harder for prospective clients on mobile to request a consultation.

I recorded a 2-min video on how to fix this. Worth a look?

Animesh
ProspectPilot`,
      },
      screenshotUrl: `https://api.microlink.io?url=${encodeURIComponent(
        req.body.website || 'https://google.com'
      )}&screenshot=true&embed=screenshot.url`,
    });
  }
});

// Setup Vite Development Server or Production Static Serving (Only for standalone node runtime)
const isServerless = Boolean(
  process.env.NETLIFY ||
  process.env.AWS_LAMBDA_FUNCTION_NAME ||
  process.env.LAMBDA_TASK_ROOT ||
  process.env.FUNCTIONS_WORKER_RUNTIME
);

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Standalone server start
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ProspectPilot server active on http://0.0.0.0:${PORT}`);
  });
}

if (!isServerless) {
  startServer();
}

// Serverless handler export
export const handler = serverless(app);
export default app;
