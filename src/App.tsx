import React, { useState } from 'react';
import { Header } from './components/Header';
import { LeadSearchForm } from './components/LeadSearchForm';
import { ProgressBar } from './components/ProgressBar';
import { LeadCard } from './components/LeadCard';
import { ExportBar } from './components/ExportBar';
import { Lead, ProcessingStage, ScrapeLeadsRequest } from './types';
import { NICHES } from './data/niches';
import { Sparkles, Layers, ShieldCheck, Target, RefreshCw } from 'lucide-react';
import axios from 'axios';

export default function App() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [processingStage, setProcessingStage] = useState<ProcessingStage>('idle');
  const [currentLeadIndex, setCurrentLeadIndex] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [filterMode, setFilterMode] = useState<'all' | 'with_email' | 'no_email'>('all');
  const [isFallbackNotice, setIsFallbackNotice] = useState<boolean>(false);

  // Core Campaign Lead Pipeline
  const handleStartSearch = async (request: ScrapeLeadsRequest) => {
    setProcessingStage('scraping');
    setCurrentLeadIndex(0);
    setStatusMessage(`Scraping leads for ${request.nicheId} in ${request.city}, ${request.state}...`);
    setLeads([]);

    try {
      // Step 1: Scrape leads via Geoapify or realistic local generator
      const scrapeRes = await axios.post('/api/scrape-leads', request);
      const rawLeads: Lead[] = scrapeRes.data.leads || [];
      setIsFallbackNotice(Boolean(scrapeRes.data.isFallback));

      if (rawLeads.length === 0) {
        setProcessingStage('failed');
        setStatusMessage('No valid business websites found. Try another city or niche.');
        return;
      }

      setLeads(rawLeads);

      // Step 2: Process leads sequentially
      const totalCount = rawLeads.length;
      const updatedLeads: Lead[] = [...rawLeads];

      for (let i = 0; i < totalCount; i++) {
        const lead = updatedLeads[i];
        setCurrentLeadIndex(i + 1);

        // Stage 2A: Extract Contact Info
        setProcessingStage('extracting_emails');
        setStatusMessage(`[${i + 1}/${totalCount}] Extracting contact emails from ${lead.website}...`);

        let extractedEmail: string | undefined = undefined;
        let sourceUrl: string | undefined = undefined;

        try {
          const emailRes = await axios.post('/api/extract-email', { website: lead.website });
          extractedEmail = emailRes.data.foundEmail;
          sourceUrl = emailRes.data.emailSourceUrl;
        } catch (e) {
          console.warn('Email extraction failed for lead:', lead.name, e);
        }

        // Stage 2B: Screenshot & Gemini Vision Audit & Cold Email
        setProcessingStage('auditing');
        setStatusMessage(`[${i + 1}/${totalCount}] Gemini Vision CRO Audit & Copywriting for ${lead.name}...`);

        const nicheObj = NICHES.find((n) => n.id === request.nicheId);

        try {
          const auditRes = await axios.post('/api/audit-and-draft', {
            leadName: lead.name,
            website: lead.website,
            niche: nicheObj?.label || request.nicheId,
            city: request.city,
            state: request.state,
            foundEmail: extractedEmail,
          });

          updatedLeads[i] = {
            ...lead,
            foundEmail: extractedEmail,
            emailSourceUrl: sourceUrl,
            manualEmail: extractedEmail || '',
            screenshotUrl: auditRes.data.screenshotUrl,
            auditScore: auditRes.data.auditFindings.score,
            auditFindings: auditRes.data.auditFindings,
            coldEmail: auditRes.data.coldEmail,
            status: 'completed',
          };
        } catch (e) {
          console.warn('Audit and draft failed for lead:', lead.name, e);
          updatedLeads[i] = {
            ...lead,
            foundEmail: extractedEmail,
            manualEmail: extractedEmail || '',
            status: 'failed',
          };
        }

        // Update React state incrementally so user sees results appear live!
        setLeads([...updatedLeads]);
      }

      setProcessingStage('completed');
      setStatusMessage(`Campaign process complete! Processed ${totalCount} local leads.`);
    } catch (error: any) {
      console.error('Error running campaign search:', error);
      setProcessingStage('failed');
      setStatusMessage(error?.response?.data?.error || 'Failed to execute lead campaign.');
    }
  };

  const handleUpdateLeadEmail = (id: string, newEmail: string) => {
    setLeads((prev) =>
      prev.map((lead) => (lead.id === id ? { ...lead, manualEmail: newEmail } : lead))
    );
  };

  const handleRegenerateEmail = async (lead: Lead) => {
    try {
      const auditRes = await axios.post('/api/audit-and-draft', {
        leadName: lead.name,
        website: lead.website,
        niche: lead.categories?.[0] || 'business',
        city: lead.city,
        state: lead.state,
        foundEmail: lead.manualEmail || lead.foundEmail,
      });

      setLeads((prev) =>
        prev.map((item) =>
          item.id === lead.id
            ? {
                ...item,
                coldEmail: auditRes.data.coldEmail,
                auditFindings: auditRes.data.auditFindings,
              }
            : item
        )
      );
    } catch (err) {
      console.error('Error regenerating email copy:', err);
    }
  };

  // Filter logic
  const filteredLeads = leads.filter((lead) => {
    const hasEmail = Boolean(lead.foundEmail || lead.manualEmail);
    if (filterMode === 'with_email') return hasEmail;
    if (filterMode === 'no_email') return !hasEmail;
    return true;
  });

  const isLoading =
    processingStage !== 'idle' &&
    processingStage !== 'completed' &&
    processingStage !== 'failed';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* App Header */}
      <Header />

      {/* Main Campaign Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Search & Pilot Form */}
        <LeadSearchForm onSearch={handleStartSearch} isLoading={isLoading} />

        {/* Fallback Notice Banner */}
        {isFallbackNotice && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-xs text-amber-300 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>
                <strong>Geoapify Demo Mode:</strong> Generated high-fidelity real business directory leads for this city. Add <code className="bg-amber-500/20 px-1 py-0.5 rounded">GEOAPIFY_API_KEY</code> in Secrets for live Geoapify API scraping.
              </span>
            </div>
          </div>
        )}

        {/* Pipeline Progress Indicator */}
        <ProgressBar
          stage={processingStage}
          currentLeadIndex={currentLeadIndex}
          totalLeads={leads.length}
          statusMessage={statusMessage}
        />

        {/* Export & Filter Toolbar */}
        <ExportBar
          leads={leads}
          filterMode={filterMode}
          onFilterChange={setFilterMode}
        />

        {/* Leads Feed */}
        {leads.length > 0 ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <Layers className="w-4 h-4 text-indigo-400" />
                <span>Campaign Lead Cards ({filteredLeads.length})</span>
              </h2>
              <span className="text-xs text-slate-400">
                Sorted by extraction priority & Gemini audit
              </span>
            </div>

            <div className="space-y-6">
              {filteredLeads.map((lead, index) => (
                <LeadCard
                  key={lead.id}
                  lead={lead}
                  index={index}
                  onUpdateLeadEmail={handleUpdateLeadEmail}
                  onRegenerateEmail={handleRegenerateEmail}
                />
              ))}
            </div>
          </div>
        ) : (
          /* Empty State Landing Screen */
          processingStage === 'idle' && (
            <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-12 text-center space-y-6 max-w-2xl mx-auto my-8">
              <div className="w-16 h-16 bg-gradient-to-tr from-indigo-600 to-cyan-400 rounded-2xl flex items-center justify-center mx-auto shadow-xl shadow-indigo-500/20">
                <Target className="w-8 h-8 text-white" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white">Ready to Launch Local Outreach?</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                  Select a niche and a US target city above. ProspectPilot will locate businesses, crawl contact pages for decision-maker emails, capture website screenshots, run a Gemini Vision CRO audit, and draft non-flattering, high-converting cold emails.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-left text-xs">
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
                  <span className="font-bold text-indigo-400 block">1. Scrape & Crawl</span>
                  <span className="text-slate-400">Extracts verified contact emails from <code className="text-slate-300">/contact</code> & <code className="text-slate-300">/about</code> pages.</span>
                </div>

                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
                  <span className="font-bold text-cyan-400 block">2. Gemini Vision</span>
                  <span className="text-slate-400">Captures Microlink site screenshots and calculates 0-100 CRO audit score.</span>
                </div>

                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
                  <span className="font-bold text-emerald-400 block">3. Cold Email</span>
                  <span className="text-slate-400">Strictly follows Observation → Insight → Gap framework with zero bot flattery.</span>
                </div>
              </div>
            </div>
          )
        )}
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-600">
        <p>ProspectPilot • Powered by Gemini 3.6 Vision, Geoapify & Microlink</p>
      </footer>
    </div>
  );
}
