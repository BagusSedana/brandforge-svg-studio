---
name: brandforge-svg-director
description: Bangun identitas visual profesional berbasis vektor SVG murni (tanpa PNG buram AI), audit kontras warna WCAG 2.1, Design Tokens CSS/JSON, dan Brand Book PDF 15 halaman siap serah terima klien.
---

# BrandForge SVG Director Skill

Gunakan skill ini saat merancang logo, sistem warna, atau panduan brand untuk UMKM, startup, maupun proyek klien.

## Aturan Wajib Anti-Slop
1. **Pure Vector SVG Only:** Selalu hasilkan kode `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` geometris murni (maksimal 8 shape) — DILARANG menanam gambar bitmap/PNG base64 atau efek blur yang rusak saat cetak.
2. **Audit Kontras Matematis (WCAG 2.1):** Pastikan teks tombol utama (`#FFFFFF` di atas Primary) dan teks bodi memiliki rasio kontras minimal `4.5:1` (WCAG AA).
3. **5 Varian Lengkap Wajib:** Primary Horizontal, Stacked Vertical, Icon Mark Only, Reversed Dark Mode, dan Monochrome Black (untuk stempel/struk thermal/emboss).
4. **Serah Terima 15 Halaman:** Lengkapi paket klien dengan Brand Book 15 halaman (strategi, clear space, logo don'ts, palet 60-30-10, WCAG, tipografi, tone of voice, stationery, dan UI tokens).

## Verifikasi Sebelum Serah Terima
Jalankan `node --check src/server.mjs`, `node --check src/public/app.js`, `node src/cli/smoke-test.mjs`, dan `node src/cli/export-brand-pack.mjs`.
