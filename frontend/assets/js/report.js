/**
 * SiteScope AI — report.js
 * Loads report from localStorage and renders the complete report view.
 */

import { loadReport, clearReport, downloadTxt, downloadJSON, scoreColor } from './utils.js';

// ---- Check Icons (emoji for pass/fail/warn per check type) ----
const CHECK_ICONS = {
  ssl:     { pass: '🔒', fail: '🔓', warn: '⚠️' },
  mobile:  { pass: '📱', fail: '📵', warn: '📱' },
  seo:     { pass: '🔎', fail: '🔍', warn: '🔍' },
  contact: { pass: '📞', fail: '📵', warn: '📞' },
  speed:   { pass: '⚡', fail: '🐢', warn: '⚡' },
  design:  { pass: '🎨', fail: '🎨', warn: '🎨' },
  social:  { pass: '📣', fail: '📵', warn: '📣' },
  content: { pass: '✍️', fail: '📄', warn: '✍️' },
};

function getCheckIcon(id, status) {
  const icons = CHECK_ICONS[id] || { pass: '✅', fail: '❌', warn: '⚠️' };
  return icons[status] || icons.warn;
}

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  const report = loadReport();

  if (!report) {
    // Redirect to analyzer — no data
    window.location.href = 'analyze.html?error=no-report';
    return;
  }

  renderReport(report);
  wireButtons(report);
});

// ---- Render ---- 
function renderReport(report) {
  const score = report.overallScore ?? 0;
  const grade = report.grade || 'D';
  const color = scoreColor(score);

  // ---- Header ----
  setText('report-domain', report.domain || report.url || '');
  setText('report-site-title', report.siteTitle || report.domain || 'Website Report');
  setText('report-site-type', report.siteType || '');
  setText('report-timestamp', formatDate(report.analyzedAt));

  const circle = document.getElementById('report-score-circle');
  circle.style.borderColor = color;
  circle.style.color = color;
  setText('report-score-number', score);
  setText('report-score-grade', `Grade ${grade}`);

  // ---- Summary ----
  setText('report-summary', report.summary || '');

  // ---- Audit Checks ----
  const checksContainer = document.getElementById('checks-grid');
  if (checksContainer) {
    checksContainer.innerHTML = '';
    (report.checks || []).forEach(check => {
      checksContainer.appendChild(buildCheckCard(check));
    });
  }

  // ---- Pitch Angle ----
  setText('report-pitch', report.pitchAngle || '');

  // ---- Recommendations ----
  const recsContainer = document.getElementById('recs-list');
  if (recsContainer) {
    recsContainer.innerHTML = '';
    (report.recommendations || []).forEach((rec, i) => {
      const item = document.createElement('div');
      item.className = 'rec-item';
      item.innerHTML = `<span class="rec-num">${String(i + 1).padStart(2, '0')}</span><span>${escapeHtml(rec)}</span>`;
      recsContainer.appendChild(item);
    });
  }

  // Show the report (remove hidden class)
  const container = document.getElementById('report-output');
  if (container) container.style.display = '';
  const loading = document.getElementById('report-loading');
  if (loading) loading.style.display = 'none';
}

// ---- Build a Single Check Card ----
function buildCheckCard(check) {
  const { id, title, status, description } = check;
  const icon = getCheckIcon(id, status);
  const statusClass = ['pass', 'fail', 'warn'].includes(status) ? status : 'warn';

  const card = document.createElement('div');
  card.className = 'check-card';
  card.innerHTML = `
    <div class="check-icon ${statusClass}">${icon}</div>
    <div class="check-body">
      <div class="check-status-badge ${statusClass}">${statusClass}</div>
      <div class="check-title">${escapeHtml(title || id)}</div>
      <div class="check-desc">${escapeHtml(description || '')}</div>
    </div>
  `;
  return card;
}

// ---- Wire Buttons ----
function wireButtons(report) {
  const dlTxt = document.getElementById('btn-download-txt');
  if (dlTxt) dlTxt.addEventListener('click', () => downloadTxt(report));

  const dlJson = document.getElementById('btn-download-json');
  if (dlJson) dlJson.addEventListener('click', () => downloadJSON(report));

  const analyzeAnother = document.getElementById('btn-analyze-another');
  if (analyzeAnother) {
    analyzeAnother.addEventListener('click', () => {
      clearReport();
      window.location.href = 'analyze.html';
    });
  }
}

// ---- Helpers ----
function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(isoString) {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    return d.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}
