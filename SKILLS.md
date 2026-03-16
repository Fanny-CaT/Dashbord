# SiteScope AI — Skills & Standards

## Design System

### Color Tokens
```css
:root {
  --bg: #f5f2eb;          /* page background — warm cream */
  --surface: #faf8f3;     /* card/component background */
  --surface2: #edeadf;    /* hover states, secondary surfaces */
  --ink: #1a1814;         /* primary text */
  --ink2: #4a4640;        /* secondary text */
  --ink3: #9a9590;        /* muted/hint text, labels */
  --accent: #c8522a;      /* burnt orange — CTAs, links, highlights */
  --accent2: #e8724a;     /* accent hover state */
  --green: #2d6a4f;       /* pass / success */
  --yellow: #b5850a;      /* warn / caution */
  --red: #b91c1c;         /* fail / error */
  --blue: #1d4ed8;        /* grade B score color */
  --border: #d8d4c8;      /* all borders */
  --serif: 'Playfair Display', Georgia, serif;
  --mono: 'DM Mono', monospace;
  --sans: 'DM Sans', sans-serif;
}
```

### Google Fonts (load on every page)
```html
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=DM+Mono:wght@400;500&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet">
```

### Typography Rules
- Page headings (h1): Playfair Display, 900 weight, letter-spacing -1px
- Section headings (h2, h3): Playfair Display, 700 weight
- Body text: DM Sans, 400 weight, line-height 1.7
- Labels/tags/meta: DM Mono, 10-12px, letter-spacing 0.1em, uppercase
- Code/values: DM Mono, 13-14px

### Grain Texture (apply to body::after on every page)
```css
body::after {
  content: '';
  position: fixed; inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
  pointer-events: none; z-index: 1000; opacity: 0.4;
}
```

### Component Patterns

**Cards:**
```css
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 20px 24px;
}
```

**Primary Button:**
```css
.btn-primary {
  background: var(--accent);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 24px;
  font-family: var(--sans);
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s;
}
.btn-primary:hover { background: var(--accent2); }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
```

**Secondary Button:**
```css
.btn-secondary {
  background: transparent;
  color: var(--ink);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px 20px;
  font-family: var(--sans);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
}
.btn-secondary:hover { border-color: var(--ink2); background: var(--surface2); }
```

**Section Label (mono uppercase with extending line):**
```css
.section-label {
  font-family: var(--mono);
  font-size: 10px;
  color: var(--ink3);
  letter-spacing: 0.15em;
  text-transform: uppercase;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.section-label::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border);
}
```

**Navigation:**
```css
nav {
  height: 64px;
  padding: 0 40px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 100;
}
```

**Score Circle:**
```css
.score-circle {
  width: 88px; height: 88px;
  border-radius: 50%;
  border: 3px solid; /* color set dynamically by JS */
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
}
.score-number {
  font-family: var(--serif);
  font-size: 30px; font-weight: 900; line-height: 1;
}
```

**Progress Step:**
```css
.step-item {
  display: flex; align-items: center; gap: 10px;
  font-family: var(--mono); font-size: 12px;
  color: var(--ink3); transition: color 0.3s;
}
.step-item.active { color: var(--accent); }
.step-item.done { color: var(--green); }
.step-dot {
  width: 7px; height: 7px; border-radius: 50%;
  border: 1.5px solid currentColor; flex-shrink: 0;
  transition: background 0.3s;
}
.step-item.done .step-dot { background: var(--green); border-color: var(--green); }
.step-item.active .step-dot { background: var(--accent); animation: blink 1s ease-in-out infinite; }
@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
```

**Check Card:**
```css
.check-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 15px 17px;
  display: flex; align-items: flex-start; gap: 11px;
}
.check-icon {
  width: 26px; height: 26px; border-radius: 6px;
  flex-shrink: 0; display: flex;
  align-items: center; justify-content: center;
  font-size: 12px; font-weight: 600;
}
.check-icon.pass { background: rgba(45,106,79,0.1); color: var(--green); }
.check-icon.fail { background: rgba(185,28,28,0.1); color: var(--red); }
.check-icon.warn { background: rgba(181,133,10,0.1); color: var(--yellow); }
```

**Pitch Box:**
```css
.pitch-box {
  background: var(--ink); color: #f5f2eb;
  border-radius: 10px; padding: 24px 28px;
}
.pitch-box p {
  font-family: var(--serif); font-size: 17px;
  line-height: 1.65; font-style: italic;
}
```

**Recommendation Item:**
```css
.rec-item {
  background: var(--surface);
  border: 1px solid var(--border);
  border-left: 3px solid var(--accent);
  border-radius: 0 8px 8px 0;
  padding: 12px 16px;
  font-size: 13px; line-height: 1.6; color: var(--ink2);
}
```

---

## Nova Prompt Template

Use this exact prompt in the Cloudflare Worker. Replace `{url}`, `{domain}`, and `{httpsStatus}` dynamically:

```
You are a professional web analyst. Analyze the website at "{url}" (domain: {domain}).

{httpsStatus}

Based on the URL, domain name, industry patterns, and common web standards, provide a thorough and realistic assessment. Be specific and actionable — reference the actual domain and infer the business type.

Return ONLY valid JSON. No markdown fences. No explanation. Nothing before or after the JSON:
{
  "siteTitle": "Likely business or website name based on domain",
  "siteType": "Type of business (e.g. Restaurant, Law Firm, E-commerce Store, Dental Clinic, Portfolio, etc.)",
  "overallScore": <integer 0-100>,
  "grade": "<A|B|C|D>",
  "checks": [
    {"id": "ssl", "title": "SSL Certificate", "status": "<pass|fail|warn>", "description": "<specific finding>"},
    {"id": "mobile", "title": "Mobile Responsiveness", "status": "<pass|fail|warn>", "description": "<specific finding>"},
    {"id": "seo", "title": "SEO Basics", "status": "<pass|fail|warn>", "description": "<specific finding>"},
    {"id": "contact", "title": "Contact Information", "status": "<pass|fail|warn>", "description": "<specific finding>"},
    {"id": "speed", "title": "Page Speed", "status": "<pass|fail|warn>", "description": "<specific finding>"},
    {"id": "design", "title": "Design & Modernity", "status": "<pass|fail|warn>", "description": "<specific finding>"},
    {"id": "social", "title": "Social Media Presence", "status": "<pass|fail|warn>", "description": "<specific finding>"},
    {"id": "content", "title": "Content Quality", "status": "<pass|fail|warn>", "description": "<specific finding>"}
  ],
  "pitchAngle": "<2-3 sentence sales pitch a freelance web developer could use when cold-calling this specific business. Reference their actual weaknesses and explain the business value of fixing them.>",
  "recommendations": [
    "<specific actionable recommendation 1>",
    "<specific actionable recommendation 2>",
    "<specific actionable recommendation 3>",
    "<specific actionable recommendation 4>"
  ],
  "summary": "<2-3 sentence overall assessment of this site's web presence and biggest improvement opportunities>"
}

Grade scale: A=80-100, B=60-79, C=40-59, D=0-39.
SSL check: {sslInstruction}
```

Where:
- `httpsStatus` = `"The site uses HTTPS."` or `"The site does NOT use HTTPS."`
- `sslInstruction` = `"Site uses HTTPS — mark ssl as pass."` or `"Site does NOT use HTTPS — mark ssl as fail, score 0 on this check."`

---

## JavaScript Patterns

### Score to color mapping
```javascript
function scoreColor(score) {
  if (score >= 80) return 'var(--green)';
  if (score >= 60) return 'var(--blue)';
  if (score >= 40) return 'var(--yellow)';
  return 'var(--red)';
}
```

### Grade to CSS class
```javascript
function gradeClass(grade) {
  const map = { A: 'grade-a', B: 'grade-b', C: 'grade-c', D: 'grade-d' };
  return map[(grade || '').toUpperCase()] || 'grade-d';
}
```

### Progress step animation
```javascript
const STEPS = [
  'Connecting to Nova AI...',
  'Checking SSL & security...',
  'Analyzing mobile design...',
  'Scanning SEO elements...',
  'Evaluating content structure...',
  'Generating AI report...',
  'Finalizing results...'
];

async function animateSteps() {
  for (let i = 0; i < STEPS.length - 1; i++) {
    if (i > 0) document.getElementById(`step-${i-1}`).className = 'step-item done';
    document.getElementById(`step-${i}`).className = 'step-item active';
    const pct = Math.round((i + 1) / STEPS.length * 85);
    document.getElementById('progress-bar').style.width = pct + '%';
    await new Promise(r => setTimeout(r, 500 + Math.random() * 350));
  }
}

function finishSteps() {
  document.getElementById('progress-bar').style.width = '100%';
  for (let i = 0; i < STEPS.length; i++) {
    const el = document.getElementById(`step-${i}`);
    if (el) el.className = 'step-item done';
  }
}
```

### JSON parsing (strip markdown fences)
```javascript
function parseNovaResponse(text) {
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}
```

### Download as .txt
```javascript
function downloadTxt(report) {
  const lines = [
    'SITESCOPE AI — WEBSITE ANALYSIS REPORT',
    '=======================================',
    `URL: ${report.url}`,
    `Site: ${report.siteTitle} (${report.siteType})`,
    `Score: ${report.overallScore}/100 — Grade ${report.grade}`,
    `Analyzed: ${report.analyzedAt}`,
    '',
    'SUMMARY', '-------', report.summary, '',
    'AUDIT CHECKS', '------------',
    ...(report.checks || []).map(c => `[${c.status.toUpperCase()}] ${c.title}: ${c.description}`),
    '',
    'RECOMMENDATIONS', '---------------',
    ...(report.recommendations || []).map((r, i) => `${i + 1}. ${r}`),
    '',
    'SALES PITCH ANGLE', '-----------------',
    report.pitchAngle,
    '',
    'Powered by SiteScope AI + Amazon Nova 2 Lite'
  ].join('\n');

  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([lines], { type: 'text/plain' }));
  a.download = `sitescope-${report.domain}.txt`;
  a.click();
}
```

---

## Cloudflare Worker Pattern

```javascript
export default {
  async fetch(request, env) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Content-Type': 'application/json',
    };

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    try {
      const { url } = await request.json();
      if (!url) throw new Error('No URL provided');

      const isHttps = url.startsWith('https://');
      const domain = new URL(url).hostname;

      // Build prompt (see SKILLS.md Nova Prompt Template)
      const prompt = buildPrompt(url, domain, isHttps);

      const novaRes = await fetch('https://nova.amazon.com/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.NOVA_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'nova-2-lite-v1',
          max_tokens: 1500,
          messages: [{ role: 'user', content: prompt }]
        })
      });

      if (!novaRes.ok) {
        const err = await novaRes.text();
        throw new Error(`Nova API error ${novaRes.status}: ${err}`);
      }

      const data = await novaRes.json();
      const result = data.choices?.[0]?.message?.content || '';

      return new Response(JSON.stringify({ result }), { headers: corsHeaders });

    } catch (e) {
      return new Response(
        JSON.stringify({ error: e.message }),
        { status: 500, headers: corsHeaders }
      );
    }
  }
};
```

---

## Responsive Breakpoints

```css
/* Mobile first */
@media (max-width: 768px) {
  nav { padding: 0 20px; }
  .hero { padding: 40px 20px; }
  .checks-grid { grid-template-columns: 1fr; }
  .features-grid { grid-template-columns: 1fr; }
  .results-header { flex-direction: column; }
  .score-display { align-self: flex-start; }
}

@media (max-width: 480px) {
  .hero h1 { font-size: 32px; }
  .actions-bar { flex-direction: column; }
  .actions-bar .action-btn { width: 100%; text-align: center; }
}
```

---

## Anti-Patterns to Avoid

- No purple/gradient color schemes
- No Inter, Roboto, or Arial fonts
- No heavy box shadows or glow effects
- No background gradients on sections
- No generic "AI aesthetic" — this is editorial/print-inspired
- No inline styles for layout — use CSS classes
- No `document.write()`
- No alert/confirm/prompt dialogs
- No hardcoded API keys anywhere in frontend code
