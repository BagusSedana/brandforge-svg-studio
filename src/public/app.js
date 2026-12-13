let STATE = null;
let CURRENT_VIEW = 'overview';

const TOC_15 = [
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

const VARIANT_META = [
  { key: 'primary', label: 'Primary Horizontal', desc: 'Header web, proposal & kop surat', dark: false },
  { key: 'reversed', label: 'Reversed Dark Mode', desc: 'Latar gelap, presentasi & kartu hitam', dark: true },
  { key: 'stacked', label: 'Stacked Vertical', desc: 'Kemasan, tote bag & cover cetak', dark: false },
  { key: 'icon', label: 'Icon Mark Only', desc: 'Avatar IG, favicon & app icon', dark: false },
  { key: 'mono', label: 'Monochrome Black', desc: 'Stempel, emboss & struk thermal', dark: false }
];

function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
}

function switchView(view) {
  CURRENT_VIEW = view;
  document.querySelectorAll('.nav-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.view === view);
  });
  document.querySelectorAll('.view-panel').forEach((p) => {
    p.classList.toggle('active', p.id === 'view-' + view);
  });
  renderAll();
}

async function fetchState() {
  const res = await fetch('/api/state', { cache: 'no-store' });
  STATE = await res.json();
  syncEditorInputs();
  renderAll();
}

function syncEditorInputs() {
  if (!STATE) return;
  const b = STATE.activeBrand;
  document.getElementById('ed-name').value = b.name;
  document.getElementById('ed-tagline').value = b.tagline;
  document.getElementById('ed-industry').value = b.industry;
  document.getElementById('ed-primary').value = b.colors.primary;
  document.getElementById('ed-secondary').value = b.colors.secondary;
  document.getElementById('ed-accent').value = b.colors.accent;
  document.getElementById('ed-radius').value = b.cornerRadius;

  const sel = document.getElementById('ed-archetype');
  if (sel.options.length !== STATE.archetypes.length) {
    sel.innerHTML = '';
    STATE.archetypes.forEach((ar) => {
      const opt = document.createElement('option');
      opt.value = ar.id;
      opt.textContent = ar.name + ' — ' + ar.hint;
      sel.appendChild(opt);
    });
  }
  sel.value = b.archetype;
}

function renderAll() {
  if (!STATE) return;
  const b = STATE.activeBrand;
  const au = STATE.audit;
  const bbUrl = '/api/brandbook/' + encodeURIComponent(b.id);

  document.getElementById('nav-wcag-badge').textContent = au.score + '%';
  document.getElementById('side-brandbook-link').href = bbUrl;
  document.getElementById('ov-brandbook-btn').href = bbUrl;
  document.getElementById('bb-open-btn').href = bbUrl;

  document.getElementById('ov-title').textContent = b.name + ' — Brand Identity System';
  document.getElementById('ov-sub').textContent = b.tagline + ' (' + b.industry + ') · ' + b.city;
  document.getElementById('kpi-wcag').textContent = au.score + '%';
  document.getElementById('kpi-wcag-pass').textContent = au.passCount + '/' + au.totalPairs + ' pasangan lolos WCAG';
  document.getElementById('kpi-brands').textContent = STATE.brands.length + ' Brand';
  document.getElementById('kpi-archetype').textContent = 'Archetype: ' + b.archetype;

  renderSwitcher();
  renderSvgGrid('ov-svg-grid', VARIANT_META.slice(0, 4));
  renderSvgGrid('studio-svg-grid', VARIANT_META);
  renderWcagList('ov-wcag-list');
  renderWcagList('palette-wcag-list');
  renderScale();
  document.getElementById('tokens-css-pre').textContent = STATE.tokensCss;
  renderToc15();
  renderPrompts();
}

function renderSwitcher() {
  const wrap = document.getElementById('brand-switcher');
  wrap.innerHTML = '';
  STATE.brands.forEach((br) => {
    const btn = document.createElement('button');
    btn.className = 'sw-chip' + (br.id === STATE.activeBrandId ? ' active' : '');
    const dot = document.createElement('span');
    dot.className = 'sw-dot';
    dot.style.background = br.colors.primary;
    const lbl = document.createElement('span');
    lbl.textContent = br.name;
    btn.append(dot, lbl);
    btn.addEventListener('click', () => selectBrand(br.id));
    wrap.appendChild(btn);
  });
}

async function selectBrand(brandId) {
  const res = await fetch('/api/brands/select', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ brandId })
  });
  const data = await res.json();
  if (res.ok) {
    STATE = data.state;
    syncEditorInputs();
    renderAll();
    showToast('Brand aktif diganti ke ' + STATE.activeBrand.name);
  }
}

function renderSvgGrid(containerId, list) {
  const wrap = document.getElementById(containerId);
  wrap.innerHTML = '';
  list.forEach((v) => {
    const card = document.createElement('div');
    card.className = 'svg-card';

    const stage = document.createElement('div');
    stage.className = 'svg-stage' + (v.dark ? ' dark' : '');
    stage.innerHTML = STATE.svgs[v.key] || '';

    const foot = document.createElement('div');
    foot.className = 'svg-foot';
    const meta = document.createElement('div');
    meta.innerHTML = '<div style="font-size:13px;font-weight:800">' + esc(v.label) + '</div><div style="font-size:11px;color:#6B7280">' + esc(v.desc) + '</div>';

    const acts = document.createElement('div');
    acts.className = 'btn-row';
    const cpBtn = document.createElement('button');
    cpBtn.className = 'btn btn-sm';
    cpBtn.textContent = 'Copy SVG';
    cpBtn.addEventListener('click', () => copySvg(v.key));
    const dlLink = document.createElement('a');
    dlLink.className = 'btn btn-sm btn-primary';
    dlLink.href = '/api/export/logo/' + v.key + '.svg';
    dlLink.textContent = '.SVG';
    acts.append(cpBtn, dlLink);

    foot.append(meta, acts);
    card.append(stage, foot);
    wrap.appendChild(card);
  });
}

async function copySvg(key) {
  const code = STATE.svgs[key] || '';
  try {
    await navigator.clipboard.writeText(code);
    showToast('Kode vektor SVG (' + key + ') disalin!');
  } catch {
    showToast('Unduh file .SVG lewat tombol di samping');
  }
}

function renderWcagList(containerId) {
  const wrap = document.getElementById(containerId);
  wrap.innerHTML = STATE.audit.pairs.map((p) => {
    const pill = p.wcag.pass
      ? '<span class="pill pill-ok">' + esc(p.wcag.label) + '</span>'
      : '<span class="pill pill-danger">' + esc(p.wcag.label) + '</span>';
    return (
      '<div class="wcag-row">' +
      '<div style="display:flex;align-items:center;gap:10px">' +
      '<span style="padding:4px 9px;border-radius:7px;font-weight:800;font-size:11.5px;color:' + esc(p.fg) + ';background:' + esc(p.bg) + ';border:1px solid #E5E7EB">Aa</span>' +
      '<div><div style="font-size:12.5px;font-weight:700">' + esc(p.name) + '</div><div style="font-size:11px;color:#6B7280;font-family:ui-monospace,Consolas,monospace">' + esc(p.fg) + ' / ' + esc(p.bg) + '</div></div>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:8px">' +
      '<strong style="font-family:ui-monospace,Consolas,monospace;font-size:12.5px">' + esc(p.ratio) + ':1</strong>' +
      pill +
      '</div>' +
      '</div>'
    );
  }).join('');
}

function renderScale() {
  const wrap = document.getElementById('palette-scale-grid');
  wrap.innerHTML = STATE.audit.primaryScale.map((sc) =>
    '<div class="scale-item">' +
    '<div class="scale-swatch" style="background:' + esc(sc.hex) + '"></div>' +
    '<div class="scale-txt"><strong>' + esc(sc.step) + '</strong><br/>' + esc(sc.hex) + '</div>' +
    '</div>'
  ).join('');
}

function renderToc15() {
  const wrap = document.getElementById('bb-toc-grid');
  wrap.innerHTML = TOC_15.map(([n, title]) =>
    '<div class="toc-cell"><span class="toc-num">' + n + '</span><span>' + esc(title) + '</span></div>'
  ).join('');
}

function renderPrompts() {
  const wrap = document.getElementById('prompts-list');
  wrap.innerHTML = '';
  STATE.prompts.forEach((pr, idx) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '10px';
    const head = document.createElement('div');
    head.className = 'card-head';
    head.style.marginBottom = '0';
    head.innerHTML =
      '<div><span class="pill pill-pink">' + esc(pr.badge) + '</span><h3 class="card-title" style="margin-top:8px">' + esc(pr.title) + '</h3><div class="card-sub">' + esc(pr.desc) + '</div></div>';
    const btn = document.createElement('button');
    btn.className = 'btn btn-primary btn-sm';
    btn.textContent = 'Copy Prompt';
    btn.addEventListener('click', () => copyPrompt(idx));
    head.appendChild(btn);
    const pre = document.createElement('pre');
    pre.className = 'code-pre';
    pre.textContent = pr.prompt;
    card.append(head, pre);
    wrap.appendChild(card);
  });
}

async function copyPrompt(idx) {
  const txt = STATE.prompts[idx] ? STATE.prompts[idx].prompt : '';
  try {
    await navigator.clipboard.writeText(txt);
    showToast('Prompt AI Brand Director disalin!');
  } catch {
    showToast('Blok teks & tekan Ctrl+C');
  }
}

async function copyTokensCss() {
  try {
    await navigator.clipboard.writeText(STATE.tokensCss || '');
    showToast('tokens.css disalin!');
  } catch {
    showToast('Gunakan tombol Download tokens.css');
  }
}

function applyPresetPalette(primary, secondary, accent) {
  document.getElementById('ed-primary').value = primary;
  document.getElementById('ed-secondary').value = secondary;
  document.getElementById('ed-accent').value = accent;
  showToast('Palet dipilih — klik Simpan untuk menerapkan!');
}

async function handleSaveBrand(ev) {
  ev.preventDefault();
  const payload = {
    name: document.getElementById('ed-name').value.trim(),
    tagline: document.getElementById('ed-tagline').value.trim(),
    industry: document.getElementById('ed-industry').value.trim(),
    archetype: document.getElementById('ed-archetype').value,
    cornerRadius: Number(document.getElementById('ed-radius').value || 14),
    colors: {
      primary: document.getElementById('ed-primary').value,
      secondary: document.getElementById('ed-secondary').value,
      accent: document.getElementById('ed-accent').value
    }
  };
  const res = await fetch('/api/brands/update', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (res.ok) {
    STATE = data.state;
    syncEditorInputs();
    renderAll();
    showToast('Logo SVG, WCAG & Brand Book 15 Halaman diperbarui!');
  } else {
    showToast(data.error || 'Gagal menyimpan');
  }
}

async function handleCreateBrand(ev) {
  ev.preventDefault();
  const payload = {
    name: document.getElementById('nb-name').value.trim(),
    tagline: document.getElementById('nb-tagline').value.trim(),
    industry: document.getElementById('nb-industry').value.trim(),
    city: document.getElementById('nb-city').value.trim(),
    primary: document.getElementById('nb-primary').value
  };
  const res = await fetch('/api/brands/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (res.ok) {
    STATE = data.state;
    ev.target.reset();
    syncEditorInputs();
    renderAll();
    showToast('Brand baru "' + data.brand.name + '" + Brand Book 15 Hal dibuat!');
  } else {
    showToast(data.error || 'Gagal membuat brand');
  }
}

window.switchView = switchView;
window.applyPresetPalette = applyPresetPalette;
window.handleSaveBrand = handleSaveBrand;
window.handleCreateBrand = handleCreateBrand;
window.copyTokensCss = copyTokensCss;

fetchState();
