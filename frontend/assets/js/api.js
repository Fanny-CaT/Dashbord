/**
 * SiteScope AI — api.js
 * Single-responsibility module: sends URL to Cloudflare Worker,
 * returns parsed JSON report object.
 */

// ⚠️ UPDATE THIS after running: wrangler deploy
// Your Worker URL will look like: https://sitescope-worker.YOUR-SUBDOMAIN.workers.dev
const WORKER_URL = 'https://sitescope-worker.sitescope.workers.dev/analyze';

/**
 * Analyzes a website by sending the URL to the Cloudflare Worker.
 * @param {string} url - The full URL to analyze (must start with http/https).
 * @returns {Promise<Object>} - Parsed report object from Nova AI.
 * @throws {Error} - Descriptive error message on any failure.
 */
export async function analyzeWebsite(url) {
  let response;

  try {
    response = await fetch(WORKER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
  } catch (networkErr) {
    throw new Error('Could not reach the analysis server. Make sure the Cloudflare Worker is deployed.');
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('Unexpected response format. Please try again.');
  }

  if (!response.ok || data.error) {
    throw new Error(data.error || `Server error ${response.status}`);
  }

  if (!data.result || typeof data.result !== 'string') {
    throw new Error('Unexpected response format. Please try again.');
  }

  // Strip any accidental markdown code fences Nova might add
  const clean = data.result.replace(/```json|```/g, '').trim();

  let report;
  try {
    report = JSON.parse(clean);
  } catch {
    throw new Error('Unexpected response format. Please try again.');
  }

  return report;
}
