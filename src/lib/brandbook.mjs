import { auditBrandPalette } from './color-math.mjs';
import { renderLogoSvg, renderIconMarkInner } from './svg-engine.mjs';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderBrandBook15Pages(brand) {
  const audit = auditBrandPalette(brand.colors);
  const c = audit.normalized;
  const primarySvg = renderLogoSvg(brand, 'primary');
  const stackedSvg = renderLogoSvg(brand, 'stacked');
  const iconSvg = renderLogoSvg(brand, 'icon');
  const monoSvg = renderLogoSvg(brand, 'mono');
  const reversedSvg = renderLogoSvg(brand, 'reversed');
  const year = new Date().getFullYear();

  const tocItems = [
    ['01', 'Cover & Identitas Sistem'],
    ['02', 'Daftar Isi & Ringkasan'],
    ['03', 'Strategi, Visi & Nilai Inti'],
    ['04', 'Arsitektur Logo Utama'],
    ['05', '4 Varian Lockup Resmi'],
    ['06', 'Clear Space & Ukuran Minimum'],
    ['07', 'Larangan Penggunaan Logo'],
    ['08', 'Palet Warna & Aturan 60-30-10'],
    ['09', 'Skala Tint/Shade & Audit WCAG'],
    ['10', 'Sistem Tipografi & Hierarki'],
    ['11', 'Tone of Voice Anti-Slop'],
    ['12', 'Aplikasi Media Sosial'],
    ['13', 'Stationery & Kartu Nama'],
    ['14', 'UI Web & Design Tokens'],
    ['15', 'Serah Terima File & Lisensi']
  ];

  const pageHeader = (num, section) => `
    <div class="p-head">
      <span class="p-brand">${esc(brand.name.toUpperCase())} · BRAND GUIDELINES ${year}</span>
      <span class="p-num">${num} / 15 · ${esc(section)}</span>
    </div>`;

  const pageFooter = (note) => `
    <div class="p-foot">
      <span>${esc(brand.website)} · ${esc(brand.email)}</span>
      <span>${esc(note)}</span>
    </div>`;

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Brand Book 15 Halaman — ${esc(brand.name)}</title>
<style>
  :root {
    --p: ${c.primary};
    --s: ${c.secondary};
    --a: ${c.accent};
    --bg: ${c.canvas};
    --surf: ${c.surface};
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 24px 16px 60px;
    background: #E5E7EB;
    color: var(--s);
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
  }
  .toolbar {
    position: sticky;
    top: 12px;
    z-index: 20;
    background: rgba(17,18,20,0.92);
    backdrop-filter: blur(8px);
    color: #FFFFFF;
    padding: 10px 16px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    gap: 12px;
    box-shadow: 0 12px 30px rgba(0,0,0,0.22);
    flex-wrap: wrap;
  }
  .toolbar-info { font-size: 13px; font-weight: 600; color: #E5E7EB; padding-right: 6px; }
  .btn {
    border: 1px solid rgba(255,255,255,0.2);
    background: rgba(255,255,255,0.1);
    color: #FFFFFF;
    padding: 8px 14px;
    border-radius: 9px;
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
    text-decoration: none;
  }
  .btn-primary { background: var(--p); border-color: var(--p); }
  .page {
    width: 100%;
    max-width: 1122px;
    aspect-ratio: 297 / 210;
    background: #FFFFFF;
    border-radius: 16px;
    padding: 38px 48px 32px;
    box-shadow: 0 18px 45px rgba(17,18,20,0.12);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
  }
  .page.dark {
    background: var(--s);
    color: #FFFFFF;
  }
  .p-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.1em;
    color: #6B7280;
    border-bottom: 1px solid #E5E7EB;
    padding-bottom: 12px;
  }
  .page.dark .p-head { color: #9CA3AF; border-color: rgba(255,255,255,0.12); }
  .p-num { color: var(--p); font-family: ui-monospace, Consolas, monospace; }
  .p-foot {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: #9CA3AF;
    border-top: 1px solid #F1F3F5;
    padding-top: 10px;
  }
  .page.dark .p-foot { border-color: rgba(255,255,255,0.12); }
  .p-body { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 18px; padding: 14px 0; }
  h1.cover-title { font-size: 62px; font-weight: 900; letter-spacing: -0.04em; line-height: 1.02; margin: 0; }
  h2.sec-title { font-size: 30px; font-weight: 900; letter-spacing: -0.025em; margin: 0; }
  p.lead { font-size: 15px; line-height: 1.6; color: #4B5563; margin: 0; max-width: 780px; }
  .page.dark p.lead { color: #D1D5DB; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
  .grid-5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; }
  .box {
    border: 1px solid #E5E7EB;
    border-radius: 14px;
    padding: 18px;
    background: #FAFAFB;
  }
  .box.white { background: #FFFFFF; }
  .box.dark { background: var(--s); color: #FFFFFF; border-color: var(--s); }
  .tag {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    background: #FDF2F8;
    color: var(--p);
  }
  .toc-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px 18px; }
  .toc-item {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 8px 12px;
    border: 1px solid #F1F3F5;
    border-radius: 10px;
    font-size: 12.5px;
    font-weight: 600;
  }
  .toc-n { font-family: ui-monospace, Consolas, monospace; color: var(--p); font-weight: 800; }
  .logo-stage {
    border: 1px solid #E5E7EB;
    border-radius: 16px;
    padding: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 160px;
    background: #FFFFFF;
  }
  .logo-stage.dark { background: var(--s); border-color: var(--s); }
  .logo-stage svg { max-width: 100%; height: auto; max-height: 130px; }
  .clearspace-frame {
    border: 2px dashed var(--p);
    padding: 34px 44px;
    border-radius: 14px;
    position: relative;
    background: #FFF;
  }
  .cs-lbl {
    position: absolute;
    font-family: ui-monospace, Consolas, monospace;
    font-size: 11px;
    font-weight: 800;
    color: var(--p);
    background: #FFFFFF;
    padding: 2px 6px;
  }
  .dont-box {
    border: 1px solid #FECACA;
    background: #FEF2F2;
    border-radius: 12px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    text-align: center;
    font-size: 12px;
    color: #991B1B;
    font-weight: 600;
  }
  .swatch-bar { height: 86px; border-radius: 10px; border: 1px solid rgba(0,0,0,0.08); margin-bottom: 10px; }
  .scale-strip { display: grid; grid-template-columns: repeat(10, 1fr); gap: 6px; }
  .scale-cell { border-radius: 9px; overflow: hidden; border: 1px solid #E5E7EB; text-align: center; font-size: 10.5px; }
  .scale-color { height: 50px; }
  .scale-meta { padding: 5px 2px; font-family: ui-monospace, Consolas, monospace; }
  .wcag-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 14px;
    border: 1px solid #E5E7EB;
    border-radius: 10px;
    font-size: 12.5px;
  }
  .chip-pass { background: #ECFDF5; color: #047857; padding: 3px 9px; border-radius: 999px; font-weight: 800; font-size: 11px; }
  .chip-fail { background: #FEF2F2; color: #DC2626; padding: 3px 9px; border-radius: 999px; font-weight: 800; font-size: 11px; }
  .biz-card-mock {
    width: 100%;
    aspect-ratio: 90 / 55;
    border-radius: 14px;
    padding: 22px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    box-shadow: 0 14px 28px rgba(17,18,20,0.12);
  }
  ul.clean { margin: 8px 0 0; padding-left: 18px; font-size: 13px; line-height: 1.65; color: #374151; }
  @media print {
    @page { size: A4 landscape; margin: 0; }
    body { background: #FFFFFF; padding: 0; gap: 0; }
    .toolbar { display: none; }
    .page {
      max-width: 100%;
      width: 297mm;
      height: 210mm;
      border-radius: 0;
      box-shadow: none;
      margin: 0;
    }
  }
</style>
</head>
<body>
  <div class="toolbar">
    <span class="toolbar-info">Brand Book 15 Halaman · ${esc(brand.name)} (A4 Landscape Siap Cetak)</span>
    <button class="btn btn-primary" onclick="window.print()">Cetak / Save as PDF (15 Hal)</button>
    <a class="btn" href="/">Kembali ke BrandForge Studio</a>
  </div>

  <!-- PAGE 01: COVER -->
  <section class="page dark">
    <div style="position:absolute;right:-90px;top:-90px;width:440px;height:440px;border-radius:50%;background:radial-gradient(circle, ${c.primary}55 0%, transparent 70%);"></div>
    ${pageHeader('01', 'BRAND IDENTITY GUIDELINES')}
    <div class="p-body" style="position:relative;z-index:2;gap:24px">
      <div style="width:76px;height:76px">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="76" height="76">${renderIconMarkInner(brand, 'reversed')}</svg>
      </div>
      <div>
        <div style="font-family:ui-monospace,Consolas,monospace;font-size:12px;letter-spacing:0.18em;color:${c.primary};font-weight:800;margin-bottom:10px">OFFICIAL BRAND BOOK · EDISI ${year}</div>
        <h1 class="cover-title">${esc(brand.name)}</h1>
        <p class="lead" style="margin-top:14px;font-size:19px">${esc(brand.tagline)} — Panduan Resmi Logo Vektor, Warna WCAG, Tipografi, Suara Brand &amp; Sistem UI.</p>
      </div>
      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <span style="padding:7px 14px;border-radius:999px;background:rgba(255,255,255,0.1);font-size:12px;font-weight:700">15 Halaman A4</span>
        <span style="padding:7px 14px;border-radius:999px;background:rgba(255,255,255,0.1);font-size:12px;font-weight:700">4 Varian Vektor SVG</span>
        <span style="padding:7px 14px;border-radius:999px;background:rgba(255,255,255,0.1);font-size:12px;font-weight:700">Skor Kontras WCAG ${audit.score}%</span>
      </div>
    </div>
    ${pageFooter(`Disusun oleh ${brand.owner} · ${brand.city}`)}
  </section>

  <!-- PAGE 02: TABLE OF CONTENTS -->
  <section class="page">
    ${pageHeader('02', 'DAFTAR ISI & RINGKASAN')}
    <div class="p-body">
      <div>
        <span class="tag">PANDUAN LENGKAP</span>
        <h2 class="sec-title" style="margin-top:8px">Isi Dokumen Brand Book (15 Halaman)</h2>
        <p class="lead" style="margin-top:6px">Dokumen ini menjadi rujukan tunggal untuk desainer, tim marketing, percetakan, dan developer agar seluruh titik sentuh ${esc(brand.name)} selalu konsisten.</p>
      </div>
      <div class="toc-grid">
        ${tocItems.map(([n, t]) => `<div class="toc-item"><span class="toc-n">${n}</span><span>${esc(t)}</span></div>`).join('')}
      </div>
    </div>
    ${pageFooter('Bagian 1 · Fondasi Sistem Identitas')}
  </section>

  <!-- PAGE 03: BRAND STRATEGY -->
  <section class="page">
    ${pageHeader('03', 'STRATEGI, VISI & NILAI INTI')}
    <div class="p-body">
      <div>
        <span class="tag">${esc(brand.industry.toUpperCase())}</span>
        <h2 class="sec-title" style="margin-top:8px">Strategi &amp; Positioning ${esc(brand.name)}</h2>
      </div>
      <div class="grid-2">
        <div class="box dark">
          <div style="font-size:11px;letter-spacing:0.12em;color:${c.primary};font-weight:800">POSITIONING 1 KALIMAT</div>
          <div style="font-size:18px;font-weight:700;line-height:1.5;margin-top:10px">${esc(brand.positioning)}</div>
        </div>
        <div class="box">
          <div style="font-size:11px;letter-spacing:0.12em;color:#6B7280;font-weight:800">VISI &amp; TARGET AUDIENS</div>
          <p style="font-size:13.5px;line-height:1.6;margin:8px 0"><strong>Visi:</strong> ${esc(brand.vision)}</p>
          <p style="font-size:13.5px;line-height:1.6;margin:8px 0 0"><strong>Audiens Utama:</strong> ${esc(brand.audience)}</p>
        </div>
      </div>
      <div class="grid-4">
        ${(brand.values || []).slice(0, 4).map((v, i) => `
          <div class="box white">
            <div style="font-family:ui-monospace,Consolas,monospace;color:var(--p);font-weight:800;font-size:12px">NILAI 0${i + 1}</div>
            <div style="font-size:15px;font-weight:800;margin-top:6px">${esc(v)}</div>
          </div>`).join('')}
      </div>
    </div>
    ${pageFooter('Strategi Brand — Dasar Pengambilan Keputusan Visual')}
  </section>

  <!-- PAGE 04: PRIMARY LOGO -->
  <section class="page">
    ${pageHeader('04', 'ARSITEKTUR LOGO UTAMA')}
    <div class="p-body">
      <div>
        <span class="tag">PURE VECTOR SVG</span>
        <h2 class="sec-title" style="margin-top:8px">Logo Utama (Primary Horizontal Lockup)</h2>
        <p class="lead" style="margin-top:6px">Dibangun sebagai kurva vektor SVG murni pada grid <code>viewBox="0 0 64 64"</code> — tajam tanpa pecah dari favicon 16px hingga papan nama 5 meter.</p>
      </div>
      <div class="logo-stage" style="min-height:240px">${primarySvg}</div>
      <div class="grid-3">
        <div class="box"><strong>Archetype Geometris</strong><div style="font-size:12.5px;color:#4B5563;margin-top:4px">${esc(brand.archetype)} · radius ${esc(brand.cornerRadius)}px</div></div>
        <div class="box"><strong>Format Master</strong><div style="font-size:12.5px;color:#4B5563;margin-top:4px">SVG Vektor + PDF Cetak + PNG 2x</div></div>
        <div class="box"><strong>Prioritas Pemakaian</strong><div style="font-size:12.5px;color:#4B5563;margin-top:4px">Header website, proposal, kop surat &amp; banner</div></div>
      </div>
    </div>
    ${pageFooter('Arsitektur Logo Utama · Skalabilitas Tak Terbatas')}
  </section>

  <!-- PAGE 05: 4 LOCKUP VARIANTS -->
  <section class="page">
    ${pageHeader('05', '4 VARIAN LOCKUP RESMI')}
    <div class="p-body">
      <h2 class="sec-title">Varian Logo untuk Setiap Media</h2>
      <div class="grid-2">
        <div class="box white">
          <div style="font-size:11.5px;font-weight:800;color:#6B7280;margin-bottom:10px">01 · STACKED (VERTIKAL) — Kemasan &amp; Cover</div>
          <div class="logo-stage" style="min-height:145px">${stackedSvg}</div>
        </div>
        <div class="box white">
          <div style="font-size:11.5px;font-weight:800;color:#6B7280;margin-bottom:10px">02 · REVERSED (DARK MODE) — Latar Gelap</div>
          <div class="logo-stage dark" style="min-height:145px">${reversedSvg}</div>
        </div>
        <div class="box white">
          <div style="font-size:11.5px;font-weight:800;color:#6B7280;margin-bottom:10px">03 · ICON MARK — Avatar, Favicon &amp; Bordir</div>
          <div class="logo-stage" style="min-height:130px"><div style="width:92px;height:92px">${iconSvg}</div></div>
        </div>
        <div class="box white">
          <div style="font-size:11.5px;font-weight:800;color:#6B7280;margin-bottom:10px">04 · MONOCHROME — Stempel, Struk Thermal &amp; Emboss</div>
          <div class="logo-stage" style="min-height:130px">${monoSvg}</div>
        </div>
      </div>
    </div>
    ${pageFooter('Seluruh varian tersedia dalam format .svg siap edit')}
  </section>

  <!-- PAGE 06: CLEAR SPACE & MINIMUM SIZE -->
  <section class="page">
    ${pageHeader('06', 'AREA AMAN & UKURAN MINIMUM')}
    <div class="p-body">
      <h2 class="sec-title">Zona Aman (Clear Space) &amp; Batas Ukuran</h2>
      <div class="grid-2" style="align-items:center">
        <div class="box" style="display:flex;justify-content:center;padding:34px">
          <div class="clearspace-frame">
            <span class="cs-lbl" style="top:-10px;left:50%;transform:translateX(-50%)">1x CLEAR SPACE</span>
            <span class="cs-lbl" style="bottom:-10px;left:50%;transform:translateX(-50%)">1x CLEAR SPACE</span>
            <span class="cs-lbl" style="left:-14px;top:50%;transform:translateY(-50%)">1x</span>
            <span class="cs-lbl" style="right:-14px;top:50%;transform:translateY(-50%)">1x</span>
            ${primarySvg}
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:14px">
          <div class="box white">
            <strong>Aturan Jarak Aman (1x Unit)</strong>
            <p style="font-size:13px;color:#4B5563;margin:6px 0 0">Jaga ruang kosong minimal setara 1/2 tinggi ikon mark di seluruh 4 sisi logo. Jangan menempelkan teks, tombol, atau tepi foto ke dalam garis putus-putus.</p>
          </div>
          <div class="box white">
            <strong>Ukuran Minimum Digital &amp; Cetak</strong>
            <ul class="clean">
              <li><strong>Primary Lockup Digital:</strong> minimal lebar <code>140px</code></li>
              <li><strong>Primary Lockup Cetak:</strong> minimal lebar <code>35mm</code></li>
              <li><strong>Icon Mark Saja:</strong> minimal <code>24×24px</code> (favicon) atau <code>10mm</code> (cetak)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
    ${pageFooter('Menjaga keterbacaan & wibawa logo di semua ukuran layar')}
  </section>

  <!-- PAGE 07: LOGO DON'TS -->
  <section class="page">
    ${pageHeader('07', 'LARANGAN PENGGUNAAN LOGO')}
    <div class="p-body">
      <div>
        <span class="tag" style="background:#FEF2F2;color:#DC2626">LOGO DON'TS</span>
        <h2 class="sec-title" style="margin-top:8px">6 Kesalahan yang Dilarang Keras</h2>
      </div>
      <div class="grid-3">
        <div class="dont-box"><div style="transform:scaleX(1.38);width:170px">${primarySvg}</div><span>Jangan menarik / merenggangkan proporsi logo</span></div>
        <div class="dont-box"><div style="transform:rotate(-14deg);width:170px">${primarySvg}</div><span>Jangan memutar miring logo sembarangan</span></div>
        <div class="dont-box"><div style="filter:hue-rotate(155deg);width:170px">${primarySvg}</div><span>Jangan mengubah warna di luar palet resmi</span></div>
        <div class="dont-box"><div style="opacity:0.28;width:170px">${primarySvg}</div><span>Jangan memakai kontras pudar / tidak terbaca</span></div>
        <div class="dont-box"><div style="filter:drop-shadow(6px 8px 3px #DC2626);width:170px">${primarySvg}</div><span>Jangan menambahkan drop-shadow atau glow berat</span></div>
        <div class="dont-box"><div style="background:repeating-linear-gradient(45deg,#FDE68A,#FDE68A 8px,#FCA5A5 8px,#FCA5A5 16px);padding:6px;border-radius:8px;width:180px">${primarySvg}</div><span>Jangan menaruh logo di atas latar ramai tanpa kontras</span></div>
      </div>
    </div>
    ${pageFooter('Konsistensi adalah kunci nilai brand terasa mahal')}
  </section>

  <!-- PAGE 08: COLOR SYSTEM -->
  <section class="page">
    ${pageHeader('08', 'PALET WARNA & ATURAN 60-30-10')}
    <div class="p-body">
      <div>
        <span class="tag">SISTEM WARNA RESMI</span>
        <h2 class="sec-title" style="margin-top:8px">Palet Warna Utama &amp; Kode Teknis (HEX / RGB / HSL)</h2>
        <p class="lead" style="margin-top:6px">Terapkan aturan <strong>60% Surface/Canvas bersih</strong>, <strong>30% Primary &amp; Secondary Ink</strong>, dan <strong>10% Accent Spark</strong> untuk titik fokus konversi.</p>
      </div>
      <div class="grid-5">
        ${audit.specs.map((sp) => `
          <div class="box white" style="padding:14px">
            <div class="swatch-bar" style="background:${sp.hex}"></div>
            <div style="font-size:13px;font-weight:800">${esc(sp.role)}</div>
            <div style="font-family:ui-monospace,Consolas,monospace;font-size:12px;font-weight:800;color:var(--p);margin:4px 0">${sp.hex}</div>
            <div style="font-family:ui-monospace,Consolas,monospace;font-size:10.5px;color:#6B7280">${sp.rgbText}<br/>${sp.hslText}</div>
            <div style="font-size:11px;color:#4B5563;margin-top:6px;line-height:1.4">${esc(sp.usage)}</div>
          </div>`).join('')}
      </div>
    </div>
    ${pageFooter('Gunakan kode HEX akurat untuk web & konversi CMYK saat cetak offset')}
  </section>

  <!-- PAGE 09: TINT/SHADE SCALE & WCAG AUDIT -->
  <section class="page">
    ${pageHeader('09', 'SKALA WARNA & AUDIT KONTRAS WCAG 2.1')}
    <div class="p-body">
      <div style="display:flex;justify-content:space-between;align-items:flex-end">
        <div>
          <h2 class="sec-title">Skala 10-Step Primary &amp; Uji Aksesibilitas</h2>
          <p class="lead" style="margin-top:4px">Dihitung matematis langsung dari luminansi warna (target minimal rasio 4.5:1 untuk teks WCAG AA).</p>
        </div>
        <span class="chip-pass" style="font-size:13px;padding:7px 14px">SKOR WCAG: ${audit.score}% (${audit.passCount}/${audit.totalPairs} PASS)</span>
      </div>
      <div class="scale-strip">
        ${audit.primaryScale.map((sc) => `
          <div class="scale-cell">
            <div class="scale-color" style="background:${sc.hex}"></div>
            <div class="scale-meta"><strong>${sc.step}</strong><br/>${sc.hex}</div>
          </div>`).join('')}
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${audit.pairs.map((p) => `
          <div class="wcag-row">
            <div style="display:flex;align-items:center;gap:12px">
              <span style="padding:4px 10px;border-radius:7px;font-weight:800;font-size:11.5px;color:${p.fg};background:${p.bg};border:1px solid #E5E7EB">Aa Contoh</span>
              <strong>${esc(p.name)}</strong>
              <span style="font-family:ui-monospace,Consolas,monospace;font-size:11.5px;color:#6B7280">${p.fg} / ${p.bg}</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px">
              <strong style="font-family:ui-monospace,Consolas,monospace">${p.ratio}:1</strong>
              <span class="${p.wcag.pass ? 'chip-pass' : 'chip-fail'}">${esc(p.wcag.label)}</span>
            </div>
          </div>`).join('')}
      </div>
    </div>
    ${pageFooter('Audit WCAG otomatis mencegah teks tombol atau brosur gagal terbaca')}
  </section>

  <!-- PAGE 10: TYPOGRAPHY -->
  <section class="page">
    ${pageHeader('10', 'SISTEM TIPOGRAFI & HIERARKI')}
    <div class="p-body">
      <div>
        <span class="tag">${esc(brand.typography.pairLabel)}</span>
        <h2 class="sec-title" style="margin-top:8px">Pasangan Font &amp; Skala Ukuran</h2>
      </div>
      <div class="grid-2">
        <div class="box white">
          <div style="font-size:11px;font-weight:800;color:var(--p);letter-spacing:0.1em">DISPLAY / HEADLINE</div>
          <div style="font-size:48px;font-weight:900;letter-spacing:-0.03em;margin:8px 0">Aa Bb Cc 123</div>
          <div style="font-family:ui-monospace,Consolas,monospace;font-size:12px;color:#6B7280">${esc(brand.typography.display)}</div>
          <p style="font-size:13px;color:#4B5563;margin-top:10px">Dipakai untuk judul utama H1–H3, angka KPI, dan cover kampanye dengan tracking rapat (<code>-0.025em</code>).</p>
        </div>
        <div class="box white">
          <div style="font-size:11px;font-weight:800;color:#6B7280;letter-spacing:0.1em">BODY COPY &amp; MONOSPACE</div>
          <div style="font-size:20px;font-weight:600;margin:10px 0 6px;line-height:1.45">Kejelasan adalah bentuk kemewahan paling jujur dalam desain modern.</div>
          <div style="font-family:ui-monospace,Consolas,monospace;font-size:12px;color:#6B7280">${esc(brand.typography.body)}</div>
          <div style="font-family:ui-monospace,Consolas,monospace;font-size:12px;background:#F3F4F6;padding:8px 10px;border-radius:8px;margin-top:12px">MONO: ${esc(brand.typography.mono)} — harga, kode SKU &amp; label teknis</div>
        </div>
      </div>
      <div class="grid-4">
        <div class="box"><strong>H1 Hero</strong><div style="font-size:12px;color:#6B7280">48–64px · Bold 800</div></div>
        <div class="box"><strong>H2 Section</strong><div style="font-size:12px;color:#6B7280">28–36px · Bold 800</div></div>
        <div class="box"><strong>Body Copy</strong><div style="font-size:12px;color:#6B7280">15–16px · Line 1.6</div></div>
        <div class="box"><strong>Caption/Label</strong><div style="font-size:12px;color:#6B7280">11–12px · Uppercase</div></div>
      </div>
    </div>
    ${pageFooter('Maksimal 2 keluarga font aktif agar muat halaman tetap cepat')}
  </section>

  <!-- PAGE 11: TONE OF VOICE -->
  <section class="page">
    ${pageHeader('11', 'TONE OF VOICE & COPYWRITING ANTI-SLOP')}
    <div class="p-body">
      <h2 class="sec-title">Cara ${esc(brand.name)} Berbicara ke Pelanggan</h2>
      <div class="grid-2">
        <div class="box" style="border-color:#A7F3D0;background:#ECFDF5">
          <strong style="color:#047857;font-size:14px">LAKUKAN (DO'S)</strong>
          <ul class="clean" style="color:#065F46">${(brand.voiceDo || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>
        <div class="box" style="border-color:#FECACA;background:#FEF2F2">
          <strong style="color:#B91C1C;font-size:14px">HINDARI (DON'TS)</strong>
          <ul class="clean" style="color:#991B1B">${(brand.voiceDont || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>
      </div>
      <div class="box white">
        <div style="font-size:11px;font-weight:800;color:var(--p);letter-spacing:0.1em">CONTOH HEADLINE WEBSITE &amp; BIO RESMI</div>
        <div style="font-size:18px;font-weight:800;margin-top:6px">"${esc(brand.name)} — ${esc(brand.tagline)}"</div>
        <p style="font-size:13.5px;color:#4B5563;margin:6px 0 0">${esc(brand.positioning)}</p>
      </div>
    </div>
    ${pageFooter('Suara brand konsisten membangun kepercayaan sebelum pelanggan klik beli')}
  </section>

  <!-- PAGE 12: SOCIAL MEDIA APPLICATION -->
  <section class="page">
    ${pageHeader('12', 'APLIKASI MEDIA SOSIAL & DIGITAL')}
    <div class="p-body">
      <h2 class="sec-title">Standar Profil Instagram, LinkedIn &amp; Carousel</h2>
      <div class="grid-3">
        <div class="box white" style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px">
          <div style="width:76px;height:76px;border-radius:50%;overflow:hidden;border:2px solid var(--p);padding:4px">${iconSvg}</div>
          <strong>Avatar Profil (1:1)</strong>
          <div style="font-size:12px;color:#6B7280">Selalu gunakan Icon Mark saja tanpa tagline kecil agar tetap tajam di layar HP.</div>
        </div>
        <div class="box dark" style="display:flex;flex-direction:column;justify-content:space-between;min-height:190px">
          <span style="font-size:10.5px;font-family:ui-monospace,Consolas,monospace;color:${c.primary};font-weight:800">COVER CAROUSEL 4:5</span>
          <div style="font-size:21px;font-weight:900;line-height:1.15">${esc(brand.name)}:<br/><span style="color:${c.primary}">${esc(brand.tagline)}</span></div>
          <div style="font-size:11px;color:#9CA3AF">Geser untuk panduan lengkap &rarr;</div>
        </div>
        <div class="box" style="background:var(--bg);display:flex;flex-direction:column;justify-content:space-between;min-height:190px">
          <span class="tag">SLIDE EDUKASI</span>
          <div style="font-size:15px;font-weight:800;line-height:1.35">Gunakan latar bersih #FFFFFF/#F7F8FA, maksimal 35 kata per slide &amp; 1 angka sorotan utama.</div>
          <div style="font-size:11px;color:#6B7280;font-weight:700">${esc(brand.website)}</div>
        </div>
      </div>
    </div>
    ${pageFooter('Template visual menjaga feed rapi dalam 3 detik pertama')}
  </section>

  <!-- PAGE 13: STATIONERY & PRINT -->
  <section class="page">
    ${pageHeader('13', 'STATIONERY, KARTU NAMA & CETAK')}
    <div class="p-body">
      <h2 class="sec-title">Aplikasi Kartu Nama (90×55mm) &amp; Identitas Cetak</h2>
      <div class="grid-2" style="align-items:center">
        <div class="biz-card-mock" style="background:var(--s);color:#FFFFFF">
          <div style="width:190px">${reversedSvg}</div>
          <div style="font-size:11.5px;color:#9CA3AF">${esc(brand.tagline)} · ${esc(brand.city)}</div>
        </div>
        <div class="biz-card-mock" style="background:#FFFFFF;border:1px solid #E5E7EB;color:var(--s)">
          <div>
            <div style="font-size:19px;font-weight:900">${esc(brand.owner)}</div>
            <div style="font-size:12px;color:var(--p);font-weight:700;margin-top:2px">Founder &amp; Brand Lead</div>
          </div>
          <div style="font-size:12px;color:#4B5563;line-height:1.65;border-top:1px solid #F1F3F5;padding-top:10px">
            <strong>Web:</strong> ${esc(brand.website)}<br/>
            <strong>Email:</strong> ${esc(brand.email)}<br/>
            <strong>Lokasi:</strong> ${esc(brand.city)}
          </div>
        </div>
      </div>
      <div class="box"><strong>Spesifikasi Percetakan:</strong> Kertas Art Carton 310gsm / Cotton Paper 600gsm laminasi doff, bleed 3mm di semua sisi, konversi warna ke CMYK sebelum cetak massal.</div>
    </div>
    ${pageFooter('Siap serahkan langsung ke vendor percetakan lokal')}
  </section>

  <!-- PAGE 14: WEB UI & DESIGN TOKENS -->
  <section class="page">
    ${pageHeader('14', 'APLIKASI WEB UI & DESIGN TOKENS')}
    <div class="p-body">
      <h2 class="sec-title">Pratinjau Komponen Website &amp; CSS Tokens</h2>
      <div class="grid-2">
        <div class="box white" style="display:flex;flex-direction:column;gap:14px">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong style="font-size:15px">${esc(brand.name)}</strong>
            <span style="padding:5px 12px;border-radius:999px;background:var(--p);color:#FFF;font-size:11.5px;font-weight:700">Konsultasi WA</span>
          </div>
          <div style="font-size:22px;font-weight:900;line-height:1.2">${esc(brand.tagline)}</div>
          <p style="font-size:12.5px;color:#4B5563;margin:0">${esc(brand.positioning)}</p>
          <div style="display:flex;gap:8px">
            <span style="padding:9px 14px;border-radius:10px;background:var(--p);color:#FFF;font-size:12px;font-weight:700">Primary CTA</span>
            <span style="padding:9px 14px;border-radius:10px;background:var(--s);color:#FFF;font-size:12px;font-weight:700">Dark Action</span>
            <span style="padding:9px 14px;border-radius:10px;border:1px solid #D1D5DB;font-size:12px;font-weight:700">Secondary</span>
          </div>
        </div>
        <div class="box dark" style="font-family:ui-monospace,Consolas,monospace;font-size:11.5px;line-height:1.65">
          <div style="color:${c.primary};font-weight:800;margin-bottom:6px">/* tokens.css — Siap Paste */</div>
          :root {<br/>
          &nbsp;&nbsp;--brand-primary: ${c.primary};<br/>
          &nbsp;&nbsp;--brand-secondary: ${c.secondary};<br/>
          &nbsp;&nbsp;--brand-accent: ${c.accent};<br/>
          &nbsp;&nbsp;--brand-surface: ${c.surface};<br/>
          &nbsp;&nbsp;--brand-canvas: ${c.canvas};<br/>
          &nbsp;&nbsp;--radius-mark: ${brand.cornerRadius}px;<br/>
          }
        </div>
      </div>
    </div>
    ${pageFooter('File tokens.css dan brand-tokens.json tersedia langsung dari BrandForge ID')}
  </section>

  <!-- PAGE 15: CLIENT HANDOFF & LICENSE -->
  <section class="page dark">
    ${pageHeader('15', 'SERAH TERIMA FILE & LISENSI KLIEN')}
    <div class="p-body">
      <h2 class="sec-title" style="color:#FFFFFF">Paket Deliverables Resmi ${esc(brand.name)}</h2>
      <div class="grid-2">
        <div class="box" style="background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.12);color:#E5E7EB">
          <strong style="color:${c.primary}">CHECKLIST FOLDER SERAH TERIMA</strong>
          <ul class="clean" style="color:#D1D5DB">
            <li><code>logo-primary.svg</code> (Horizontal Utama)</li>
            <li><code>logo-stacked.svg</code> (Vertikal Kemasan)</li>
            <li><code>logo-icon.svg</code> (Avatar &amp; Favicon)</li>
            <li><code>logo-reversed.svg</code> &amp; <code>logo-mono.svg</code></li>
            <li><code>tokens.css</code> &amp; <code>brand-tokens.json</code></li>
            <li><code>brandbook-15pages.pdf</code> (Dokumen ini)</li>
          </ul>
        </div>
        <div class="box" style="background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.12);color:#E5E7EB;display:flex;flex-direction:column;justify-content:space-between">
          <div>
            <strong style="color:${c.primary}">KONTAK &amp; PEMELIHARAAN BRAND</strong>
            <p style="font-size:13px;line-height:1.65;color:#D1D5DB;margin-top:8px">Seluruh aset vektor SVG dan panduan identitas dalam dokumen ini siap diserahkan penuh kepada pemilik brand <strong>${esc(brand.name)}</strong> untuk pemakaian cetak, digital, dan pengembangan aplikasi.</p>
          </div>
          <div style="font-family:ui-monospace,Consolas,monospace;font-size:12px;color:#9CA3AF;border-top:1px solid rgba(255,255,255,0.12);padding-top:12px">
            Dibuat dengan BrandForge ID · ${esc(brand.owner)}<br/>
            ${esc(brand.website)} · ${esc(brand.email)}
          </div>
        </div>
      </div>
    </div>
    ${pageFooter(`Akhir Dokumen · Brand Book 15 Halaman ${brand.name}`)}
  </section>
</body>
</html>`;
}
