# CegahDini — Platform Kesehatan Preventif Berbasis Komunitas

> **“Kenali Risiko Hari Ini, Cegah Penyakit Esok Hari”**  
> Prototype Web App (*mobile-first responsive*) untuk deteksi dini risiko Penyakit Tidak Menular (PTM), pencatatan vital berkala, pemesanan cek kesehatan terjangkau di apotek lokal mitra, serta **Mode Pantau Keluarga & Kader Posbindu** bagi orang tua/lansia tanpa smartphone.

| Informasi Proyek | Detail |
|---|---|
| **Nama Mahasiswa** | Ahmad Saiful |
| **NIM** | `2024102004` |
| **Program Studi** | S1 Teknik Informatika — Semester 5 |
| **Fakultas / Institusi** | Fakultas Ilmu Komputer, Universitas Safin Pati (USP) |
| **Mata Kuliah** | Komputer dan Masyarakat (UAS Individu) |
| **Dosen Pengampu** | Tachiyya Nailal Khusna, S.Kom., M.Kom. |
| **Tema & Model** | Tema 2: Kesehatan Preventif · Hybrid Startup Digital + Wirausaha Sosial |
| **Wilayah Pilot** | Desa Kajen & Kecamatan Margoyoso, Kabupaten Pati, Jawa Tengah |

> **Disclaimer Etis & Medis:** CegahDini adalah platform skrining risiko preventif, pencatatan vital berkala, dan fasilitasi pemeriksaan di fasilitas kesehatan mitra lokal — **bukan** alat diagnosis medis pengganti dokter.

---

## Ringkasan Masalah & Validasi Data

- **Data Nasional SKI 2023 Kemenkes RI:** Hipertensi usia ≥18 tahun mencapai **30,8%** berdasarkan pengukuran tetapi baru **8,6%** terdiagnosis dokter (>7 dari 10 belum sadar). Diabetes melitus usia ≥15 tahun mencapai **11,7%** (naik dari 10,9% di 2018), tetapi baru **2,0%–2,2%** terdiagnosis.
- **Survei Primer Google Forms (`N = 25` Responden):** **80%** memiliki anggota keluarga ≥45 tahun/riwayat PTM, namun **64%** belum pernah cek rutin atau >6 bulan lalu, dan **64%** masih menyimpan hasil di kertas rawan hilang/diingat (baru **4%** pakai aplikasi). Sebanyak **88%** menilai web skrining & grafik vital bermanfaat (skor **4,32/5**), **92%** menyatakan **Mode Pantau Keluarga** penting–sangat penting, dan **92%** tertarik mencoba paket cek lokal transparan Rp20.000–Rp45.000.

---

## 5 Fitur Utama & 4 Halaman Wajib

1. **Skrining Risiko PTM 2 Menit** (`/layanan/skrining`) — Kuesioner 7 indikator PTM + kalkulasi IMT otomatis menghasilkan Skor Risiko 0–100 (Hijau/Kuning/Merah) + **+25 Poin Sehat**.
2. **Catat Vital & Grafik Tren** (`/layanan/catat-vital`) — Pencatatan Tensi, Gula Darah Sewaktu, Kolesterol, Asam Urat, dan Berat Badan lengkap dengan interpretasi awam, grafik tren otomatis, **Ringkasan PDF** siap cetak kontrol dokter, dan tombol **Kirim WA** (+15 Poin).
3. **Booking Cek Mitra Lokal** (`/layanan/booking`) — Katalog 4 mitra lokal Kajen–Margoyoso (mulai Rp0 Posbindu Desa dengan slot pagi otomatis `07:30–10:00 WIB`, Rp15.000–Rp45.000 Apotek/Klinik, hingga Rp55.000 Home-Check Lansia), E-Tiket QR, diskon Poin Sehat, dan metode **Subsidi Kas Posbindu** untuk Kader (+20 Poin saat selesai).
4. **Tantangan Harian G4G1L5 & Poin Sehat** (`/layanan/tantangan`) — 5 misi kebiasaan sehat berbasis Permenkes No. 30/2013 (G4G1L5) + panduan menu lokal terjangkau untuk mengumpulkan Poin Sehat pemotong biaya cek.
5. **Mode Pantau Keluarga / Pantau Warga Non-HP** (`/layanan/keluarga` & `/kader/layanan/warga`) — 1 akun/HP mengelola beberapa profil orang tua atau lansia tanpa smartphone (Keluarga: 3 profil gratis, hingga 5 profil via **CegahDini Plus**; Kader Posbindu: tanpa batas & **100% gratis selamanya**).

Seluruh fitur terintegrasi dalam **4 Halaman Wajib** (**Login & Daftar**, **Dashboard**, **Halaman Layanan**, dan **Riwayat Transaksi**) dengan navigasi SPA HTML5 History API sehingga tombol **Back (`<-`)**, **Forward (`->`)**, dan **Refresh (`F5`)** berfungsi mulus tanpa kembali ke beranda.

---

## Menjalankan Aplikasi Secara Lokal

### Prasyarat
- **Node.js** versi 18+ dan **npm**

### Instalasi & Jalankan Mode Development

```bash
git clone https://github.com/AhmadSaifulPro/CegahDini.git
cd CegahDini
npm install
npm run dev
```

Buka browser dan kunjungi `http://localhost:5173` (otomatis diarahkan ke `/login`).

### Build Produksi

```bash
npm run build
npm run preview
```

---

## Akun Pengujian Multi-Role

Sesuai prinsip isolasi peran (*Role-Based Access Control*), akun **Pengguna Keluarga** dan **Kader Posbindu Desa** dipisahkan secara ketat tanpa tombol pindah role di dalam dashboard. Untuk berganti peran, klik **Keluar** lalu login kembali di `/login`.

| Peran (Role) | Nama Akun | Email Login | No. WhatsApp (Alternatif) | Kata Sandi | Rute Dasar | Profil Bawaan |
|---|---|---|---|---|---|---|
| **Pengguna Keluarga** (`family`) | Ahmad Pratama | `ahmad.pratama@cegahdini.id` | `085729104412` | `cegahdini123` | `/dashboard` | Ahmad (23), Ibu Sri (54 · Tanpa HP), Bapak Hadi (58 · Tanpa HP) |
| **Kader Posbindu Desa** (`kader`) | Ibu Siti Aminah | `kader.kajen@cegahdini.id` | `081390218831` | `kader123` | `/kader/dashboard` | Mbah Karmin (66), Ibu Rumini (52), Bapak Slamet (49) |

> Penguji juga dapat mendaftar akun baru di `/daftar` (pilih peran **Pengguna Keluarga** atau **Kader Posbindu**) dan langsung mendapatkan bonus **+50 Poin Sehat**.

---

## Peta URL Routing & Proteksi *Role Guard*

- Pengguna Keluarga yang mengakses `/kader/*` otomatis diarahkan kembali ke `/dashboard`.
- Kader Posbindu yang mengakses `/dashboard` atau `/layanan/*` otomatis diarahkan kembali ke `/kader/dashboard`.
- Pengunjung yang belum login diarahkan ke `/login`.

### Rute Publik
| URL | Halaman |
|---|---|
| `/login` | Masuk Akun (validasi email/WhatsApp & kata sandi) |
| `/daftar` | Pendaftaran Akun Baru (Keluarga / Kader Posbindu) |

### Rute Pengguna Keluarga (`role: family`)
| URL | Halaman / Fitur |
|---|---|
| `/dashboard` | Dashboard Preventif, Switcher Keluarga, Grafik Vital, Ringkasan PDF & Kirim WA |
| `/layanan/skrining` | Fitur 1 — Skrining Risiko PTM 2 Menit + IMT Otomatis |
| `/layanan/catat-vital` | Fitur 2 — Catat Vital Harian & Interpretasi Edukatif |
| `/layanan/booking` | Fitur 3 — Booking Cek Preventif Mitra Lokal (Apotek/Klinik/Posbindu) |
| `/layanan/tantangan` | Fitur 4 — Tantangan Harian G4G1L5 & Poin Sehat |
| `/layanan/keluarga` | Fitur 5 — Mode Pantau Keluarga (Kelola Orang Tua Tanpa HP) |
| `/riwayat/booking` | Riwayat Booking, E-Tiket QR, Invoice Plus & Tindak Lanjut Catat Hasil Cek |
| `/riwayat/skrining` | Arsip Riwayat Skrining Risiko PTM |
| `/riwayat/poin` | Buku Besar (*Ledger*) Mutasi Poin Sehat |

### Rute Kader Posbindu Desa (`role: kader`)
| URL | Halaman / Fitur |
|---|---|
| `/kader/dashboard` | Dashboard Kader Posbindu PTM Desa Kajen (Gratis Selamanya) |
| `/kader/layanan/skrining` | Fitur 1 — Skrining Risiko Warga Binaan |
| `/kader/layanan/catat-vital` | Fitur 2 — Catat Vital Warga (*default* lokasi: Posbindu Balai Desa Kajen) |
| `/kader/layanan/booking` | Fitur 3 — Booking Cek / Home-Check (mendukung *Subsidi Kas Posbindu*) |
| `/kader/layanan/tantangan` | Fitur 4 — Misi Preventif & Panduan Gizi G4G1L5 |
| `/kader/layanan/warga` | Fitur 5 — Daftar & Tambah Warga Binaan Non-Smartphone |
| `/kader/riwayat/booking` | Riwayat Transaksi & Jadwal Kunjungan Warga |
| `/kader/riwayat/skrining` | Arsip Skrining Risiko Warga |
| `/kader/riwayat/poin` | Mutasi Poin Sehat Posbindu |

---

## Panduan Singkat Pengujian & Simulasi `CegahDini Plus`

1. **Uji Pengguna Keluarga & Navigasi SPA:**
   - Login dengan `ahmad.pratama@cegahdini.id` / `cegahdini123` → pindah profil ke **Ibu Sri** (*Tanpa HP*) untuk melihat skor risiko, grafik vital, dan **Ringkasan PDF**.
   - Buka **Booking Apotek** (`/layanan/booking`) → bandingkan paket apotek lokal (mulai Rp15.000 + potongan Poin) dengan **Posbindu PTM Balai Desa Kajen** (Rp0 & jam pagi otomatis `07:30–10:00 WIB`).
   - Buka **Riwayat Transaksi** (`/riwayat/booking`) → klik **Lihat E-Tiket**, tekan tombol **Back (`<-`)** browser untuk memastikan routing SPA berjalan tanpa reload, dan uji siklus tertutup: klik **Tandai Selesai (+20 Poin)** lalu klik **Catat Hasil Cek ke Grafik**.
2. **Uji Simulasi Beli & Pakai `CegahDini Plus`:**
   - Klik kartu **Paket Gratis Selamanya** di sidebar (atau tombol **Upgrade Plus** di `/layanan/keluarga` / modal `Ringkasan PDF`).
   - Pilih paket **Bulanan (Rp19.000)** atau **Tahunan (Rp180.000 · Hemat 21%)** → **Lanjut Pembayaran** → pilih **QRIS / E-Wallet / Virtual Account** → klik **Bayar Sekarang (Simulasi Lunas)**.
   - Verifikasi hasil langsung aktif:
     - **Invoice Digital (`INV-PLUS-xxxx`)** masuk ke `/riwayat/booking` dan saldo bertambah **+30 Poin Sehat**.
     - Kuota profil di `/layanan/keluarga` terbuka dari **3/3 → 3/5** (dapat menambah anggota ke-4 & ke-5).
     - Tombol **Cetak / Simpan PDF** di modal `Ringkasan PDF` terbuka penuh.
     - Toggle **Pengingat WA Otomatis (H-3 & H-1)** di kartu jadwal Dashboard aktif.
3. **Uji Isolasi Mode Kader Posbindu:**
   - Klik **Keluar** → login dengan `kader.kajen@cegahdini.id` / `kader123` → sistem otomatis masuk ke `/kader/dashboard` dengan status **Mitra Sosial Posbindu — Gratis Selamanya** untuk mengelola warga lansia Desa Kajen tanpa smartphone.
4. **Reset Data Pengujian:** Klik **Reset Data** di sidebar/menu akun kapan saja untuk mengembalikan data akun aktif ke kondisi awal yang bersih.

---

## Tech Stack & Deploy

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, Lucide React
- **Visualisasi & Ekspor:** Grafik SVG interaktif kustom & tata letak cetak A4 (`@media print`) untuk ekspor PDF kontrol dokter
- **Routing & State:** HTML5 History API SPA Routing (`pushState` / `popstate`) + Role Guard + `localStorage` persistence
- **Deploy Ready:** Dilengkapi fallback routing SPA untuk **Vercel** (`vercel.json`) dan **Netlify** (`public/_redirects`)
