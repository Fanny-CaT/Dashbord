# SiteScope AI — Project Plan

## What We're Building

A multi-page static website that lets users paste any URL and get an AI-powered website audit report. The AI (Amazon Nova 2 Lite) analyzes the site and returns a scored, structured report with 8 audit checks, a sales pitch angle, and download options.

---

## Architecture Decision

**Frontend:** Pure HTML/CSS/JS — no frameworks, no build step. Hosted on GitHub Pages.
**Backend:** Cloudflare Worker — receives URL from frontend, calls Nova API securely, returns result.
**AI:** Amazon Nova 2 Lite via nova.amazon.com API.
**No n8n, no Node.js server, no npm on the frontend.**

---

## Pages to Build

### 1. `frontend/index.html` — Landing Page
Marketing page. Sells the product. Links to analyze.html.

Sections:
- Sticky nav (logo left, links right)
- Hero: big headline, subheadline, CTA button → analyze.html
- 3 feature cards: "8-Point Audit", "AI Sales Pitch", "Download Report"
- How it works: 3 numbered steps
- Dark CTA banner with "Analyze a Website" button
- Footer: Nova badge, GitHub link, hackathon credit

### 2. `frontend/analyze.html` — Analyzer Tool
The main tool. User pastes URL, sees progress, gets preview result.

Sections:
- Same nav
- Page title + subtitle
- Input card (URL field + Analyze button)
- Progress section (hidden until analysis starts): progress bar + animated steps
- Result preview card (shown after success): site name, score, grade, summary, "View Full Report →" button
- Error box (shown on API failure)
- Same footer

Flow:
1. User types URL → clicks Analyze
2. Button disables, progress section appears
3. Steps animate one by one (500–800ms each)
4. API call to Cloudflare Worker runs in parallel
5. On success: complete progress, show preview card, save full report to localStorage as `sitescope_report`
6. User clicks "View Full Report →" → navigates to report.html
7. On error: hide progress, show error box

### 3. `frontend/report.html` — Full Report View
Reads from localStorage, renders complete report.

On load: check localStorage for `sitescope_report`. If missing → redirect to `analyze.html?error=no-report`.

Sections:
- Same nav
- Report header: domain (mono accent), site title (serif large), site type + timestamp (mono small), score circle (right-aligned, colored border)
- Summary paragraph
- Audit checks grid (2–3 col responsive): 8 cards with icon + title + description
- Sales pitch angle: dark box, italic serif text
- Recommendations: 4 cards with left accent border
- Actions bar: Download .txt, Download JSON, Analyze Another
- Same footer

### 4. `frontend/about.html` — About Page
Static informational page.

Sections:
- What SiteScope AI is
- Architecture explanation with ASCII diagram
- Why Cloudflare Workers
- Why Amazon Nova 2 Lite
- GitHub link
- Hackathon credit with #AmazonNova

---

## CSS Files

### `main.css` — Shared across all pages
- CSS custom properties (design tokens)
- Body reset, grain texture overlay
- Typography base styles
- Navigation component
- Footer component
- Shared utilities (buttons, badges, cards)
- Responsive breakpoints

### `landing.css` — Landing page only
- Hero section
- Feature cards
- How it works steps
- CTA banner

### `analyzer.css` — Analyzer page only
- Input card
- Progress bar and step animation
- Result preview card
- Error box

### `report.css` — Report page only
- Report header + score circle
- Audit checks grid
- Pitch angle box
- Recommendations list
- Actions bar

---

## JavaScript Files

### `api.js`
Single export: `analyzeWebsite(url)` async function.
- POSTs to WORKER_URL with `{ url }`
- Handles non-OK responses
- Strips markdown fences from response
- Returns parsed JSON report object
- Throws descriptive errors

WORKER_URL constant at top of file — clearly marked for user to update after deploying worker.

### `analyzer.js`
- Initializes page on DOMContentLoaded
- Handles analyze button click
- Validates URL input
- Manages progress animation (step-by-step with delays)
- Calls api.js
- On success: renders preview card, saves to localStorage
- On error: shows error box

### `report.js`
- Loads report from localStorage on DOMContentLoaded
- Redirects if no report found
- Renders all report sections into DOM
- Wires download buttons to utils.js functions
- Wires "Analyze Another" button

### `utils.js`
- `saveReport(report)` — saves to localStorage
- `loadReport()` — loads from localStorage, returns null if missing
- `clearReport()` — removes from localStorage
- `downloadTxt(report)` — generates formatted text, triggers download
- `downloadJSON(report)` — stringifies report, triggers download
- `scoreColor(score)` — returns CSS color variable based on score range
- `gradeClass(grade)` — returns CSS class for grade letter

---

## Cloudflare Worker

### `worker/wrangler.toml`
```toml
name = "sitescope-worker"
main = "index.js"
compatibility_date = "2024-01-01"
```

### `worker/index.js`
Handles two routes:
- `OPTIONS *` → CORS preflight response
- `POST /analyze` → main handler

Main handler:
1. Parse request body → extract `url`
2. Validate URL
3. Detect HTTPS
4. Build Nova prompt (see SKILLS.md for exact prompt)
5. Fetch from `https://nova.amazon.com/api/v1/chat/completions`
   - Authorization: `Bearer ${env.NOVA_API_KEY}`
   - Model: `nova-2-lite-v1`
   - Max tokens: 1500
6. Extract text from response: `data.choices[0].message.content`
7. Return `{ result: text }` with CORS headers
8. On any error: return `{ error: message }` with CORS headers

CORS headers on every response:
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: POST, OPTIONS
Access-Control-Allow-Headers: Content-Type
Content-Type: application/json
```

---

## Data Flow

```
User types URL
     ↓
analyzer.js validates + calls api.js
     ↓
api.js POSTs to Cloudflare Worker
     ↓
Worker validates URL, builds prompt, calls Nova API
     ↓
Nova 2 Lite returns JSON string
     ↓
Worker extracts text, returns { result: "..." }
     ↓
api.js parses JSON → returns report object
     ↓
analyzer.js saves to localStorage, shows preview
     ↓
User clicks "View Full Report"
     ↓
report.js loads from localStorage, renders full report
     ↓
User downloads .txt or .json
```

---

## Expected Report JSON Shape

```json
{
  "siteTitle": "Example Business",
  "siteType": "Restaurant",
  "overallScore": 42,
  "grade": "C",
  "checks": [
    {"id": "ssl", "title": "SSL Certificate", "status": "pass", "description": "Site uses HTTPS..."},
    {"id": "mobile", "title": "Mobile Responsiveness", "status": "fail", "description": "..."},
    {"id": "seo", "title": "SEO Basics", "status": "warn", "description": "..."},
    {"id": "contact", "title": "Contact Information", "status": "pass", "description": "..."},
    {"id": "speed", "title": "Page Speed", "status": "warn", "description": "..."},
    {"id": "design", "title": "Design & Modernity", "status": "fail", "description": "..."},
    {"id": "social", "title": "Social Media Presence", "status": "warn", "description": "..."},
    {"id": "content", "title": "Content Quality", "status": "warn", "description": "..."}
  ],
  "pitchAngle": "Your website hasn't been updated since...",
  "recommendations": ["Add HTTPS", "Fix mobile layout", "Add meta description", "Update design"],
  "summary": "This restaurant's website scores poorly on..."
}
```

---

## Score → Color Mapping

| Score | Color | Grade |
|---|---|---|
| 80–100 | `var(--green)` #2d6a4f | A |
| 60–79 | `var(--blue)` #1d4ed8 | B |
| 40–59 | `var(--yellow)` #b5850a | C |
| 0–39 | `var(--red)` #b91c1c | D |

---

## Quality Gates

Before considering any file complete:
- [ ] No console errors on load
- [ ] All nav links work between pages
- [ ] localStorage correctly passes data from analyze.html to report.html
- [ ] Report page redirects to analyze.html if no data
- [ ] Progress steps animate smoothly
- [ ] Score circle color matches score range
- [ ] Both download functions produce valid files
- [ ] Fully responsive at 375px, 768px, 1280px
- [ ] Worker returns correct CORS headers on all responses including errors
- [ ] Worker OPTIONS preflight returns 204 with CORS headers
- [ ] `.nojekyll` file exists in frontend/
