/**
 * SiteScope AI — analyzer.js
 * Handles all logic for analyze.html:
 * URL validation → progress animation → API call → result rendering
 */

import { analyzeWebsite } from './api.js';
import { saveReport, scoreColor, gradeClass } from './utils.js';

// ---- Progress Steps ----
const STEPS = [
  'Connecting to Nova AI...',
  'Checking SSL & security...',
  'Analyzing mobile design...',
  'Scanning SEO elements...',
  'Evaluating content structure...',
  'Generating AI report...',
  'Finalizing results...',
];

// ---- DOM Elements ----
let analyzeBtn, urlInput;
let progressSection, progressBar;
let resultSection, errorSection, errorMsg;

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  analyzeBtn     = document.getElementById('analyze-btn');
  urlInput       = document.getElementById('url-input');
  progressSection = document.getElementById('progress-section');
  progressBar    = document.getElementById('progress-bar');
  resultSection  = document.getElementById('result-section');
  errorSection   = document.getElementById('error-section');
  errorMsg       = document.getElementById('error-msg');

  // Wire button + Enter key
  analyzeBtn.addEventListener('click', handleAnalyze);
  urlInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') handleAnalyze();
  });

  // Pre-fill URL from query string if present (e.g. from error redirect)
  const params = new URLSearchParams(window.location.search);
  if (params.get('error') === 'no-report') {
    // Silently ignore — user just needs to paste a URL
  }
});

// ---- Main Handler ----
async function handleAnalyze() {
  // Reset previous state
  hideAll();

  let url = urlInput.value.trim();

  // Validate
  if (!url) {
    showError('Please enter a website URL.');
    return;
  }

  // Auto-prepend https:// if missing
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }

  try {
    new URL(url);
  } catch {
    showError('Please enter a valid URL (e.g. https://example.com)');
    return;
  }

  // Extract domain for display
  const domain = new URL(url).hostname;

  // Start UI
  setLoading(true);
  showProgress();

  // Run animation and API call in parallel
  const [report] = await Promise.all([
    callApi(url),
    animateSteps(),
  ]);

  setLoading(false);

  if (report instanceof Error) {
    hideProgress();
    showError(report.message);
    return;
  }

  // Enrich report with metadata
  report.url = url;
  report.domain = domain;
  report.analyzedAt = new Date().toISOString();

  // Save to localStorage for report.html
  saveReport(report);

  // Finish progress UI, then show preview
  finishSteps();
  setTimeout(() => {
    hideProgress();
    showResult(report);
  }, 600);
}

// ---- API Wrapper ----
async function callApi(url) {
  try {
    return await analyzeWebsite(url);
  } catch (e) {
    return e instanceof Error ? e : new Error(String(e));
  }
}

// ---- Progress Animation ----
async function animateSteps() {
  for (let i = 0; i < STEPS.length - 1; i++) {
    if (i > 0) {
      const prev = document.getElementById(`step-${i - 1}`);
      if (prev) prev.className = 'step-item done';
    }
    const cur = document.getElementById(`step-${i}`);
    if (cur) cur.className = 'step-item active';
    const pct = Math.round((i + 1) / STEPS.length * 85);
    progressBar.style.width = pct + '%';
    await delay(500 + Math.random() * 350);
  }
}

function finishSteps() {
  progressBar.style.width = '100%';
  for (let i = 0; i < STEPS.length; i++) {
    const el = document.getElementById(`step-${i}`);
    if (el) el.className = 'step-item done';
  }
}

// ---- Result Rendering ----
function showResult(report) {
  const score = report.overallScore ?? 0;
  const grade = report.grade || 'D';
  const color = scoreColor(score);

  // Score circle
  const circle = document.getElementById('result-score-circle');
  circle.style.borderColor = color;
  circle.style.color = color;

  document.getElementById('result-score-number').textContent = score;
  document.getElementById('result-score-grade').textContent = `Grade ${grade}`;

  // Meta
  document.getElementById('result-domain').textContent = report.domain || '';
  document.getElementById('result-site-title').textContent = report.siteTitle || report.domain || 'Unknown Site';
  document.getElementById('result-site-type').textContent = report.siteType || '';

  // Summary
  document.getElementById('result-summary').textContent = report.summary || '';

  resultSection.classList.add('visible');

  // Scroll to result
  resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---- Error Rendering ----
function showError(message) {
  errorMsg.textContent = message;
  errorSection.classList.add('visible');
}

// ---- UI State Helpers ----
function showProgress() {
  progressSection.classList.add('visible');
}

function hideProgress() {
  progressSection.classList.remove('visible');
}

function hideAll() {
  progressSection.classList.remove('visible');
  resultSection.classList.remove('visible');
  errorSection.classList.remove('visible');
  // Reset progress bar
  if (progressBar) progressBar.style.width = '0%';
  // Reset steps
  for (let i = 0; i < STEPS.length; i++) {
    const el = document.getElementById(`step-${i}`);
    if (el) el.className = 'step-item';
  }
}

function setLoading(loading) {
  analyzeBtn.disabled = loading;
  analyzeBtn.textContent = loading ? 'Analyzing...' : 'Analyze →';
}

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}
