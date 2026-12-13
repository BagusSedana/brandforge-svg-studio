import assert from 'node:assert/strict';
import { ensureBrandDb, buildTokensCss, buildTokensJson } from '../lib/brand-store.mjs';
import { auditBrandPalette, contrastRatio } from '../lib/color-math.mjs';
import { renderLogoSvg } from '../lib/svg-engine.mjs';
import { renderBrandBook15Pages } from '../lib/brandbook.mjs';
import { buildBrandPrompts } from '../lib/brand-prompts.mjs';

const db = ensureBrandDb();
const brand = db.brands[0];

// 1. Check WCAG color math
assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
const audit = auditBrandPalette(brand.colors);
assert.equal(audit.primaryScale.length, 10, 'Primary scale must have 10 steps');
assert.ok(audit.score >= 80, 'Default brand palette should score >= 80%');

// 2. Check all 5 SVG variants are pure XML SVG (no embedded raster data URI)
for (const v of ['primary', 'stacked', 'icon', 'reversed', 'mono']) {
  const svg = renderLogoSvg(brand, v);
  assert.ok(svg.startsWith('<svg ') && svg.includes('</svg>'), `Variant ${v} must be valid SVG`);
  assert.ok(!svg.includes('data:image/'), `Variant ${v} must be pure vector, no raster image`);
}

// 3. Check 15-Page Brand Book has exactly 15 <section class="page"> blocks
const html = renderBrandBook15Pages(brand);
const pageMatches = html.match(/<section class="page/g) || [];
assert.equal(pageMatches.length, 15, 'Brand book must contain exactly 15 pages');

// 4. Check CSS/JSON tokens & 5 prompts
const css = buildTokensCss(brand);
const json = JSON.parse(buildTokensJson(brand));
assert.ok(css.includes('--brand-primary-500'), 'CSS must include 10-step scale');
assert.equal(json.brand.name, brand.name);
assert.equal(buildBrandPrompts(brand).length, 5, 'Must generate 5 brand director prompts');

console.log('[PASS] BrandForge ID smoke test passed (WCAG math, 5 pure SVG variants, 15-page Brand Book, tokens & prompts).');
