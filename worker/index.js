/**
 * SiteScope AI — Cloudflare Worker
 * Proxies requests to Amazon Nova 2 Lite API, keeping the API key secure.
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json',
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: CORS_HEADERS,
  });
}

function buildPrompt(url, domain, isHttps) {
  const httpsStatus = isHttps
    ? 'The site uses HTTPS.'
    : 'The site does NOT use HTTPS.';
  const sslInstruction = isHttps
    ? 'Site uses HTTPS — mark ssl as pass.'
    : 'Site does NOT use HTTPS — mark ssl as fail, score 0 on this check.';

  return `You are a professional web analyst. Analyze the website at "${url}" (domain: ${domain}).

${httpsStatus}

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
SSL check: ${sslInstruction}`;
}

export default {
  async fetch(request, env) {
    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    // Only handle POST /analyze
    const url = new URL(request.url);
    if (request.method !== 'POST' || url.pathname !== '/analyze') {
      return jsonResponse({ error: 'Not found' }, 404);
    }

    try {
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: 'Invalid JSON body' }, 400);
      }

      const { url: siteUrl } = body;
      if (!siteUrl || typeof siteUrl !== 'string' || !siteUrl.trim()) {
        return jsonResponse({ error: 'No URL provided' }, 400);
      }

      let parsedUrl;
      try {
        parsedUrl = new URL(siteUrl);
      } catch {
        return jsonResponse({ error: 'Invalid URL format' }, 400);
      }

      const isHttps = parsedUrl.protocol === 'https:';
      const domain = parsedUrl.hostname;
      const prompt = buildPrompt(siteUrl, domain, isHttps);

      const novaRes = await fetch('https://nova.amazon.com/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.NOVA_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'nova-2-lite-v1',
          max_tokens: 1500,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      if (!novaRes.ok) {
        const errText = await novaRes.text();
        throw new Error(`Nova API error ${novaRes.status}: ${errText}`);
      }

      const data = await novaRes.json();
      const result = data.choices?.[0]?.message?.content || '';

      return jsonResponse({ result });

    } catch (e) {
      return jsonResponse({ error: e.message || 'Internal server error' }, 500);
    }
  },
};
