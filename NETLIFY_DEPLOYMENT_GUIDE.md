# ProspectPilot - Netlify Deployment Guide

This guide provides step-by-step instructions for deploying **ProspectPilot** to [Netlify](https://www.netlify.com/), including the required environment variables (secrets), build settings, and routing configuration.

---

## 📋 Required Environment Variables (Secrets)

Set these environment variables in your Netlify site configuration before or immediately after deploying.

| Secret Key | Required? | Example / Value | Description |
| :--- | :--- | :--- | :--- |
| **`GEMINI_API_KEY`** | **REQUIRED** | `AIzaSy...` | Your Google Gemini API Key. Used for CRO website audits and cold email copywriting. |
| **`GEOAPIFY_API_KEY`** | Optional | `a1b2c3d4...` | Used for live Geoapify US local business directory scraping. (App automatically uses high-fidelity realistic directory fallback if omitted). |
| **`NODE_ENV`** | **REQUIRED** | `production` | Ensures Express runs in production mode. |

---

## 🛠️ How to Add Secrets in Netlify (Step-by-Step)

### Option A: Via Netlify Web Dashboard (Recommended)

1. Log into your **[Netlify Dashboard](https://app.netlify.com)**.
2. Select your site (or create a new site from GitHub / ZIP upload).
3. In the left sidebar, navigate to **Site configuration** → **Environment variables**.
4. Click **Add a variable** (or **Import from .env**).
5. Add each secret key and value:
   - Key: `GEMINI_API_KEY`
     Value: `YOUR_ACTUAL_GEMINI_API_KEY`
   - Key: `GEOAPIFY_API_KEY` (Optional)
     Value: `YOUR_ACTUAL_GEOAPIFY_API_KEY`
   - Key: `NODE_ENV`
     Value: `production`
6. Click **Save**.
7. If you added or updated environment variables after a build, trigger a new build by going to **Deploys** → **Trigger deploy** → **Clear cache and deploy site**.

---

## 🚀 Build & Deployment Settings

When deploying via Git (GitHub / GitLab / Bitbucket), Netlify will automatically detect the settings from `netlify.toml`. If you set them manually in Netlify, use these values:

- **Build Command:** `npm run build`
- **Publish Directory:** `dist`
- **Functions Directory:** `netlify/functions`
- **Node.js Version:** `18.x` or `20.x` (Set `NODE_VERSION` = `20` in Environment Variables if needed)

---

## 📁 Repository Configuration Files Included

The following files have already been configured in this project for Netlify compatibility:

1. **`netlify.toml`**: Configures build output paths and proxies all `/api/*` endpoints to Netlify serverless functions while routing client routes to `index.html`.
2. **`netlify/functions/api.ts`**: Express serverless wrapper using `serverless-http` to handle backend endpoints on Netlify's serverless infrastructure.

---

## 🔑 How to Get a Free Gemini API Key

1. Go to **[Google AI Studio](https://aistudio.google.com/app/apikey)**.
2. Click **Create API Key**.
3. Copy the generated API key and paste it as `GEMINI_API_KEY` in Netlify Environment Variables.

---

## ✅ Deployment Verification Checklist

- [ ] Repository connected to Netlify or ZIP uploaded.
- [ ] `GEMINI_API_KEY` set in Netlify Site Configuration → Environment Variables.
- [ ] Deploy completed successfully.
- [ ] Test searching for local leads (e.g. "Dentists in Austin, TX").
- [ ] Verify website screenshot generation, CRO audit scoring, and cold email draft generation.
- [ ] Test **"Send Email Option"** buttons (Gmail Web, Outlook Web, Mail App).
