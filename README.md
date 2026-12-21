# Portofolio Daud Zulfikar

Portofolio pribadi satu halaman berbasis React, Vite, Tailwind CSS, dan Framer Motion. Tampilan publik tidak memiliki tombol aset atau editor. Konten yang dikelola admin dibaca dari `public/data/portfolio.json`.

## Menjalankan lokal & Panel Admin (Tanpa GitHub)

```bash
npm install
npm run dev
```

Setelah berjalan, buka panel admin di browser:

```text
http://localhost:5173/?admin
```

Panel admin otomatis masuk ke **Mode Lokal**: setiap foto, video, CV PDF, sertifikat, dan teks yang Anda klik **Simpan perubahan** langsung tersimpan ke `public/data/portfolio.json` dan `public/uploads/`. Tidak perlu token GitHub sama sekali.

Jika membuka `?admin` dari situs yang sudah online (tanpa `npm run dev`), Anda juga bisa memilih **Mode Ekspor (Tanpa GitHub)** untuk mengedit, melihat pratinjau di browser, lalu mengunduh paket `portfolio-data.zip` atau `portfolio.json`.

## Cara Deploy Gratis Selain GitHub

Jalankan build terlebih dahulu untuk menghasilkan folder `dist/`:

```bash
npm run build
```

Pilih salah satu hosting gratis berikut (tanpa perlu push ke GitHub):

1. **Netlify Drop (Paling mudah — drag & drop)**
   - Buka [app.netlify.com/drop](https://app.netlify.com/drop).
   - Tarik dan lepas (*drag & drop*) folder `dist/` ke browser.
   - Situs langsung online dengan HTTPS gratis. Untuk update nanti, edit di `?admin` (`npm run dev`), jalankan `npm run build`, lalu drag & drop ulang folder `dist/`.
2. **Cloudflare Pages (Bandwidth unlimited gratis)**
   - Buka [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
   - Upload folder `dist/` langsung dari komputer.
3. **Vercel CLI (1 perintah dari terminal)**
   - Jalankan `npx vercel --prod` di folder proyek dan ikuti login di browser.

## Hosting di GitHub Pages (Opsional)

Jika tetap ingin memakai GitHub Pages (`vanitas2126/vanitas2126.github.io`, branch `main`):

1. Unggah berkas proyek ini ke branch `main`.
2. Buka **Settings → Pages → Build and deployment** dan pilih **GitHub Actions** sebagai source.
3. Workflow `.github/workflows/deploy.yml` akan membangun dan menerbitkan situs tiap kali ada push ke `main`.

> File `public/data/portfolio.json` sengaja diawali `{}`. Jika kosong, portofolio memakai profil bawaan di `src/data/profile.ts`. Setelah admin menyimpan perubahan, file JSON berisi konten lengkap dan menjadi sumber yang ditampilkan situs.

## Yang bisa dikelola di Panel Admin

- **Profil:** nama, peran, bio, email, tautan, foto profil, keahlian, fakta singkat, dan angka sorotan.
- **Karya:** ubah SIMBAS/Purbaya Tani, tambah atau hapus proyek, deskripsi, tautan, foto, dan video.
- **Pengalaman:** tambah/hapus posisi, tanggal, tanggung jawab, foto, atau video.
- **Pendidikan & Publikasi:** tambah, ubah, atau hapus riwayat pendidikan serta publikasi berita/jurnal.
- **Sertifikat:** tambah, ubah, atau hapus sertifikat; unggah bukti gambar/PDF dan tautan verifikasi.
- **CV:** unggah CV PDF terbaru; tautan unduh akan muncul di navigasi situs.
- **Deploy Gratis:** panduan langkah demi langkah upload ke Netlify Drop, Cloudflare Pages, Vercel, dan unduh paket ZIP.

## Struktur kode

| Path | Fungsi |
| --- | --- |
| `src/data/profile.ts` | Data bawaan portofolio. |
| `public/data/portfolio.json` | Data portofolio yang diperbarui panel admin. |
| `src/lib/content.tsx` | Provider konten publik, pemuatan JSON, dan pratinjau lokal. |
| `src/admin/AdminApp.tsx` | Antarmuka panel admin (Mode Lokal, Mode Ekspor ZIP, Mode GitHub). |
| `src/admin/DeployGuideTab.tsx` | Tab panduan deploy gratis & ekspor/impor data. |
| `src/admin/localBackend.ts` | Klien penyimpanan lokal & unduh berkas. |
| `src/admin/exportZip.ts` | Pembuat arsip ZIP tanpa dependensi tambahan. |
| `src/admin/github.ts` | Integrasi opsional GitHub Contents API. |
| `vite.config.ts` | Konfigurasi build + middleware simpan lokal khusus `npm run dev`. |
| `.github/workflows/deploy.yml` | Build dan deploy GitHub Pages otomatis (opsional). |
