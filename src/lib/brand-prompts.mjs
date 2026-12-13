import { auditBrandPalette } from './color-math.mjs';

export function buildBrandPrompts(brand) {
  const audit = auditBrandPalette(brand.colors);
  return [
    {
      id: 'svg-master',
      badge: 'Prompt #1 · Pure Vector SVG Logo',
      title: 'Generate Variasi Logo Vektor SVG Murni (Bukan PNG Buram AI)',
      desc: 'Memaksa Claude/Gemini menulis kode SVG geometris presisi di grid viewBox 64x64 yang bisa langsung diedit di Figma/Illustrator.',
      prompt: `Bertindaklah sebagai Senior Brand Identity Designer.
Buatkan 3 konsep logo VEKTOR SVG MURNI untuk brand "${brand.name}" (${brand.industry} — tagline: "${brand.tagline}").

ATURAN TEKNIS WAJIB:
1. Tulis kode \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">\` bersih (MAKSIMAL 8 shape geometris: path/circle/rect/polygon).
2. DILARANG pakai filter blur, drop-shadow, base64 image, atau font eksternal yang patah saat dibuka di Illustrator/Figma.
3. Palet terkunci: Primary ${audit.normalized.primary}, Secondary ${audit.normalized.secondary}, Accent ${audit.normalized.accent}.
4. Pastikan logo tetap terbaca jelas di ukuran favicon 16×16px maupun cetak baliho 3 meter (siluet kuat dalam 1 warna hitam).
5. Jelaskan dalam 2 kalimat filosofi bentuk geometris setiap konsep.`
    },
    {
      id: 'brand-positioning',
      badge: 'Prompt #2 · Positioning & Voice Anti-Slop',
      title: 'Rumuskan Positioning 1 Kalimat, Tagline & Panduan Tone of Voice',
      desc: 'Menghilangkan copy klise AI ("solusi inovatif di era digital") dan menghasilkan suara brand yang tajam dan khas.',
      prompt: `Susun dokumen Brand Strategy & Tone of Voice untuk "${brand.name}" di industri ${brand.industry} (lokasi: ${brand.city}).
Target audiens: ${brand.audience}
Positioning saat ini: ${brand.positioning}

OUTPUT YANG DIMINTA (Bahasa Indonesia natural):
1. 3 opsi tagline tajam (maksimal 5 kata, tanpa kata klise AI).
2. 1 kalimat Elevator Pitch untuk bio Instagram & headline hero website.
3. Tabel "Kata yang Kita Pakai vs Kata yang Kita Larang" (minimal 6 pasang).
4. 3 contoh headline iklan + 1 template balas chat WhatsApp calon pelanggan sesuai suara brand "${brand.name}".`
    },
    {
      id: 'mockup-anchor',
      badge: 'Prompt #3 · Konsistensi Mockup 6 Aset',
      title: 'Style Anchor Prompt untuk Mockup Kemasan, Kartu Nama & Signage Konsisten',
      desc: 'Menjaga pencahayaan, material kertas, dan nuansa warna seragam di 6 aset presentasi klien.',
      prompt: `Gunakan STYLE ANCHOR terkunci berikut untuk seluruh 6 visual mockup brand "${brand.name}":
- Palet resmi: Primary ${audit.normalized.primary}, Dark Ink ${audit.normalized.secondary}, Accent ${audit.normalized.accent}, Canvas ${audit.normalized.canvas}.
- Pencahayaan: Cahaya jendela pagi lembut 45 derajat dari kiri, bayangan natural halus, kamera 50mm f/2.8, latar meja batu kapur/linen bersih, nol watermark, nol teks acak.

Buatkan 6 prompt terpisah (masing-masing 1 paragraf) dengan anchor identik untuk:
1. Kartu nama kertas katun tebal 600gsm + emboss logo "${brand.name}"
2. Kemasan / shopping bag minimalis di atas meja kayu terang
3. Signage / papan nama fasad toko siang hari
4. Tampilan layar laptop membuka landing page Light SaaS "${brand.name}"
5. Mockup profil Instagram & 3 cover carousel seragam
6. Uniform / tote bag staf dengan bordir icon mark saja.`
    },
    {
      id: 'rebrand-proposal',
      badge: 'Prompt #4 · Proposal Rebranding Klien',
      title: 'Ubah Brand Book 15 Halaman Ini Menjadi Penawaran Jasa Rp5jt–Rp15jt',
      desc: 'Struktur presentasi serah terima & penawaran paket Brand Identity ke UMKM dan perusahaan berkembang.',
      prompt: `Saya baru saja menyusun sistem identitas & Brand Book 15 halaman untuk "${brand.name}" (Skor kontras WCAG: ${audit.score}%, 4 varian logo vektor SVG + CSS/JSON Design Tokens).
Buatkan:
1. Struktur 3 paket jasa Brand Identity untuk klien UMKM/startup di Indonesia:
   - Paket Starter (Rp2,5jt): Logo SVG 4 varian + palet WCAG + kartu nama
   - Paket Growth (Rp6jt): Semua Starter + Brand Book 15 halaman PDF + 6 template IG
   - Paket Scale (Rp12jt): Semua Growth + Design Tokens web (` + '`tokens.css`' + `) + Landing Page 1 halaman
2. Skrip pesan WhatsApp follow-up yang sopan dan profesional saat mengirim preview PDF Brand Book 15 halaman.
3. Checklist 8 poin serah terima folder ZIP klien agar tidak ada revisi berulang.`
    },
    {
      id: 'design-md',
      badge: 'Prompt #5 · Brand Book ke DESIGN.md Web',
      title: 'Konversi Design Tokens Brand Ini Menjadi DESIGN.md untuk Website & Aplikasi',
      desc: 'Menjamin website, landing page, dan dashboard AI kamu 100% konsisten dengan Brand Book resmi.',
      prompt: `Ubah identitas brand "${brand.name}" ini menjadi file \`DESIGN.md\` siap pakai untuk Claude Code / Gemini CLI / Cursor / Antigravity:
- Warna: Primary ${audit.normalized.primary}, Secondary ${audit.normalized.secondary}, Accent ${audit.normalized.accent}, Surface ${audit.normalized.surface}, Canvas ${audit.normalized.canvas}.
- Tipografi: Display (${brand.typography.display}), Body (${brand.typography.body}), Mono (${brand.typography.mono}).
- Radius icon/mark: ${brand.cornerRadius}px.

Sertakan aturan ketat di \`DESIGN.md\`:
1. Aturan proporsi warna 60% putih/canvas — 30% primary/dark — 10% accent.
2. Komponen tombol primer, sekunder, badge, kartu KPI, dan input form lengkap dengan nilai kontras minimal 4.5:1 (WCAG AA).
3. Daftar Anti-Slop (hal yang dilarang keras saat AI men-generate halaman web untuk "${brand.name}").`
    }
  ];
}
