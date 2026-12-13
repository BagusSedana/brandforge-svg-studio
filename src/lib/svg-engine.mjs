import { normalizeHex } from './color-math.mjs';

export function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const ARCHETYPES = [
  { id: 'split-ribbon', name: 'Split Ribbon', hint: 'Modern Agency / SaaS' },
  { id: 'botanical-arch', name: 'Botanical Arch', hint: 'F&B / Wellness / Spa' },
  { id: 'orbit-ring', name: 'Orbit Aperture', hint: 'AI / Tech / Fintech' },
  { id: 'hex-prism', name: 'Hex Prism', hint: 'Properti / Industri / Software' },
  { id: 'kinetic-spark', name: 'Kinetic Spark', hint: 'Kreatif / Media / Studio' },
  { id: 'monogram-shield', name: 'Monogram Crest', hint: 'Edukasi / Klinik / Premium' }
];

function getInitials(brandName) {
  const parts = String(brandName || 'BF').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function renderIconMarkInner(brand, paletteMode = 'primary') {
  const p = normalizeHex(brand.colors?.primary, '#DB2777');
  const s = normalizeHex(brand.colors?.secondary, '#111214');
  const a = normalizeHex(brand.colors?.accent, '#F59E0B');

  const fg1 = paletteMode === 'reversed' ? '#FFFFFF' : paletteMode === 'mono' ? '#111214' : p;
  const fg2 = paletteMode === 'reversed' ? 'rgba(255,255,255,0.28)' : paletteMode === 'mono' ? '#52525B' : s;
  const fg3 = paletteMode === 'reversed' ? p : paletteMode === 'mono' ? '#A1A1AA' : a;
  const rx = Number(brand.cornerRadius ?? 14);
  const init = escapeXml(getInitials(brand.name));

  switch (brand.archetype) {
    case 'botanical-arch':
      return `
        <rect x="4" y="4" width="56" height="56" rx="${rx}" fill="${fg2}" />
        <path d="M18 46V30C18 22.268 24.268 16 32 16C39.732 16 46 22.268 46 30V46H38.5V30.5C38.5 26.6 35.6 23.5 32 23.5C28.4 23.5 25.5 26.6 25.5 30.5V46H18Z" fill="${fg1}" />
        <circle cx="32" cy="34" r="5" fill="${fg3}" />`;
    case 'orbit-ring':
      return `
        <rect x="4" y="4" width="56" height="56" rx="${rx}" fill="${fg2}" />
        <circle cx="32" cy="32" r="17" fill="none" stroke="${fg1}" stroke-width="5.5" />
        <circle cx="32" cy="32" r="6.5" fill="#FFFFFF" />
        <circle cx="44" cy="20" r="4.5" fill="${fg3}" />`;
    case 'hex-prism':
      return `
        <polygon points="32,5 55,18.5 55,45.5 32,59 9,45.5 9,18.5" fill="${fg2}" />
        <polygon points="32,12 48,21.5 32,31 16,21.5" fill="${fg1}" />
        <polygon points="32,33.5 48,24 48,43 32,52.5" fill="${fg3}" opacity="0.92" />
        <polygon points="32,33.5 16,24 16,43 32,52.5" fill="#FFFFFF" opacity="0.22" />`;
    case 'kinetic-spark':
      return `
        <rect x="4" y="4" width="56" height="56" rx="${rx}" fill="${fg2}" />
        <path d="M32 11C33.4 23.2 40.8 30.6 53 32C40.8 33.4 33.4 40.8 32 53C30.6 40.8 23.2 33.4 11 32C23.2 30.6 30.6 23.2 32 11Z" fill="${fg1}" />
        <circle cx="46" cy="18" r="4" fill="${fg3}" />`;
    case 'monogram-shield':
      return `
        <path d="M32 5L54 13V31C54 44.5 44.6 54.4 32 59C19.4 54.4 10 44.5 10 31V13L32 5Z" fill="${fg2}" />
        <path d="M32 10.5L48.5 16.5V30.5C48.5 41 41.4 48.8 32 52.8C22.6 48.8 15.5 41 15.5 30.5V16.5L32 10.5Z" fill="none" stroke="${fg1}" stroke-width="2.5" />
        <text x="32" y="39" text-anchor="middle" fill="#FFFFFF" font-family="system-ui,Segoe UI,sans-serif" font-weight="900" font-size="20" letter-spacing="-0.8">${init}</text>`;
    case 'split-ribbon':
    default:
      return `
        <rect x="4" y="4" width="56" height="56" rx="${rx}" fill="${fg2}" />
        <path d="M16 44V20C16 17.8 17.8 16 20 16H34C40.6 16 46 21.4 46 28C46 34.6 40.6 40 34 40H26V44H16Z" fill="${fg1}" />
        <path d="M26 24H33.5C35.7 24 37.5 25.8 37.5 28C37.5 30.2 35.7 32 33.5 32H26V24Z" fill="${fg2}" />
        <circle cx="44" cy="44" r="5" fill="${fg3}" />`;
  }
}

export function renderLogoSvg(brand, variant = 'primary') {
  const name = escapeXml(brand.name || 'BrandForge');
  const tagline = escapeXml(brand.tagline || 'Modern Brand System');
  const p = normalizeHex(brand.colors?.primary, '#DB2777');
  const s = normalizeHex(brand.colors?.secondary, '#111214');
  const fontStack = escapeXml(brand.typography?.display || 'Plus Jakarta Sans, Segoe UI, sans-serif');

  if (variant === 'icon') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" role="img" aria-label="${name} Icon">
  <title>${name} — Icon Mark</title>
  ${renderIconMarkInner(brand, 'primary')}
</svg>`;
  }

  if (variant === 'mono') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 96" width="360" height="96" role="img" aria-label="${name} Monochrome Logo">
  <title>${name} — Monochrome Lockup</title>
  <g transform="translate(16,16)">${renderIconMarkInner(brand, 'mono')}</g>
  <text x="96" y="49" fill="#111214" font-family="${fontStack}" font-size="28" font-weight="800" letter-spacing="-0.6">${name}</text>
  <text x="97" y="70" fill="#52525B" font-family="${fontStack}" font-size="11.5" font-weight="600" letter-spacing="1.2">${tagline.toUpperCase()}</text>
</svg>`;
  }

  if (variant === 'stacked') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 176" width="280" height="176" role="img" aria-label="${name} Stacked Logo">
  <title>${name} — Stacked Lockup</title>
  <g transform="translate(108,18)">${renderIconMarkInner(brand, 'primary')}</g>
  <text x="140" y="116" text-anchor="middle" fill="${s}" font-family="${fontStack}" font-size="26" font-weight="800" letter-spacing="-0.5">${name}</text>
  <text x="140" y="138" text-anchor="middle" fill="${p}" font-family="${fontStack}" font-size="11" font-weight="700" letter-spacing="1.4">${tagline.toUpperCase()}</text>
</svg>`;
  }

  if (variant === 'reversed') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 96" width="360" height="96" role="img" aria-label="${name} Reversed Dark Logo">
  <title>${name} — Reversed Dark Mode Lockup</title>
  <rect width="360" height="96" rx="16" fill="${s}" />
  <g transform="translate(16,16)">${renderIconMarkInner(brand, 'reversed')}</g>
  <text x="96" y="49" fill="#FFFFFF" font-family="${fontStack}" font-size="28" font-weight="800" letter-spacing="-0.6">${name}</text>
  <text x="97" y="70" fill="#D1D5DB" font-family="${fontStack}" font-size="11.5" font-weight="600" letter-spacing="1.2">${tagline.toUpperCase()}</text>
</svg>`;
  }

  // Default: Primary horizontal lockup
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 96" width="360" height="96" role="img" aria-label="${name} Primary Logo">
  <title>${name} — Primary Horizontal Lockup</title>
  <g transform="translate(16,16)">${renderIconMarkInner(brand, 'primary')}</g>
  <text x="96" y="49" fill="${s}" font-family="${fontStack}" font-size="28" font-weight="800" letter-spacing="-0.6">${name}</text>
  <text x="97" y="70" fill="${p}" font-family="${fontStack}" font-size="11.5" font-weight="700" letter-spacing="1.2">${tagline.toUpperCase()}</text>
</svg>`;
}
