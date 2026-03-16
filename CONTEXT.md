# SiteScope AI — Context & Constraints

## Who This Is For

Built by a freelance web developer in Pakistan as a tool to:
1. Analyze potential client websites before cold-calling them
2. Generate a tailored sales pitch angle for each site
3. Export the report to share with clients or use in outreach

Submitted to the Amazon Nova AI Hackathon 2026.

---

## Hard Constraints

- **Zero budget** — everything must use free tiers only
- **No npm on frontend** — pure HTML/CSS/JS, no build step required
- **No server** — frontend is static, Cloudflare Worker is the only backend
- **Must work on GitHub Pages** — all paths must be relative
- **Must deploy with `wrangler deploy`** — no Docker, no custom infra
- **Single developer** — no complex tooling, keep it simple and maintainable

---

## Environment Details

- Developer machine: Arch Linux, KDE
- Node.js available for Wrangler CLI only
- GitHub account: Fanny-CaT
- Cloudflare account: already created
- Nova API key: already generated at nova.amazon.com (stored as `NOVA_API_KEY`)

---

## File Location Rules

All frontend files go in `frontend/` folder.
All worker files go in `worker/` folder.
README.md goes in root.

The `frontend/` folder is what gets deployed to GitHub Pages.
The `worker/` folder is what gets deployed with `wrangler deploy`.

---

## WORKER_URL Placeholder

In `frontend/assets/js/api.js`, the Worker URL must be clearly marked as a placeholder:

```javascript
// ⚠️ UPDATE THIS after running: wrangler deploy
// Your Worker URL will look like: https://sitescope-worker.YOUR-SUBDOMAIN.workers.dev
const WORKER_URL = 'https://sitescope-worker.YOUR-SUBDOMAIN.workers.dev/analyze';
```

---

## Nova API Details

- Base URL: `https://nova.amazon.com/api/v1/chat/completions`
- Model: `nova-2-lite-v1`
- Auth: `Authorization: Bearer YOUR_NOVA_API_KEY`
- Max tokens: `1500`
- Response format: OpenAI-compatible — text is at `data.choices[0].message.content`
- The API key is stored as a Cloudflare Worker secret called `NOVA_API_KEY`
- Never put the API key in any frontend file

---

## localStorage Keys

| Key | Purpose |
|---|---|
| `sitescope_report` | Full report object passed from analyze.html to report.html |

Clean up with `localStorage.removeItem('sitescope_report')` when "Analyze Another" is clicked.

---

## URL Handling

Always normalize URLs before sending to the Worker:
```javascript
if (!url.startsWith('http')) url = 'https://' + url;
```

Extract domain for display:
```javascript
const domain = new URL(url).hostname;
```

---

## Error Messages to Show Users

| Scenario | Message |
|---|---|
| Empty URL input | "Please enter a website URL." |
| Invalid URL | "Please enter a valid URL (e.g. https://example.com)" |
| Worker not reachable | "Could not reach the analysis server. Make sure the Cloudflare Worker is deployed." |
| Worker returns error | Show the error message from `data.error` |
| JSON parse failure | "Unexpected response format. Please try again." |
| No report in localStorage | Redirect to analyze.html — don't show this as an error |

---

## Page Titles

| Page | `<title>` tag |
|---|---|
| index.html | `SiteScope AI — AI-Powered Website Analyzer` |
| analyze.html | `Analyze a Website — SiteScope AI` |
| report.html | `Website Report — SiteScope AI` |
| about.html | `About — SiteScope AI` |

---

## Meta Tags (add to all pages)

```html
<meta name="description" content="AI-powered website analyzer. Get an instant 8-point audit, score, grade, and sales pitch angle for any website. Powered by Amazon Nova 2 Lite.">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta charset="UTF-8">
```

---

## Deployment Checklist

### Cloudflare Worker
```bash
cd worker
wrangler login                    # authenticate
wrangler secret put NOVA_API_KEY  # paste key when prompted
wrangler deploy                   # deploy
# Note the URL: https://sitescope-worker.SUBDOMAIN.workers.dev
```

### Frontend (GitHub Pages)
1. Update `WORKER_URL` in `frontend/assets/js/api.js`
2. Push to GitHub
3. Go to repo Settings → Pages → Source: `main` branch, `/frontend` folder
4. Wait ~60 seconds → live at `https://Fanny-CaT.github.io/sitescope-ai`

---

## Testing Checklist

Test these URLs when verifying the build:
- `https://example.com` — basic test, always works
- `http://example.com` — tests non-HTTPS detection (should mark SSL as fail)
- A local Pakistani business URL — tests real-world analysis quality
- An invalid string like `notaurl` — tests error handling

---

## GitHub Repo

`https://github.com/Fanny-CaT/sitescope-ai`

The repo should have:
- `frontend/` folder with all HTML/CSS/JS
- `worker/` folder with Cloudflare Worker
- `README.md` in root
- MIT license
