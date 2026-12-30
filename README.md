# CegahDini — Web App Prototype

> **“Kenali Risiko Hari Ini, Cegah Penyakit Esok Hari”**  
> Aplikasi web kesehatan preventif (*mobile-first responsive*) untuk deteksi dini risiko hipertensi & diabetes, pencatatan vital berkala, pemesanan cek kesehatan terjangkau di apotek lokal mitra, serta **Mode Pantau Keluarga & Kader Posbindu** bagi orang tua/lansia tanpa smartphone.

---

## Fitur Utama

1. **Skrining Risiko PTM 2 Menit** (`/layanan/skrining`) — 7 indikator PTM + IMT otomatis → Skor Risiko 0–100 (Hijau/Kuning/Merah) + 25 Poin Sehat.
2. **Catat Vital & Grafik Tren** (`/layanan/catat-vital`) — Tensi, Gula Darah Sewaktu, Kolesterol, Asam Urat, Berat Badan, grafik tren otomatis, cetak **Ringkasan PDF** kontrol dokter, dan tombol **Kirim WA**.
3. **Booking Cek Mitra Lokal** (`/layanan/booking`) — 4 mitra lokal Kajen–Margoyoso (Rp0 Posbindu Desa hingga Rp55.000 Home-Check Lansia), slot jam dinamis, E-Tiket QR, diskon Poin Sehat, dan opsi **Subsidi Kas Posbindu** untuk Kader.
4. **Tantangan Harian G4G1L5 & Poin Sehat** (`/layanan/tantangan`) — 5 misi kebiasaan sehat berbasis Permenkes No. 30/2013 + rekomendasi menu lokal terjangkau.
5. **Mode Pantau Keluarga / Pantau Warga Non-HP** (`/layanan/keluarga` & `/kader/layanan/warga`) — Kelola banyak profil lansia tanpa smartphone dalam 1 akun, lengkap dengan simulasi upgrade **CegahDini Plus** (untuk Keluarga) dan status **Gratis Selamanya** (untuk Kader Posbindu).

---

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Aplikasi berjalan di `http://localhost:5173` dan otomatis mengarah ke `/login`.

## Build Produksi

```bash
npm run build
npm run preview
```

---

## Akun Pengujian Multi-Role

Akses halaman **Pengguna Keluarga** (`/dashboard`, `/layanan/*`, `/riwayat/*`) dan **Kader Posbindu Desa** (`/kader/dashboard`, `/kader/layanan/*`, `/kader/riwayat/*`) dipisahkan secara ketat melalui autentikasi dan *Role Guard* URL.

| Peran (Role) | Email / No. WA | Kata Sandi | Rute Awal |
|---|---|---|---|
| **Pengguna Keluarga** | `ahmad.pratama@cegahdini.id` / `085729104412` | `cegahdini123` | `/dashboard` |
| **Kader Posbindu Desa** | `kader.kajen@cegahdini.id` / `081390218831` | `kader123` | `/kader/dashboard` |

Panduan lengkap pengujian routing dan simulasi checkout **CegahDini Plus** tersedia di `../docs/03_Panduan_Akun_Multi_Role_dan_Routing.md`.

---

## Tech Stack & Deploy

- **Stack:** React 19, Vite 6, Tailwind CSS v4, Lucide React, Custom SVG Charts, SPA History API Routing, `localStorage` persistence.
- **Deploy:** Siap deploy ke **Vercel** (`vercel.json`) maupun **Netlify** (`public/_redirects`) tanpa konfigurasi tambahan.
