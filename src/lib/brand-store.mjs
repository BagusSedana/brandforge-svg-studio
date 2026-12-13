import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { auditBrandPalette } from './color-math.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT_DIR = path.resolve(__dirname, '..', '..');
export const DATA_DIR = path.join(ROOT_DIR, 'data');
export const DB_PATH = path.join(DATA_DIR, 'brandforge-db.json');

export function createSeedBrands() {
  return {
    meta: { version: '1.0.0', updatedAt: new Date().toISOString() },
    activeBrandId: 'BRD-001',
    brands: [
      {
        id: 'BRD-001',
        slug: 'aura-estetika-bali',
        name: 'Aura Estetika',
        tagline: 'Klinik Kulit & Wellness Modern',
        industry: 'Klinik Kecantikan & Wellness',
        archetype: 'botanical-arch',
        cornerRadius: 16,
        owner: 'Bagus Sedana (@bgsedana)',
        website: 'auraestetika.id',
        email: 'halo@auraestetika.id',
        city: 'Denpasar, Bali',
        positioning: 'Perawatan kulit klinis berbasis dokter dengan protokol transparan, suasana tenang, dan hasil terukur tanpa hard-selling.',
        vision: 'Menjadi standar klinik kulit lokal yang mengutamakan edukasi medis, kenyamanan visual, dan kepercayaan jangka panjang.',
        values: ['Transparansi Medis', 'Presisi & Higienis', 'Estetika Tenang', 'Ramah Lokal'],
        audience: 'Perempuan & pria urban usia 24–42 tahun di Bali yang mencari perawatan kulit aman berizin dokter.',
        voiceDo: ['Gunakan bahasa hangat, tenang, dan berbasis fakta klinis', 'Sertakan estimasi durasi & harga jelas di setiap layanan', 'Fokus pada hasil jangka panjang yang realistis'],
        voiceDont: ['Hindari klaim instan seperti "putih dalam 3 hari"', 'Hindari tanda seru berlebihan dan kata klise AI', 'Jangan gunakan foto stok generik yang terlalu dipoles'],
        colors: {
          primary: '#BE185D',
          secondary: '#111214',
          accent: '#D97706',
          surface: '#FFFFFF',
          canvas: '#F7F8FA'
        },
        typography: {
          display: 'Outfit, Plus Jakarta Sans, sans-serif',
          body: 'Plus Jakarta Sans, Segoe UI, sans-serif',
          mono: 'JetBrains Mono, Consolas, monospace',
          pairLabel: 'Outfit Bold + Plus Jakarta Sans'
        }
      },
      {
        id: 'BRD-002',
        slug: 'nusa-roastery-bali',
        name: 'Nusa Roastery',
        tagline: 'Specialty Coffee Kintamani',
        industry: 'F&B & Specialty Coffee',
        archetype: 'split-ribbon',
        cornerRadius: 12,
        owner: 'Bagus Sedana (@bgsedana)',
        website: 'nusaroastery.id',
        email: 'roast@nusaroastery.id',
        city: 'Ubud & Denpasar, Bali',
        positioning: 'Roastery kopi single-origin Bali yang menyangrai biji panen petani lokal setiap minggu dengan catatan rasa jujur.',
        vision: 'Mengangkat kopi petani Kintamani ke meja kafe modern lewat kemasan presisi dan transparansi asal panen.',
        values: ['Panen Segar Mingguan', 'Direct Trade Petani', 'Kemasan Bersih', 'Rasa Konsisten'],
        audience: 'Pemilik kedai kopi independen & penikmat seduh manual usia 22–40 tahun.',
        voiceDo: ['Tulis asal kebun, ketinggian (mdpl), dan tanggal sangrai jelas', 'Gunakan deskripsi rasa sederhana (gula aren, jeruk, cokelat)', 'Bicara seperti sesama penyeduh yang ramah'],
        voiceDont: ['Jangan pakai jargon kopi yang mengintimidasi pemula', 'Hindari teks deskripsi panjang tanpa angka nyata', 'Jangan memakai warna neon yang merusak nuansa artisan'],
        colors: {
          primary: '#B45309',
          secondary: '#18181B',
          accent: '#0D9488',
          surface: '#FFFFFF',
          canvas: '#F8F7F4'
        },
        typography: {
          display: 'Plus Jakarta Sans, Segoe UI, sans-serif',
          body: 'Inter, Segoe UI, sans-serif',
          mono: 'JetBrains Mono, Consolas, monospace',
          pairLabel: 'Plus Jakarta Sans + JetBrains Mono'
        }
      },
      {
        id: 'BRD-003',
        slug: 'karya-labs-studio',
        name: 'Karya Labs',
        tagline: 'AI Product & Digital Agency',
        industry: 'Teknologi, Software & Agency',
        archetype: 'orbit-ring',
        cornerRadius: 14,
        owner: 'Bagus Sedana (@bgsedana)',
        website: 'karyalabs.id',
        email: 'hello@karyalabs.id',
        city: 'Jakarta & Bali',
        positioning: 'Studio produk digital yang membantu UMKM & startup meluncurkan aplikasi web cepat dengan sistem desain rapi.',
        vision: 'Menghadirkan kualitas desain dan engineering kelas agensi internasional untuk bisnis bertumbuh di Indonesia.',
        values: ['Shipping Cepat', 'Zero AI-Slop', 'Dokumentasi Rapi', 'Dampak Terukur'],
        audience: 'Founder startup tahap awal, manajer produk, dan pemilik bisnis skala menengah.',
        voiceDo: ['Tunjukkan metrik nyata (kecepatan muat, konversi, hemat jam kerja)', 'Tulis kalimat pendek, aktif, dan langsung ke inti', 'Gunakan studi kasus asli dengan before/after jelas'],
        voiceDont: ['Hindari buzzword kosong seperti "revolusioner" atau "di era digital"', 'Jangan gunakan gradien ungu klise AI generik', 'Hindari layout ramai tanpa hierarki spasi'],
        colors: {
          primary: '#4F46E5',
          secondary: '#0F172A',
          accent: '#10B981',
          surface: '#FFFFFF',
          canvas: '#F7F8FA'
        },
        typography: {
          display: 'Outfit, Segoe UI, sans-serif',
          body: 'Plus Jakarta Sans, Segoe UI, sans-serif',
          mono: 'JetBrains Mono, Consolas, monospace',
          pairLabel: 'Outfit + Plus Jakarta Sans'
        }
      }
    ]
  };
}

export function ensureBrandDb() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedBrands();
    writeBrandDb(seed);
    return seed;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    const seed = createSeedBrands();
    writeBrandDb(seed);
    return seed;
  }
}

export function writeBrandDb(db) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  db.meta = { version: '1.0.0', updatedAt: new Date().toISOString() };
  const tmp = `${DB_PATH}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmp, DB_PATH);
}

export function buildTokensCss(brand) {
  const audit = auditBrandPalette(brand.colors);
  const scaleLines = audit.primaryScale
    .map((s) => `  --brand-primary-${s.step}: ${s.hex};`)
    .join('\n');

  return `/* ============================================================
   BrandForge ID — Design Tokens (${brand.name})
   Generated locally · WCAG Palette Score: ${audit.score}%
   ============================================================ */
:root {
  /* Brand Core Palette */
  --brand-primary: ${audit.normalized.primary};
  --brand-secondary: ${audit.normalized.secondary};
  --brand-accent: ${audit.normalized.accent};
  --brand-surface: ${audit.normalized.surface};
  --brand-canvas: ${audit.normalized.canvas};

  /* Primary 10-Step Scale */
${scaleLines}

  /* Typography */
  --font-display: ${brand.typography.display};
  --font-body: ${brand.typography.body};
  --font-mono: ${brand.typography.mono};

  /* Geometry */
  --radius-mark: ${brand.cornerRadius}px;
  --radius-card: 16px;
  --radius-pill: 999px;
}
`;
}

export function buildTokensJson(brand) {
  const audit = auditBrandPalette(brand.colors);
  return JSON.stringify(
    {
      brand: {
        name: brand.name,
        slug: brand.slug,
        tagline: brand.tagline,
        industry: brand.industry,
        archetype: brand.archetype
      },
      colors: audit.normalized,
      primaryScale: Object.fromEntries(audit.primaryScale.map((s) => [s.step, s.hex])),
      wcagAudit: {
        score: audit.score,
        pairs: audit.pairs.map((p) => ({
          name: p.name,
          fg: p.fg,
          bg: p.bg,
          ratio: p.ratio,
          level: p.wcag.level
        }))
      },
      typography: brand.typography,
      geometry: {
        markRadiusPx: brand.cornerRadius,
        cardRadiusPx: 16
      }
    },
    null,
    2
  );
}
