# Panduan Deployment Produksi & Pemeliharaan Dependensi — AKADEMA

Dokumen ini merangkum konfigurasi server produksi, checklist keamanan deployment, tata cara menjalankan data simulasi, serta kebijakan pemeliharaan dependensi PHP & JavaScript.

---

## 1. Persiapan Environment Produksi (`.env`)

Gunakan template [`.env.production.example`](../../.env.production.example) sebagai acuan dasar saat melakukan deploy ke server produksi:

1. **Aplikasi & Proxy**
   - `APP_ENV=production` dan `APP_DEBUG=false`.
   - Set `APP_URL` menggunakan skema `https://`.
   - Jika aplikasi berada di belakang Nginx, Cloudflare, atau Load Balancer, isi `TRUSTED_PROXIES` (misal `127.0.0.1` atau CIDR subnet proxy) agar `bootstrap/app.php` membaca IP asli klien untuk *rate limiter* login & form kontak.
2. **Keamanan Sesi**
   - `SESSION_DRIVER=database`
   - `SESSION_ENCRYPT=true`
   - `SESSION_SECURE_COOKIE=true`
   - `SESSION_HTTP_ONLY=true`
   - `SESSION_SAME_SITE=lax`
3. **Midtrans & Webhook**
   - Isi `MIDTRANS_MERCHANT_ID`, `MIDTRANS_CLIENT_KEY`, dan `MIDTRANS_SERVER_KEY`.
   - Gunakan `MIDTRANS_IS_PRODUCTION=false` untuk Sandbox atau `true` untuk Production.
   - Daftarkan URL notification webhook pada Dashboard Midtrans ke:
     `https://<domain-anda>/webhooks/midtrans`

---

## 2. Urutan Perintah Deployment Server

Jalankan langkah berikut pada server setelah memindahkan kode dan `.env`:

```powershell
composer install --no-dev --optimize-autoloader
npm ci
npm run build
php artisan migrate --force
php artisan storage:link
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan akadema:check-readiness
```

> **Catatan Seeding:**
> - Untuk data master awal + 4 akun demo standar, jalankan `php artisan db:seed`.
> - Untuk data simulasi realistis dalam jumlah besar (**3 superadmin, 12 operator prodi, 50 dosen, 900 mahasiswa, 78 mata kuliah, ~90 jadwal kuliah, tagihan UKT, KRS, presensi, nilai, KHS/IPK, dan pesan kontak**), jalankan seeder opsional terpisah:
>   `php artisan db:seed --class=DemoActivitySeeder`

---

## 3. Rencana Pemeliharaan Dependensi Ekosistem

1. **Backend PHP (`composer.json`)**
   - Aplikasi saat ini terkunci pada jalur stabil **Laravel 11 (`^11.0`, `v11.57.2`)**.
   - Beberapa security advisory pada repositori Packagist menargetkan seluruh rilis cabang `11.x` sehingga `composer update` akan tertahan oleh proteksi `audit.block-insecure` sampai proyek dijadwalkan untuk migrasi mayor ke **Laravel 12 / 13**.
   - Secara berkala jalankan `composer audit` dan jadwalkan *maintenance window* untuk upgrade mayor framework beserta penyesuaian dependensi (`tightenco/ziggy`, `spatie/laravel-permission`, `barryvdh/laravel-dompdf`, `maatwebsite/excel`).
2. **Frontend JavaScript (`package.json`)**
   - Jalankan `npm audit --omit=dev` setiap sebelum rilis untuk memastikan **0 kerentanan critical/high** pada paket runtime produksi.
   - Warning moderate sisa yang berasal dari toolchain build CSS (`tailwindcss@3.4.x` → `sucrase` → `glob`/`minimatch`) hanya memengaruhi build-time dan akan terselesaikan penuh ketika proyek ditingkatkan ke **Tailwind CSS v4** & **Vite mayor terbaru** disertai penyesuaian file konfigurasi CSS/tema.
