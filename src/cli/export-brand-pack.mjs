import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT_DIR,
  ensureBrandDb,
  buildTokensCss,
  buildTokensJson
} from '../lib/brand-store.mjs';
import { renderLogoSvg } from '../lib/svg-engine.mjs';
import { renderBrandBook15Pages } from '../lib/brandbook.mjs';
import { auditBrandPalette } from '../lib/color-math.mjs';

const db = ensureBrandDb();
const brand = db.brands.find((b) => b.id === db.activeBrandId) || db.brands[0];
const audit = auditBrandPalette(brand.colors);
const outDir = path.join(ROOT_DIR, 'exports', brand.slug);
fs.mkdirSync(outDir, { recursive: true });

const variants = ['primary', 'stacked', 'icon', 'reversed', 'mono'];
for (const v of variants) {
  fs.writeFileSync(path.join(outDir, `logo-${v}.svg`), renderLogoSvg(brand, v), 'utf8');
}
fs.writeFileSync(path.join(outDir, 'tokens.css'), buildTokensCss(brand), 'utf8');
fs.writeFileSync(path.join(outDir, 'brand-tokens.json'), buildTokensJson(brand), 'utf8');
fs.writeFileSync(path.join(outDir, 'brandbook-15pages.html'), renderBrandBook15Pages(brand), 'utf8');

console.log('====================================================');
console.log(` BRANDFORGE ID — CLIENT HANDOFF PACK (${brand.name})`);
console.log('====================================================');
console.log(` Brand Slug        : ${brand.slug}`);
console.log(` Archetype         : ${brand.archetype}`);
console.log(` WCAG Audit Score  : ${audit.score}% (${audit.passCount}/${audit.totalPairs} PASS)`);
console.log(` Export Folder     : ${outDir}`);
console.log(' Files Generated   : 5x .svg, tokens.css, brand-tokens.json, brandbook-15pages.html');
console.log('====================================================');
