export function normalizeHex(hex, fallback = '#111214') {
  const s = String(hex || '').trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(s)) return '#' + s.toUpperCase();
  if (/^[0-9a-fA-F]{3}$/.test(s)) {
    return '#' + s.split('').map((c) => c + c).join('').toUpperCase();
  }
  return fallback;
}

export function hexToRgb(hex) {
  const clean = normalizeHex(hex).slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16)
  };
}

export function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function rgbToHsl({ r, g, b }) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

export function wcagBadge(ratio) {
  if (ratio >= 7) return { level: 'AAA', pass: true, label: 'AAA Sangat Jelas' };
  if (ratio >= 4.5) return { level: 'AA', pass: true, label: 'AA Lolos Teks' };
  if (ratio >= 3) return { level: 'AA-L', pass: true, label: 'AA Teks Besar' };
  return { level: 'FAIL', pass: false, label: 'Kurang Kontras' };
}

export function mixHex(hexA, hexB, weightB) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return rgbToHex(
    a.r + (b.r - a.r) * w,
    a.g + (b.g - a.g) * w,
    a.b + (b.b - a.b) * w
  );
}

export function generateColorScale(hex) {
  const base = normalizeHex(hex);
  return [
    { step: '50', hex: mixHex(base, '#FFFFFF', 0.92) },
    { step: '100', hex: mixHex(base, '#FFFFFF', 0.82) },
    { step: '200', hex: mixHex(base, '#FFFFFF', 0.64) },
    { step: '300', hex: mixHex(base, '#FFFFFF', 0.44) },
    { step: '400', hex: mixHex(base, '#FFFFFF', 0.22) },
    { step: '500', hex: base },
    { step: '600', hex: mixHex(base, '#000000', 0.16) },
    { step: '700', hex: mixHex(base, '#000000', 0.34) },
    { step: '800', hex: mixHex(base, '#000000', 0.52) },
    { step: '900', hex: mixHex(base, '#000000', 0.70) }
  ];
}

export function auditBrandPalette(colors) {
  const primary = normalizeHex(colors.primary, '#DB2777');
  const secondary = normalizeHex(colors.secondary, '#111214');
  const accent = normalizeHex(colors.accent, '#F59E0B');
  const surface = normalizeHex(colors.surface, '#FFFFFF');
  const canvas = normalizeHex(colors.canvas, '#F7F8FA');

  const pairs = [
    { name: 'Primary di atas Putih', fg: primary, bg: '#FFFFFF' },
    { name: 'Putih di atas Primary (Tombol CTA)', fg: '#FFFFFF', bg: primary },
    { name: 'Secondary/Ink di atas Canvas', fg: secondary, bg: canvas },
    { name: 'Putih di atas Secondary (Dark Mode)', fg: '#FFFFFF', bg: secondary },
    { name: 'Accent di atas Secondary (Dark Badge)', fg: accent, bg: secondary }
  ].map((p) => {
    const ratio = contrastRatio(p.fg, p.bg);
    return { ...p, ratio, wcag: wcagBadge(ratio) };
  });

  const passCount = pairs.filter((p) => p.wcag.pass).length;
  const score = Math.round((passCount / pairs.length) * 100);

  return {
    normalized: { primary, secondary, accent, surface, canvas },
    specs: [
      { role: 'Primary Brand', usage: 'CTA Utama, Aksen Logo, Highlight (30%)', hex: primary },
      { role: 'Secondary Ink', usage: 'Tipografi Utama, Dark Card, Header (10-20%)', hex: secondary },
      { role: 'Accent Spark', usage: 'Badge Promo, Indikator Status, Detail (10%)', hex: accent },
      { role: 'Surface Pure', usage: 'Kartu Konten, Area Cetak Bersih (60%)', hex: surface },
      { role: 'Canvas Neutral', usage: 'Latar Halaman & Pemisah Halus', hex: canvas }
    ].map((item) => {
      const rgb = hexToRgb(item.hex);
      const hsl = rgbToHsl(rgb);
      return {
        ...item,
        rgbText: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
        hslText: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`
      };
    }),
    primaryScale: generateColorScale(primary),
    pairs,
    passCount,
    totalPairs: pairs.length,
    score
  };
}
