# BrandForge ID — AI Brand Studio, Logo Vektor SVG & Brand Book 15 Halaman

![BrandForge ID Cover](assets/00-cover-brandforge-svg.jpg)

**BrandForge ID** adalah studio identitas brand lokal (**Zero-Dependency, Zero API Key**) untuk membuat **Logo Vektor SVG murni (5 varian)**, **Audit Kontras Warna WCAG 2.1**, **Design Tokens (`tokens.css` & `brand-tokens.json`)**, dan **Brand Book PDF 15 Halaman (A4 Landscape)** siap serah terima klien.

Repositori ini merupakan pendamping resmi kelas **AI Brand Studio: Logo Vektor SVG, Palet WCAG & Brand Book 15 Halaman** di [Classai.id (`@bgsedana`)](https://classai.id).

---

## Bukti Studio & Brand Book 15 Halaman Berjalan Live

![BrandForge ID Light SaaS Studio](assets/proof-01-brandforge-studio.jpg)

![BrandForge ID 15-Page Brand Book Cover](assets/proof-02-brandbook-cover.jpg)

---

## Fitur Utama

1. **Generator Logo Vektor SVG Murni (5 Varian):** Menghasilkan kode XML `<svg>` geometris presisi (bukan PNG buram AI!) untuk **Primary Horizontal**, **Reversed Dark Mode**, **Stacked Vertical**, **Icon Mark Only**, dan **Monochrome Black** di 6 archetype geometris.
2. **Audit Kontras Warna Matematis WCAG 2.1:** Menghitung rasio kontras asli (`AA` ≥ 4.5:1, `AAA` ≥ 7.0:1) secara real-time plus skala warna 10 tingkat (`50` – `900`).
3. **Brand Book 15 Halaman Siap Cetak PDF (`/api/brandbook/:id`):** Cover, Daftar Isi, Strategi Brand, Logo Utama, 4 Varian Lockup, Clear Space, 6 Logo Don'ts, Palet 60-30-10, Skala & WCAG, Tipografi, Tone of Voice, Sosmed, Kartu Nama 90×55mm, Web UI Tokens, dan Checklist Serah Terima.
4. **Export Design Tokens (`tokens.css` & `brand-tokens.json`):** Langsung siap dipakai developer web/aplikasi atau diubah ke `DESIGN.md`.
5. **1-Command Client Handoff Pack CLI (`export-brand-pack.mjs`)** & **5 AI Brand Director Mega-Prompt + Agent Skill (`SKILL.md`)**.

---

## Cara Menjalankan (30 Detik · 0 Dependency)

Prasyarat: **Node.js 18+** (tanpa `npm install`).

```bash
git clone https://github.com/BagusSedana/brandforge-svg-studio.git
cd brandforge-svg-studio
node src/server.mjs
```

Buka browser di **`http://127.0.0.1:4850`**

### Perintah CLI Tambahan

```bash
# Verifikasi otomatis WCAG math, 5 varian SVG murni, dan 15 halaman Brand Book
node src/cli/smoke-test.mjs

# Export folder serah terima klien lengkap (5x .svg, tokens.css, json, brandbook-15pages.html)
node src/cli/export-brand-pack.mjs
```

> **Tips Windows PowerShell:** Jika `npm` diblokir ExecutionPolicy, jalankan langsung dengan `node src/server.mjs` atau `npm.cmd start`.

---

Dibuat oleh **Bagus Sedana (`@bgsedana`)** · Lisensi **MIT** · [Classai.id](https://classai.id)
