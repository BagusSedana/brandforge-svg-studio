import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  ensureBrandDb,
  writeBrandDb,
  buildTokensCss,
  buildTokensJson
} from './lib/brand-store.mjs';
import { auditBrandPalette, normalizeHex } from './lib/color-math.mjs';
import { ARCHETYPES, renderLogoSvg } from './lib/svg-engine.mjs';
import { buildBrandPrompts } from './lib/brand-prompts.mjs';
import { renderBrandBook15Pages } from './lib/brandbook.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APP_JS_PATH = path.join(__dirname, 'public', 'app.js');

const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT || 4850);

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Payload terlalu besar'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Format JSON tidak valid'));
      }
    });
    req.on('error', reject);
  });
}

function slugify(text) {
  return String(text || 'brand')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'brand';
}

function getFullState(db) {
  const activeBrand =
    db.brands.find((b) => b.id === db.activeBrandId) || db.brands[0];
  const audit = auditBrandPalette(activeBrand.colors);
  const svgs = {
    primary: renderLogoSvg(activeBrand, 'primary'),
    stacked: renderLogoSvg(activeBrand, 'stacked'),
    icon: renderLogoSvg(activeBrand, 'icon'),
    reversed: renderLogoSvg(activeBrand, 'reversed'),
    mono: renderLogoSvg(activeBrand, 'mono')
  };
  return {
    activeBrandId: activeBrand.id,
    activeBrand,
    brands: db.brands,
    archetypes: ARCHETYPES,
    audit,
    svgs,
    tokensCss: buildTokensCss(activeBrand),
    prompts: buildBrandPrompts(activeBrand)
  };
}

function renderAppHtml() {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>BrandForge ID — AI Brand Studio, Logo Vektor SVG &amp; Brand Book 15 Halaman</title>
<style>
  :root {
    --bg: #F7F8FA;
    --surface: #FFFFFF;
    --ink: #111214;
    --ink-2: #374151;
    --muted: #6B7280;
    --border: #E5E7EB;
    --border-soft: #F1F3F5;
    --accent: #DB2777;
    --accent-soft: #FCE7F3;
    --accent-bg: #FDF2F8;
    --ok: #047857;
    --ok-bg: #ECFDF5;
    --danger: #DC2626;
    --danger-bg: #FEF2F2;
    --radius: 16px;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: var(--bg);
    color: var(--ink);
    font-family: 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
    overflow-x: clip;
    -webkit-font-smoothing: antialiased;
  }
  .layout {
    display: grid;
    grid-template-columns: 248px minmax(0, 1fr);
    min-height: 100vh;
  }
  .sidebar {
    background: var(--surface);
    border-right: 1px solid var(--border);
    padding: 22px 16px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 20px;
  }
  .brand-row {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 4px 8px 18px;
    border-bottom: 1px solid var(--border-soft);
  }
  .brand-mark {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: var(--ink);
    color: #FFFFFF;
    display: grid;
    place-items: center;
    font-weight: 900;
    font-size: 15px;
    letter-spacing: -0.04em;
    flex-shrink: 0;
  }
  .brand-mark span { color: #F472B6; }
  .brand-name { font-size: 16px; font-weight: 800; letter-spacing: -0.02em; }
  .brand-sub { font-size: 11px; color: var(--muted); }
  .nav-group { display: flex; flex-direction: column; gap: 4px; margin-top: 14px; }
  .nav-label {
    font-size: 10.5px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #9CA3AF;
    padding: 6px 12px 4px;
  }
  .nav-btn {
    width: 100%;
    border: 0;
    background: transparent;
    color: var(--ink-2);
    font-family: inherit;
    font-size: 13.5px;
    font-weight: 600;
    padding: 10px 12px;
    border-radius: 11px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    cursor: pointer;
    text-align: left;
  }
  .nav-btn:hover { background: #F3F4F6; color: var(--ink); }
  .nav-btn.active { background: var(--ink); color: #FFFFFF; }
  .nav-badge {
    font-size: 11px;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 999px;
    background: #F3F4F6;
    color: var(--ink-2);
  }
  .nav-btn.active .nav-badge { background: rgba(244, 114, 182, 0.22); color: #F9A8D4; }
  .cta-card {
    background: var(--ink);
    color: #FFFFFF;
    border-radius: 16px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .cta-pill {
    width: 34px;
    height: 32px;
    border-radius: 9px;
    background: rgba(244, 114, 182, 0.18);
    color: #F472B6;
    display: grid;
    place-items: center;
    font-weight: 800;
    font-size: 12px;
  }
  .cta-title { font-size: 14px; font-weight: 700; line-height: 1.3; }
  .cta-desc { font-size: 11.5px; color: #9CA3AF; line-height: 1.45; }
  .cta-actions { display: flex; flex-direction: column; gap: 6px; margin-top: 2px; }
  .cta-btn {
    display: block;
    text-align: center;
    text-decoration: none;
    background: #FFFFFF;
    color: var(--ink);
    font-size: 12px;
    font-weight: 700;
    padding: 8px 10px;
    border-radius: 9px;
  }
  .cta-btn.ghost { background: rgba(255,255,255,0.1); color: #E5E7EB; }
  .main { display: flex; flex-direction: column; min-width: 0; }
  .topbar {
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    padding: 14px 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }
  .brand-switcher { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .sw-chip {
    border: 1px solid var(--border);
    background: var(--bg);
    color: var(--ink-2);
    padding: 7px 12px;
    border-radius: 999px;
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 7px;
  }
  .sw-chip.active { background: var(--ink); color: #FFFFFF; border-color: var(--ink); }
  .sw-dot { width: 9px; height: 9px; border-radius: 50%; }
  .topbar-right { display: flex; align-items: center; gap: 12px; }
  .status-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 11px;
    border-radius: 999px;
    background: var(--accent-bg);
    color: #9D174D;
    border: 1px solid var(--accent-soft);
    font-size: 12px;
    font-weight: 700;
  }
  .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); }
  .user-chip {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-left: 12px;
    border-left: 1px solid var(--border);
  }
  .avatar {
    width: 34px;
    height: 34px;
    border-radius: 999px;
    background: var(--ink);
    color: #FFFFFF;
    font-size: 12px;
    font-weight: 800;
    display: grid;
    place-items: center;
  }
  .user-name { font-size: 13px; font-weight: 700; }
  .user-sub { font-size: 11px; color: var(--muted); }
  .content {
    padding: 24px 28px 44px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    max-width: 1360px;
    width: 100%;
  }
  .header-row {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }
  .page-title { font-size: 24px; font-weight: 800; letter-spacing: -0.025em; margin: 0; }
  .page-sub { font-size: 13px; color: var(--muted); margin: 4px 0 0; }
  .btn-row { display: flex; gap: 8px; flex-wrap: wrap; }
  .btn {
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--ink);
    font-family: inherit;
    font-size: 13px;
    font-weight: 600;
    padding: 9px 14px;
    border-radius: 10px;
    cursor: pointer;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 7px;
  }
  .btn:hover { background: #F9FAFB; }
  .btn-primary { background: var(--ink); color: #FFFFFF; border-color: var(--ink); }
  .btn-primary:hover { background: #1F242D; }
  .btn-accent { background: var(--accent); color: #FFFFFF; border-color: var(--accent); }
  .btn-accent:hover { background: #BE185D; }
  .btn-sm { padding: 6px 10px; font-size: 12px; border-radius: 8px; }
  .kpi-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
  .kpi-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .kpi-card.obsidian { background: var(--ink); color: #FFFFFF; border-color: var(--ink); }
  .kpi-top { display: flex; justify-content: space-between; align-items: center; }
  .kpi-label { font-size: 13px; font-weight: 600; color: var(--muted); }
  .kpi-card.obsidian .kpi-label { color: #9CA3AF; }
  .kpi-icon {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: #F3F4F6;
    color: var(--ink);
    display: grid;
    place-items: center;
    font-size: 12px;
    font-weight: 800;
  }
  .kpi-card.obsidian .kpi-icon { background: rgba(255,255,255,0.12); color: #F472B6; }
  .kpi-val { font-size: 28px; font-weight: 800; letter-spacing: -0.03em; }
  .kpi-foot { font-size: 12px; color: var(--muted); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .kpi-card.obsidian .kpi-foot { color: #9CA3AF; }
  .delta-up { color: #10B981; font-weight: 700; }
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 20px;
    min-width: 0;
  }
  .card-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .card-title { font-size: 15.5px; font-weight: 800; letter-spacing: -0.015em; margin: 0; }
  .card-sub { font-size: 12px; color: var(--muted); margin-top: 2px; }
  .grid-2 { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 16px; }
  .grid-2-eq { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .svg-card {
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 16px;
    background: #FFFFFF;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .svg-stage {
    min-height: 138px;
    border-radius: 12px;
    border: 1px dashed #E5E7EB;
    background: #FAFAFB;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
  }
  .svg-stage.dark { background: #111214; border-color: #27272A; }
  .svg-stage svg { max-width: 100%; height: auto; max-height: 112px; }
  .svg-foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
  .pill { font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 999px; white-space: nowrap; }
  .pill-ok { background: var(--ok-bg); color: var(--ok); }
  .pill-danger { background: var(--danger-bg); color: var(--danger); }
  .pill-pink { background: var(--accent-bg); color: #9D174D; }
  .view-panel { display: none; flex-direction: column; gap: 18px; }
  .view-panel.active { display: flex; }
  .field { display: flex; flex-direction: column; gap: 5px; }
  .field label { font-size: 11.5px; font-weight: 700; color: var(--muted); }
  .field input, .field select, .field textarea {
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 8px 11px;
    font-size: 13px;
    font-family: inherit;
    background: #FFFFFF;
    color: var(--ink);
  }
  .field input[type="color"] { height: 38px; padding: 3px 6px; cursor: pointer; }
  .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 12px; }
  .scale-grid { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 8px; }
  .scale-item { border: 1px solid var(--border); border-radius: 10px; overflow: hidden; text-align: center; font-size: 11px; }
  .scale-swatch { height: 48px; }
  .scale-txt { padding: 6px 2px; font-family: ui-monospace, Consolas, monospace; font-size: 10px; }
  .wcag-list { display: flex; flex-direction: column; gap: 9px; }
  .wcag-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    padding: 11px 14px;
    border: 1px solid var(--border-soft);
    border-radius: 12px;
    background: #FCFCFD;
    flex-wrap: wrap;
  }
  .toc-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  .toc-cell {
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 12px 14px;
    background: #FFFFFF;
    font-size: 12.5px;
    font-weight: 600;
    display: flex;
    gap: 10px;
    align-items: center;
  }
  .toc-num { font-family: ui-monospace, Consolas, monospace; color: var(--accent); font-weight: 800; }
  .code-pre {
    margin: 0;
    background: #F8FAFC;
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 14px;
    font-family: ui-monospace, Consolas, monospace;
    font-size: 12px;
    line-height: 1.55;
    white-space: pre-wrap;
    color: #1F2937;
    overflow-x: auto;
  }
  .toast {
    position: fixed;
    right: 22px;
    bottom: 22px;
    background: var(--ink);
    color: #FFFFFF;
    padding: 12px 16px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 600;
    box-shadow: 0 12px 30px rgba(17,18,20,0.22);
    opacity: 0;
    pointer-events: none;
    transform: translateY(10px);
    transition: opacity 0.2s, transform 0.2s;
    z-index: 99;
  }
  .toast.show { opacity: 1; transform: translateY(0); }

  @media (max-width: 1040px) {
    .layout { grid-template-columns: 1fr; }
    .sidebar { border-right: 0; border-bottom: 1px solid var(--border); }
    .kpi-grid, .grid-2, .grid-2-eq, .toc-grid { grid-template-columns: 1fr; }
    .scale-grid { grid-template-columns: repeat(5, 1fr); }
  }
</style>
</head>
<body>
<div class="layout">
  <aside class="sidebar">
    <div>
      <div class="brand-row">
        <div class="brand-mark">B<span>S</span></div>
        <div>
          <div class="brand-name">BrandForge ID</div>
          <div class="brand-sub">SVG Logo &amp; Brand Book</div>
        </div>
      </div>
      <nav class="nav-group">
        <div class="nav-label">Brand Studio</div>
        <button class="nav-btn active" data-view="overview" onclick="switchView('overview')">
          <span>Overview Brand</span>
          <span class="nav-badge" id="nav-wcag-badge">100%</span>
        </button>
        <button class="nav-btn" data-view="studio" onclick="switchView('studio')">
          <span>Logo SVG Studio</span>
          <span class="nav-badge">5 SVG</span>
        </button>
        <button class="nav-btn" data-view="palette" onclick="switchView('palette')">
          <span>Warna &amp; WCAG</span>
          <span class="nav-badge">Tokens</span>
        </button>
        <button class="nav-btn" data-view="brandbook" onclick="switchView('brandbook')">
          <span>Brand Book PDF</span>
          <span class="nav-badge">15 Hal</span>
        </button>
        <div class="nav-label">AI Director</div>
        <button class="nav-btn" data-view="prompts" onclick="switchView('prompts')">
          <span>Prompt Brand Kit</span>
          <span class="nav-badge">5 Kit</span>
        </button>
      </nav>
    </div>

    <div class="cta-card">
      <div class="cta-pill">PDF</div>
      <div class="cta-title">Cetak Brand Book 15 Hal</div>
      <div class="cta-desc">Export paket klien lengkap: 5 Logo Vektor SVG, Design Tokens &amp; Buku Panduan A4 siap print.</div>
      <div class="cta-actions">
        <a class="cta-btn" id="side-brandbook-link" href="/api/brandbook/BRD-001" target="_blank">Buka Brand Book 15 Hal</a>
        <a class="cta-btn ghost" id="side-tokens-link" href="/api/export/tokens.css">Download tokens.css</a>
      </div>
    </div>
  </aside>

  <main class="main">
    <header class="topbar">
      <div class="brand-switcher" id="brand-switcher"></div>
      <div class="topbar-right">
        <span class="status-chip"><span class="dot"></span>Pure Vector SVG · Zero API Key</span>
        <div class="user-chip">
          <div class="avatar">BS</div>
          <div>
            <div class="user-name">Bagus Sedana</div>
            <div class="user-sub">@bgsedana · Local Studio</div>
          </div>
        </div>
      </div>
    </header>

    <div class="content">
      <!-- OVERVIEW -->
      <section class="view-panel active" id="view-overview">
        <div class="header-row">
          <div>
            <h1 class="page-title" id="ov-title">Aura Estetika — Brand Identity System</h1>
            <p class="page-sub" id="ov-sub">Logo vektor SVG murni, audit warna WCAG 2.1, dan Brand Book PDF 15 halaman siap serah terima klien.</p>
          </div>
          <div class="btn-row">
            <button class="btn" onclick="switchView('studio')">Edit Logo &amp; Warna</button>
            <a class="btn btn-accent" id="ov-brandbook-btn" href="/api/brandbook/BRD-001" target="_blank">Cetak Brand Book 15 Halaman &rarr;</a>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card obsidian">
            <div class="kpi-top">
              <span class="kpi-label">Skor Kontras WCAG 2.1</span>
              <span class="kpi-icon">AA+</span>
            </div>
            <div class="kpi-val" id="kpi-wcag">100%</div>
            <div class="kpi-foot">
              <span class="delta-up" id="kpi-wcag-pass">5/5 pasangan lolos</span>
              <span>Siap cetak &amp; layar web</span>
            </div>
          </div>
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Aset Vektor SVG Siap Unduh</span>
              <span class="kpi-icon">SVG</span>
            </div>
            <div class="kpi-val">5 Varian</div>
            <div class="kpi-foot">
              <span class="delta-up">Scalable 16px – 5m</span>
              <span>Primary, Stacked, Icon, Dark, Mono</span>
            </div>
          </div>
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Brand Book &amp; Klien Tersimpan</span>
              <span class="kpi-icon">15p</span>
            </div>
            <div class="kpi-val" id="kpi-brands">3 Brand</div>
            <div class="kpi-foot">
              <span class="delta-up">15 Halaman A4 PDF</span>
              <span id="kpi-archetype">Archetype: botanical-arch</span>
            </div>
          </div>
        </div>

        <div class="grid-2">
          <div class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">Pratinjau 4 Varian Logo Vektor SVG Murni</h2>
                <div class="card-sub">Bukan PNG buram AI — kode vektor presisi siap buka di Figma, Illustrator &amp; percetakan</div>
              </div>
              <button class="btn btn-sm" onclick="switchView('studio')">Kustomisasi Live</button>
            </div>
            <div class="grid-2-eq" id="ov-svg-grid"></div>
          </div>

          <div class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">Ringkasan Palet &amp; Audit Kontras Live</h2>
                <div class="card-sub">Kalkulasi matematis luminansi WCAG 2.1 secara real-time</div>
              </div>
              <button class="btn btn-sm" onclick="switchView('palette')">Lihat Tokens</button>
            </div>
            <div class="wcag-list" id="ov-wcag-list"></div>
          </div>
        </div>
      </section>

      <!-- LOGO SVG STUDIO -->
      <section class="view-panel" id="view-studio">
        <div class="header-row">
          <div>
            <h1 class="page-title">Logo Vektor SVG Studio (Live Parametric)</h1>
            <p class="page-sub">Ubah nama, tagline, bentuk geometris, atau palet warna — seluruh 5 file SVG &amp; Brand Book 15 halaman ikut berubah otomatis.</p>
          </div>
          <div class="btn-row">
            <button class="btn btn-sm" onclick="applyPresetPalette('#BE185D','#111214','#D97706')">Palet Fuchsia Luxury</button>
            <button class="btn btn-sm" onclick="applyPresetPalette('#0D9488','#111214','#F59E0B')">Palet Teal Modern</button>
            <button class="btn btn-sm" onclick="applyPresetPalette('#4F46E5','#0F172A','#10B981')">Palet Indigo SaaS</button>
          </div>
        </div>

        <div class="card">
          <form class="form-grid" onsubmit="handleSaveBrand(event)">
            <div class="field"><label>Nama Brand</label><input id="ed-name" required /></div>
            <div class="field"><label>Tagline Singkat</label><input id="ed-tagline" required /></div>
            <div class="field"><label>Industri</label><input id="ed-industry" required /></div>
            <div class="field"><label>Bentuk Geometris (Archetype)</label><select id="ed-archetype"></select></div>
            <div class="field"><label>Primary HEX</label><input id="ed-primary" type="color" /></div>
            <div class="field"><label>Secondary Ink HEX</label><input id="ed-secondary" type="color" /></div>
            <div class="field"><label>Accent Spark HEX</label><input id="ed-accent" type="color" /></div>
            <div class="field"><label>Radius Sudut Mark (px)</label><input id="ed-radius" type="number" min="0" max="28" /></div>
            <div class="field" style="justify-content:flex-end">
              <button class="btn btn-primary" type="submit" style="height:38px;justify-content:center">Simpan &amp; Update SVG + Brand Book</button>
            </div>
          </form>
        </div>

        <div class="grid-2-eq" id="studio-svg-grid"></div>
      </section>

      <!-- PALETTE & TOKENS -->
      <section class="view-panel" id="view-palette">
        <div class="header-row">
          <div>
            <h1 class="page-title">Audit Kontras WCAG 2.1 &amp; Design Tokens</h1>
            <p class="page-sub">Skala 10 tingkat otomatis (50–900) + file CSS &amp; JSON siap pakai untuk tim web developer.</p>
          </div>
          <div class="btn-row">
            <a class="btn" href="/api/export/tokens.css">Download tokens.css</a>
            <a class="btn btn-primary" href="/api/export/brand-tokens.json">Download brand-tokens.json</a>
          </div>
        </div>

        <div class="card">
          <div class="card-head"><h2 class="card-title">Skala 10-Step Warna Primary (50 – 900)</h2></div>
          <div class="scale-grid" id="palette-scale-grid"></div>
        </div>

        <div class="grid-2">
          <div class="card">
            <div class="card-head"><h2 class="card-title">Hasil Uji Kontras WCAG 2.1</h2></div>
            <div class="wcag-list" id="palette-wcag-list"></div>
          </div>
          <div class="card">
            <div class="card-head">
              <h2 class="card-title">Kode CSS Custom Properties</h2>
              <button class="btn btn-sm btn-primary" onclick="copyTokensCss()">Copy CSS</button>
            </div>
            <pre class="code-pre" id="tokens-css-pre"></pre>
          </div>
        </div>
      </section>

      <!-- BRAND BOOK 15 HAL -->
      <section class="view-panel" id="view-brandbook">
        <div class="header-row">
          <div>
            <h1 class="page-title">Brand Book 15 Halaman Siap Cetak PDF (A4 Landscape)</h1>
            <p class="page-sub">Semua 15 halaman terisi otomatis dengan vektor SVG, rasio WCAG, kartu nama, dan panduan suara brand.</p>
          </div>
          <a class="btn btn-accent" id="bb-open-btn" href="/api/brandbook/BRD-001" target="_blank">Buka &amp; Cetak Brand Book 15 Hal &rarr;</a>
        </div>

        <div class="card">
          <div class="card-head"><h2 class="card-title">Peta 15 Halaman di Dalam Dokumen PDF</h2></div>
          <div class="toc-grid" id="bb-toc-grid"></div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Buat Proyek Brand Klien Baru</h2>
              <div class="card-sub">Langsung menghasilkan 5 logo SVG + Brand Book 15 halaman khusus klien baru</div>
            </div>
          </div>
          <form class="form-grid" onsubmit="handleCreateBrand(event)">
            <div class="field"><label>Nama Brand Baru</label><input id="nb-name" required placeholder="Surya Dental Bali" /></div>
            <div class="field"><label>Tagline</label><input id="nb-tagline" required placeholder="Klinik Gigi Transparan" /></div>
            <div class="field"><label>Industri</label><input id="nb-industry" required placeholder="Kesehatan & Klinik" /></div>
            <div class="field"><label>Kota</label><input id="nb-city" required value="Denpasar, Bali" /></div>
            <div class="field"><label>Primary HEX</label><input id="nb-primary" type="color" value="#0D9488" /></div>
            <div class="field" style="justify-content:flex-end">
              <button class="btn btn-primary" type="submit" style="height:38px;justify-content:center">+ Buat Brand &amp; 15-Hal Book</button>
            </div>
          </form>
        </div>
      </section>

      <!-- AI PROMPTS -->
      <section class="view-panel" id="view-prompts">
        <div class="header-row">
          <div>
            <h1 class="page-title">5 Mega-Prompt AI Brand Director (Siap Copy)</h1>
            <p class="page-sub">Otomatis terisi nama brand, palet HEX, dan skor WCAG proyek aktifmu.</p>
          </div>
        </div>
        <div id="prompts-list" style="display:flex;flex-direction:column;gap:14px"></div>
      </section>
    </div>
  </main>
</div>
<div class="toast" id="toast">Tersimpan</div>
<script src="/app.js"></script>
</body>
</html>`;
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url || '/', `http://${HOST}:${PORT}`);
    const pathname = urlObj.pathname;

    if (req.method === 'GET' && pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(renderAppHtml());
      return;
    }

    if (req.method === 'GET' && pathname === '/app.js') {
      res.writeHead(200, {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Cache-Control': 'no-store'
      });
      res.end(fs.readFileSync(APP_JS_PATH, 'utf8'));
      return;
    }

    if (req.method === 'GET' && pathname === '/api/state') {
      const db = ensureBrandDb();
      sendJson(res, 200, getFullState(db));
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/api/export/logo/')) {
      const variant = pathname.slice('/api/export/logo/'.length).replace(/\.svg$/i, '');
      const allowed = ['primary', 'stacked', 'icon', 'reversed', 'mono'];
      const chosen = allowed.includes(variant) ? variant : 'primary';
      const db = ensureBrandDb();
      const brand = db.brands.find((b) => b.id === db.activeBrandId) || db.brands[0];
      const svg = renderLogoSvg(brand, chosen);
      res.writeHead(200, {
        'Content-Type': 'image/svg+xml; charset=utf-8',
        'Content-Disposition': `attachment; filename="${brand.slug}-logo-${chosen}.svg"`
      });
      res.end(svg);
      return;
    }

    if (req.method === 'GET' && pathname === '/api/export/tokens.css') {
      const db = ensureBrandDb();
      const brand = db.brands.find((b) => b.id === db.activeBrandId) || db.brands[0];
      res.writeHead(200, {
        'Content-Type': 'text/css; charset=utf-8',
        'Content-Disposition': `attachment; filename="${brand.slug}-tokens.css"`
      });
      res.end(buildTokensCss(brand));
      return;
    }

    if (req.method === 'GET' && pathname === '/api/export/brand-tokens.json') {
      const db = ensureBrandDb();
      const brand = db.brands.find((b) => b.id === db.activeBrandId) || db.brands[0];
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="${brand.slug}-tokens.json"`
      });
      res.end(buildTokensJson(brand));
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/api/brandbook/')) {
      const brandId = decodeURIComponent(pathname.slice('/api/brandbook/'.length));
      const db = ensureBrandDb();
      const brand = db.brands.find((b) => b.id === brandId) || db.brands[0];
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(renderBrandBook15Pages(brand));
      return;
    }

    if (req.method === 'POST' && pathname === '/api/brands/select') {
      const body = await readJsonBody(req);
      const db = ensureBrandDb();
      const target = db.brands.find((b) => b.id === body.brandId);
      if (!target) {
        sendJson(res, 404, { error: 'Brand tidak ditemukan' });
        return;
      }
      db.activeBrandId = target.id;
      writeBrandDb(db);
      sendJson(res, 200, { ok: true, state: getFullState(db) });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/brands/update') {
      const body = await readJsonBody(req);
      const db = ensureBrandDb();
      const brand = db.brands.find((b) => b.id === db.activeBrandId) || db.brands[0];
      if (body.name) {
        brand.name = String(body.name).trim().slice(0, 50);
        brand.slug = slugify(brand.name);
      }
      if (body.tagline) brand.tagline = String(body.tagline).trim().slice(0, 70);
      if (body.industry) brand.industry = String(body.industry).trim().slice(0, 60);
      if (body.archetype && ARCHETYPES.some((a) => a.id === body.archetype)) {
        brand.archetype = body.archetype;
      }
      if (body.cornerRadius != null) {
        brand.cornerRadius = Math.max(0, Math.min(28, Math.round(Number(body.cornerRadius))));
      }
      if (body.colors) {
        brand.colors.primary = normalizeHex(body.colors.primary, brand.colors.primary);
        brand.colors.secondary = normalizeHex(body.colors.secondary, brand.colors.secondary);
        brand.colors.accent = normalizeHex(body.colors.accent, brand.colors.accent);
      }
      writeBrandDb(db);
      sendJson(res, 200, { ok: true, state: getFullState(db) });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/brands/create') {
      const body = await readJsonBody(req);
      const db = ensureBrandDb();
      const name = String(body.name || '').trim().slice(0, 50);
      if (!name) {
        sendJson(res, 400, { error: 'Nama brand wajib diisi' });
        return;
      }
      const slug = slugify(name);
      const id = 'BRD-' + crypto.randomBytes(2).toString('hex').toUpperCase();
      const primary = normalizeHex(body.primary, '#DB2777');
      const newBrand = {
        id,
        slug,
        name,
        tagline: String(body.tagline || 'Modern Local Brand').trim().slice(0, 70),
        industry: String(body.industry || 'UMKM & Jasa Profesional').trim().slice(0, 60),
        archetype: 'monogram-shield',
        cornerRadius: 14,
        owner: 'Bagus Sedana (@bgsedana)',
        website: `${slug}.id`,
        email: `halo@${slug}.id`,
        city: String(body.city || 'Denpasar, Bali').trim().slice(0, 50),
        positioning: `${name} menghadirkan layanan ${String(body.industry || 'profesional').toLowerCase()} dengan standar kualitas transparan dan konsisten.`,
        vision: `Menjadi pilihan paling dipercaya di ${String(body.city || 'Indonesia')} lewat identitas visual rapi dan pelayanan jujur.`,
        values: ['Kualitas Transparan', 'Desain Rapi', 'Layanan Cepat', 'Kepercayaan Jangka Panjang'],
        audience: 'Pelanggan urban dan pemilik usaha yang menghargai standar profesional.',
        voiceDo: ['Gunakan bahasa jelas, jujur, dan sopan', 'Tunjukkan bukti hasil & estimasi transparan', 'Jaga konsistensi visual di setiap kanal'],
        voiceDont: ['Hindari klaim berlebihan tanpa bukti', 'Hindari template desain ramai penuh gradien acak', 'Jangan ubah warna logo di luar palet resmi'],
        colors: {
          primary,
          secondary: '#111214',
          accent: '#F59E0B',
          surface: '#FFFFFF',
          canvas: '#F7F8FA'
        },
        typography: {
          display: 'Outfit, Plus Jakarta Sans, sans-serif',
          body: 'Plus Jakarta Sans, Segoe UI, sans-serif',
          mono: 'JetBrains Mono, Consolas, monospace',
          pairLabel: 'Outfit + Plus Jakarta Sans'
        }
      };
      db.brands.push(newBrand);
      db.activeBrandId = id;
      writeBrandDb(db);
      sendJson(res, 200, { ok: true, brand: newBrand, state: getFullState(db) });
      return;
    }

    sendJson(res, 404, { error: 'Endpoint tidak ditemukan' });
  } catch (err) {
    sendJson(res, 500, { error: err.message || 'Server error' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`BrandForge ID aktif di http://${HOST}:${PORT}`);
});
