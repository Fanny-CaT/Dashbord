# SiteScope AI — AI-Powered Website Analyzer

![Amazon Nova](https://img.shields.io/badge/Powered%20by-Amazon%20Nova%202%20Lite-orange)
![Cloudflare Workers](https://img.shields.io/badge/Backend-Cloudflare%20Workers-F38020)
![GitHub Pages](https://img.shields.io/badge/Frontend-GitHub%20Pages-222)
![License](https://img.shields.io/badge/License-MIT-green)
![Hackathon](https://img.shields.io/badge/Amazon%20Nova-AI%20Hackathon%202026-purple)

> Paste any website URL. Get an instant AI-powered audit with score, grade, 8-point check, and a tailored sales pitch angle. Free. No signup.

**Live Demo:** `https://YOUR-USERNAME.github.io/sitescope-ai`

---

## Screenshot

![SiteScope Screenshot](assets/screenshot-placeholder.png)

---

## Features

- **8-Point Audit** — SSL, mobile responsiveness, SEO basics, contact info, page speed, design modernity, social media presence, content quality
- **AI Scoring** — Overall score 0–100 with letter grade (A/B/C/D)
- **Sales Pitch Angle** — Nova generates a tailored cold-call pitch based on the site's specific weaknesses
- **Recommendations** — 4 actionable improvement suggestions per site
- **Download Report** — Export as `.txt` or `.json` — no account needed
- **Zero backend** — Cloudflare Worker handles Nova API calls, GitHub Pages hosts the frontend
- **Free to use** — Cloudflare free tier + Nova free tier = $0/month

---

## Architecture

```
Browser (GitHub Pages — static HTML/CSS/JS)
         |
         | POST { url: "https://example.com" }
         ↓
Cloudflare Worker (sitescope-worker.USERNAME.workers.dev)
         |
         | POST /api/v1/chat/completions
         | Authorization: Bearer NOVA_API_KEY (secret, never exposed)
         ↓
Amazon Nova 2 Lite (nova.amazon.com)
         |
         | JSON report response
         ↓
Cloudflare Worker parses + returns { result: "..." }
         |
         ↓
Browser renders full report → user downloads
```

**Why Cloudflare Workers?**
- Zero cold starts — runs at edge globally
- Free tier: 100,000 requests/day
- Keeps Nova API key secure server-side
- Handles CORS so the static frontend can call Nova

**Why Amazon Nova 2 Lite?**
- Fast inference — ideal for real-time web analysis
- Strong structured JSON output
- Cost-efficient free tier
- Native support for detailed reasoning tasks

---

## Project Structure

```
sitescope-ai/
├── frontend/                    ← Static site (deploy to GitHub Pages)
│   ├── index.html               ← Landing/marketing page
│   ├── analyze.html             ← Analyzer tool page
│   ├── report.html              ← Full report view page
│   ├── about.html               ← About the project
│   ├── .nojekyll                ← Required for GitHub Pages
│   └── assets/
│       ├── css/
│       │   ├── main.css         ← Shared variables, reset, nav, footer
│       │   ├── landing.css      ← Landing page styles
│       │   ├── analyzer.css     ← Analyzer + progress styles
│       │   └── report.css       ← Report page styles
│       └── js/
│           ├── api.js           ← Cloudflare Worker fetch logic
│           ├── analyzer.js      ← Analyzer page logic
│           ├── report.js        ← Report rendering logic
│           └── utils.js         ← Download, localStorage, shared utils
├── worker/                      ← Cloudflare Worker (deploy separately)
│   ├── index.js                 ← Worker source code
│   └── wrangler.toml            ← Cloudflare config
└── README.md
```

---

## Setup & Deployment

### Prerequisites
- [Cloudflare account](https://cloudflare.com) (free)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/): `npm install -g wrangler`
- [Nova API key](https://nova.amazon.com) (free tier)
- GitHub account

### Step 1 — Deploy the Cloudflare Worker

```bash
cd worker
wrangler login
wrangler secret put NOVA_API_KEY
# Paste your Nova API key when prompted — it's stored securely, never in code

wrangler deploy
# Output: https://sitescope-worker.YOUR-SUBDOMAIN.workers.dev
```

### Step 2 — Update the Worker URL in the frontend

Open `frontend/assets/js/api.js` and replace the placeholder:

```javascript
const WORKER_URL = 'https://sitescope-worker.YOUR-SUBDOMAIN.workers.dev/analyze';
```

### Step 3 — Deploy the frontend to GitHub Pages

```bash
git add .
git commit -m "Deploy SiteScope AI"
git push origin main
```

Then go to your GitHub repo → **Settings → Pages → Source: main branch → /frontend folder** → Save.

Your site will be live at `https://YOUR-USERNAME.github.io/sitescope-ai`.

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| AI Model | Amazon Nova 2 Lite | Website analysis & report generation |
| Backend | Cloudflare Workers | API proxy, CORS handling, key security |
| Frontend | Vanilla HTML/CSS/JS | Static UI, no framework needed |
| Hosting | GitHub Pages | Free static hosting |
| Fonts | Google Fonts | Playfair Display, DM Sans, DM Mono |

---

## Built For

**Amazon Nova AI Hackathon 2026**
`#AmazonNova`

[View Hackathon](https://amazon-nova.devpost.com/)

---

## License

MIT
