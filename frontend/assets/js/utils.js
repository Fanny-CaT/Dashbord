/**
 * SiteScope AI — utils.js
 * Shared utility functions: localStorage management, file downloads, score helpers.
 */

const STORAGE_KEY = 'sitescope_report';

// ---- localStorage Helpers ----

/**
 * Saves a report object to localStorage.
 * @param {Object} report
 */
export function saveReport(report) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(report));
  } catch (e) {
    console.warn('SiteScope: could not save report to localStorage', e);
  }
}

/**
 * Loads the report from localStorage.
 * @returns {Object|null} Parsed report, or null if missing/invalid.
 */
export function loadReport() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Removes the stored report from localStorage.
 */
export function clearReport() {
  localStorage.removeItem(STORAGE_KEY);
}

// ---- Download Helpers ----

/**
 * Downloads the report as a formatted .txt file.
 * @param {Object} report
 */
export function downloadTxt(report) {
  const lines = [
    'SITESCOPE AI — WEBSITE ANALYSIS REPORT',
    '=======================================',
    `URL: ${report.url || 'N/A'}`,
    `Site: ${report.siteTitle || 'N/A'} (${report.siteType || 'N/A'})`,
    `Score: ${report.overallScore}/100 — Grade ${report.grade}`,
    `Analyzed: ${report.analyzedAt || new Date().toISOString()}`,
    '',
    'SUMMARY',
    '-------',
    report.summary || '',
    '',
    'AUDIT CHECKS',
    '------------',
    ...(report.checks || []).map(c => `[${(c.status || '').toUpperCase()}] ${c.title}: ${c.description}`),
    '',
    'RECOMMENDATIONS',
    '---------------',
    ...(report.recommendations || []).map((r, i) => `${i + 1}. ${r}`),
    '',
    'SALES PITCH ANGLE',
    '-----------------',
    report.pitchAngle || '',
    '',
    'Powered by SiteScope AI + Amazon Nova 2 Lite',
  ].join('\n');

  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([lines], { type: 'text/plain' }));
  a.download = `sitescope-${report.domain || 'report'}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(a.href);
}

/**
 * Downloads the report as a .json file.
 * @param {Object} report
 */
export function downloadJSON(report) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
  );
  a.download = `sitescope-${report.domain || 'report'}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(a.href);
}

// ---- Score / Grade Helpers ----

/**
 * Returns the CSS color variable string for a given score.
 * @param {number} score - 0–100
 * @returns {string} CSS variable like 'var(--green)'
 */
export function scoreColor(score) {
  if (score >= 80) return 'var(--green)';
  if (score >= 60) return 'var(--blue)';
  if (score >= 40) return 'var(--yellow)';
  return 'var(--red)';
}

/**
 * Returns the CSS class for a given grade letter.
 * @param {string} grade - 'A' | 'B' | 'C' | 'D'
 * @returns {string} CSS class name
 */
export function gradeClass(grade) {
  const map = { A: 'grade-a', B: 'grade-b', C: 'grade-c', D: 'grade-d' };
  return map[(grade || '').toUpperCase()] || 'grade-d';
}
