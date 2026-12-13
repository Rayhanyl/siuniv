# Dokumen Keamanan Sistem (Security Architecture & Controls) — AKADEMA (SIUNIV)

**Versi Dokumen:** 1.4 (Final Locked)  
**Tanggal:** 13 Desember 2026  
**Referensi PRD:** [PRD.md](../01-product/PRD.md) (v1.5 Final Locked)  
**Target Aplikasi:** AKADEMA / SIUNIV (Laravel 11 + Inertia.js + React + Midtrans Snap)

---

## 1. Tujuan & Aset Kritis yang Dilindungi

Dokumen ini mendefinisikan kontrol keamanan wajib pada level aplikasi, database, otorisasi, transaksi pembayaran, dan antarmuka untuk melindungi aset kritis **SIUNIV**:

| Kategori Aset | Contoh Data / Proses | Risiko Utama |
| :--- | :--- | :--- |
| **Identitas & Akun** | Kredensial user, sesi login, NIM, NIDN, NIP, foto profil | Account takeover, privilege escalation, brute-force |
| **Otorisasi Multi-Role** | Akses Admin, Operator (per Prodi), Teacher, Student | Broken Access Control / IDOR lintas prodi atau lintas mahasiswa |
| **Keuangan & UKT** | Tagihan induk (`fees`), cicilan (`fee_installments`), webhook Midtrans | Manipulasi nominal, double-credit webhook, race condition cicilan |
| **Integritas Akademik** | Pengajuan KRS, kuota kelas, presensi, konfigurasi bobot, nilai & KHS | Bypass syarat UKT, ubah nilai setelah finalisasi, akses KHS sebelum lunas |
| **Portal Publik & CMS** | Profil kampus, artikel, form kontak (`contact_messages`), upload gambar | Stored XSS, spam form kontak, upload file berbahaya |

---

## 2. Keamanan Autentikasi & Manajemen Sesi

1. **Penonaktifan Registrasi Publik (`/register`)**
   - Route pendaftaran umum pada `routes/auth.php` **dinonaktifkan**. Seluruh akun Operator, Dosen, dan Mahasiswa dibuat oleh Admin/Operator agar role, fakultas, prodi, dan golongan UKT tervalidasi sejak awal.
2. **Proteksi Brute-Force, Rate Limiting & Anti-Account Enumeration**
   - Login menggunakan `LoginRequest` (`RateLimiter::tooManyAttempts`, maksimal **5 percobaan** per kombinasi `email + IP`) sebelum dikunci sementara.
   - Endpoint lupa/reset password dan kirim ulang verifikasi email tetap memakai `throttle:6,1`.
   - **Anti-Account Enumeration**: Pesan kegagalan login dan lupa password wajib bersifat generik (tidak membedakan antara *"email tidak terdaftar"* dan *"password salah"*).
   - Perubahan email/password maupun hapus akun oleh pengguna sendiri tetap mewajibkan verifikasi `current_password`.
3. **Kebijakan Password & Sesi**
   - Hashing password menggunakan `Bcrypt` (`BCRYPT_ROUNDS=12`).
   - Wajib `$request->session()->regenerate()` saat login dan `invalidate()` + `regenerateToken()` saat logout (sudah aktif di `AuthenticatedSessionController`).
   - Saat akun dibuat oleh Admin/Operator, hindari password default yang mudah ditebak (atau gunakan `must_change_password = true` pada tabel `users` dengan middleware yang mewajibkan penggantian password pada login pertama sebelum mengakses menu lain).
   - Mahasiswa berstatus `Non-Aktif` atau akun yang terkena `SoftDeletes` tidak dapat login; selain itu middleware pengecekan akun aktif (`EnsureUserIsActive`) wajib langsung memutus (`logout` + `invalidate`) sesi yang sedang berjalan jika statusnya dinonaktifkan saat sesi masih aktif.
4. **Konfigurasi Produksi & Reverse Proxy**
   - Pada `.env` produksi wajib mengaktifkan `APP_DEBUG=false`, `SESSION_ENCRYPT=true`, `SESSION_SECURE_COOKIE=true`, `http_only=true`, dan `same_site=lax`.
   - Konfigurasikan `TrustProxies` di `bootstrap/app.php` secara tepat bila aplikasi berjalan di balik Nginx/Cloudflare/Load Balancer, agar `$request->ip()` untuk `RateLimiter` tidak dapat dipalsukan melalui header `X-Forwarded-For`.
   - Karena aplikasi memakai sesi web Inertia, tidak membuka route `/api/*` publik yang tidak terproteksi `auth:sanctum`.

---

## 3. Otorisasi Berlapis (RBAC + Anti-IDOR / Data Scoping)

Keamanan akses **tidak boleh** hanya mengandalkan penyembunyian menu di React atau middleware role saja. Setiap endpoint wajib melewati **2 lapis pemeriksaan**:

### Lapisan 1 — Middleware Role & Prefix Route
Route dipisahkan secara tegas:
- **Publik**: `/`, `/tentang`, `/program-studi/*`, `/pmb`, `/artikel/*`, `/kontak`
- **Webhook (Non-Auth, Non-CSRF)**: `/webhooks/midtrans`
- **Portal Terotentikasi**:
  - `/admin/*` → `middleware(['auth', 'role:Admin'])`
  - `/operator/*` → `middleware(['auth', 'role:Operator'])` *(atau `Admin` untuk supervisi bila diizinkan)*
  - `/teacher/*` → `middleware(['auth', 'role:Teacher'])`
  - `/student/*` → `middleware(['auth', 'role:Student'])`

### Lapisan 2 — Policy & Query Scoping (Anti-IDOR)
Setiap controller dan Laravel Policy wajib memverifikasi kepemilikan atau cakupan data:

| Role | Aturan Wajib Validasi Kepemilikan / Scope |
| :--- | :--- |
| **Operator** | Seluruh query dan aksi (Mahasiswa, Dosen, Kelas, Mata Kuliah, Jadwal, Verifikasi UKT, Approve/Reject KRS, Konfigurasi Nilai Prodi) **wajib** dibatasi pada `faculty_id === auth()->user()->operator->faculty_id` dan `department_id === auth()->user()->operator->department_id`. Mengakses ID milik prodi lain harus mengembalikan `403 Forbidden`. |
| **Teacher (Dosen)** | Hanya boleh melihat peserta, mengisi presensi, mengubah bobot mata kuliah (jika override mata kuliah), dan menginput/memfinalisasi nilai untuk jadwal di mana `schedule->teacher_id === auth()->user()->teacher->id`. Tidak boleh mengubah nilai jika `is_locked === true` atau `academic_year->is_grade_open === false`. |
| **Student (Mahasiswa)** | Hanya boleh membaca/mengajukan `fees`, `fee_installments`, `study_plans`, `attendances`, dan `study_results` di mana `record->student_id === auth()->user()->student->id`. |

### Proteksi Privilege Escalation saat CRUD User & Aksi Massal
- **Role-Forcing Server-Side**: Endpoint pembuatan Dosen dan Mahasiswa tidak boleh menerima input `role` secara bebas dari request client. Role ditetapkan secara paksa di server (`Teacher` untuk endpoint dosen, `Student` untuk endpoint mahasiswa).
- **Batas Wewenang Operator**: Operator dilarang melihat, mengedit, mereset password, atau menghapus akun dengan role `Admin` maupun `Operator` lain.
- **Keamanan Aksi Massal (Bulk Operations)**: Fitur **Naik Semester Massal** dan **Generate Tagihan UKT Massal** wajib dibungkus `DB::transaction()`; apabila dijalankan oleh Operator, query target mahasiswa wajib terkunci pada `faculty_id` & `department_id` Operator tersebut (tidak bisa memengaruhi prodi lain).
- **Admin Self-Lockout Guard**: Admin tidak diperbolehkan menghapus akun miliknya sendiri atau mencabut role `Admin` dari dirinya sendiri.

### Proteksi Data yang Dikirim ke Frontend (Inertia Shared Props)
- `UserSingleResource` dan `HandleInertiaRequests` hanya mengekspos field aman yang diperlukan UI (tidak pernah mengirim `password`, `remember_token`, atau `MIDTRANS_SERVER_KEY` ke client).
- Model `FeeInstallment` wajib menyembunyikan `snap_token` melalui `$hidden` agar tidak bocor di serialisasi/export umum (hanya dikirim eksplisit pada endpoint pembayaran mahasiswa pemilik tagihan).
- Tidak memercayai `student_id`, `teacher_id`, `faculty_id`, `department_id`, atau `total_amount` yang dikirim dari payload request frontend jika nilai tersebut bisa diambil langsung dari user login atau master data di server.

---

## 4. Keamanan Keuangan, Cicilan UKT & Webhook Midtrans

### A. Integritas Perhitungan Tagihan & Cicilan (Server-Side)
1. **Nominal Berbasis Server**: `fees.total_amount` wajib diambil dari `fee_groups.amount` milik mahasiswa di database—bukan dari input form frontend.
2. **Transaksi Atomik, Rate Limit & Anti Race-Condition**:
   - Pembuatan transaksi cicilan (`fee_installments`) dan pembaruan saldo tagihan induk (`fees`) **wajib** dibungkus dalam `DB::transaction()` dengan `Fee::where(...)->lockForUpdate()->first()`.
   - Terapkan `throttle` pada endpoint inisiasi pembayaran (`POST .../pay`, misal `throttle:10,1`) untuk mencegah spam request ke Midtrans Snap API.
   - Mencegah dua request bersamaan yang mencoba melampaui `max_installments`, membayar melebihi `remaining_amount`, atau membuat lebih dari **1 transaksi `Tertunda` aktif**.
3. **Validasi Batas Cicilan**:
   - Termin ke-1 (ketika `paid_amount == 0`) wajib $\ge$ `min_first_installment_percent` dari `total_amount` (atau langsung lunas) agar memenuhi syarat DP KRS.
   - Setiap cicilan wajib $\ge$ `min_installment_amount` (kecuali sisa pelunasan terakhir lebih kecil dari minimal cicilan).
   - Pada termin terakhir (`jumlah sukses + 1 == max_installments`), nominal pembayaran wajib sama dengan `remaining_amount` (harus lunas).

### B. Keamanan Webhook Midtrans (`/webhooks/midtrans`)
1. **Pengecualian CSRF Terbatas**: Hanya URI `/webhooks/midtrans` yang dikecualikan dari verifikasi CSRF di `bootstrap/app.php`.
2. **Verifikasi Signature Timing-Safe**:
   - Menghitung hash SHA-512 melalui `signatureMidtrans($order_id, $status_code, $gross_amount, config('midtrans.server_key'))` menggunakan **string `gross_amount` persis dari payload Midtrans** (misal `"1500000.00"`).
   - Membandingkan signature menggunakan **`hash_equals($expectedSignature, (string) $request->signature_key)`** (mencegah timing attack). Jika tidak cocok, tolak dengan HTTP `403`.
3. **Validasi Payload, Nominal & `fraud_status`**:
   - Pastikan `order_id` ada di `fee_installments` dan `(int) round((float) $request->gross_amount) === (int) $installment->amount`.
   - Untuk `transaction_status === 'capture'` (kartu kredit), wajib memeriksa `fraud_status`: hanya dianggap `Sukses` bila `fraud_status === 'accept'`; bila `challenge` tetap `Tertunda`, dan bila `deny` ubah menjadi `Gagal`.
4. **Idempotency Webhook**:
   - Midtrans dapat mengirim notifikasi berulang untuk `order_id` yang sama. Jika `fee_installments.status` sudah bernilai `Sukses`, handler wajib langsung mengembalikan HTTP `200 OK` **tanpa menambah ulang `fees.paid_amount`**.
5. **Larangan Memercayai Callback Frontend (`onSuccess` / Redirect URL)**:
   - Callback JavaScript Midtrans Snap di browser (`onSuccess`) maupun query parameter `finish_redirect_url` **hanya bersifat informasional untuk UI** (menampilkan status menunggu/refresh).
   - Perubahan status `fee_installments` menjadi `Sukses` **hanya sah** dilakukan melalui **Webhook Server-to-Server** yang signature-nya terverifikasi, **Server-to-Server Status Check API** ke Midtrans (`GET /v2/{order_id}/status` memakai `MIDTRANS_SERVER_KEY`), atau verifikasi manual Operator.
6. **Audit Verifikasi Manual**:
   - Setiap verifikasi manual oleh Operator/Admin wajib mencatat `verified_by` (user ID) dan `paid_at` (timestamp).

---

## 5. Integritas Akademik (KRS, Presensi & Penilaian)

Seluruh aturan gerbang bisnis **wajib ditegakkan di backend** (Controller / FormRequest / Service), tidak boleh hanya di UI React:

1. **Gerbang KRS (`StudyPlan`)**:
   - Tolak pengajuan (`403`/`422`) jika `student->status !== 'Aktif'`, `academic_year->is_krs_open === false`, atau syarat DP cicilan ke-1 (`can_take_krs`) belum `Sukses`.
   - Tolak pengeditan jika status KRS sudah `Approve`.
   - Validasi server-side untuk kuota kelas (`DB::transaction()` + `Schedule::where(...)->lockForUpdate()` saat pengajuan/approval Operator untuk mencegah *overbooking* kuota), bentrok jam/hari, duplikasi mata kuliah, dan batas maksimal SKS.
2. **Gerbang KHS (`StudyResult`)**:
   - Tolak akses halaman detail/cetak KHS semester terkait apabila `fees.remaining_amount > 0` (belum lunas 100%).
3. **Integritas Konfigurasi & Finalisasi Nilai**:
   - Konfigurasi bobot komponen (`grade_weight_configs`) wajib memvalidasi total bobot **tepat = 100%** di server.
   - Konfigurasi skala huruf (`grade_scales`) wajib memvalidasi rentang **0–100 tanpa celah atau tumpang tindih** di server.
   - Nilai `grades` hanya menerima angka `0–100`. Setelah dosen melakukan finalisasi (`is_locked = true`), permintaan ubah nilai dari dosen ditolak kecuali dibuka kembali oleh Admin/Operator (aksi buka kunci dicatat dalam log aplikasi).

---

## 6. Keamanan Input, XSS, Upload File & Portal Publik

1. **Upload File Aman (`app/Traits/Hasfile.php`)**
   - Audit kondisi saat ini: `FILESYSTEM_DISK` default di `.env.example` adalah `local` (privat), sedangkan `UserSingleResource` memakai `Storage::url()`. Gunakan disk `public` secara eksplisit (`store($folder, 'public')` & `Storage::disk('public')->delete(...)`) untuk aset publik (avatar, logo fakultas, thumbnail artikel, foto testimoni).
   - Validasi ketat di seluruh FormRequest upload: hanya izinkan ekstensi/MIME raster aman (`mimes:jpg,jpeg,png,webp`), batas ukuran maksimal (`max:2048` / 2 MB), serta batas dimensi (`dimensions:max_width=4000,max_height=4000`) untuk mencegah *image decompression bomb*.
   - **Tolak file `.svg`** pada seluruh form upload untuk mencegah serangan **Stored XSS** melalui SVG ber-script.
   - Gunakan nama file acak hasil hash Laravel (default `store()`), bukan nama file asli dari client, untuk mencegah *path traversal* atau penimpaan file.
2. **Perlindungan XSS, Mass Assignment & Query Safety (Sort/Pagination)**
   - Jangan gunakan `dangerouslySetInnerHTML` untuk konten artikel atau pesan kontak yang tidak disanitasi. Konten artikel dirender sebagai teks/paragraf terstruktur atau Markdown aman tanpa raw HTML.
   - Seluruh Model Eloquent wajib mendefinisikan `$fillable` secara eksplisit (tidak menggunakan `$guarded = []`), dan tidak menggunakan `DB::raw()` yang menggabungkan input user secara langsung.
   - **Whitelist Dynamic Sorting & Batas Paginasi**: Pada seluruh tabel yang mendukung pengurutan dan paginasi (`?sort=...&direction=...&per_page=...`), nama kolom `sort` dan arah (`asc`/`desc`) **wajib di-whitelist** sebelum diteruskan ke `orderBy()` (mencegah SQL Injection pada nama kolom), dan `per_page` dibatasi maksimal `100` (mencegah DoS/kehabisan memori).
3. **Keamanan Ekspor CSV/XLSX (`Formula Injection` / CWE-1236) & Render PDF (`DomPDF`)**
   - Pada seluruh fitur ekspor rekap `.csv` maupun `.xlsx` (`maatwebsite/excel`, meliputi pembayaran UKT, presensi, dan nilai akhir), setiap nilai string yang diawali karakter `=`, `+`, `-`, `@`, tab (`\t`), atau carriage return (`\r`) wajib diberi awalan tanda kutip tunggal (`'`) agar tidak dieksekusi sebagai formula berbahaya saat dibuka di Excel/LibreOffice.
   - Pada pembuatan PDF via `barryvdh/laravel-dompdf`, pastikan opsi `isRemoteEnabled` tetap `false` (mencegah SSRF via URL eksternal pada template PDF; gunakan `public_path()` lokal untuk logo kampus) serta selalu gunakan Blade escaping `{{ ... }}` (dilarang `{!! ... !!}` untuk input user). Endpoint unduh PDF wajib melewati otorisasi Policy & gerbang bisnis (`can_view_khs`, KRS `Approve`, pemilik `Fee`).
4. **Validasi URL Eksternal & Whitelist Embed Google Maps (CMS)**
   - Seluruh URL eksternal di `university_profiles` (media sosial, WhatsApp, tautan eksternal) wajib divalidasi hanya mengizinkan skema `https://` (menolak `javascript:` atau `data:`). Tautan eksternal dengan `target="_blank"` wajib memakai `rel="noopener noreferrer"`.
   - URL embed peta pada `/kontak` wajib divalidasi terhadap whitelist domain resmi Google Maps (`https://www.google.com/maps/embed...`) dan dirender dengan atribut `sandbox` / `referrerPolicy` yang sesuai.
5. **Anti-Spam Form Kontak Publik (`POST /kontak`)**
   - Terapkan middleware rate limiting `throttle:5,10` (maksimal 5 pengiriman per 10 menit per IP) dan field *honeypot* tersembunyi untuk menyaring bot spam sebelum menyimpan ke `contact_messages`.

---

## 7. Security Headers, Logging & Audit

1. **HTTP Security Headers & Anti-Cache Sesi Middleware**
   Tambahkan middleware global untuk menyertakan header keamanan standar:
   - `X-Frame-Options: SAMEORIGIN` (mencegah clickjacking)
   - `X-Content-Type-Options: nosniff` (mencegah MIME-sniffing)
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
   - `Strict-Transport-Security: max-age=31536000; includeSubDomains` (diaktifkan di produksi saat HTTPS aktif untuk mencegah SSL stripping).
   - **No-Store Cache pada Halaman Terotentikasi**: Seluruh response halaman yang membutuhkan `auth` (Dashboard, UKT, KRS, KHS) mengirim `Cache-Control: no-store, no-cache, must-revalidate, max-age=0` agar data akademik/tagihan tidak muncul kembali melalui tombol *Back* browser setelah logout (penting untuk penggunaan di komputer lab kampus bersama).
   - *(Jika mengaktifkan Content-Security-Policy, pastikan domain Midtrans Snap Sandbox/Production diizinkan pada `script-src` dan `frame-src`.)*
2. **Logging, Kebocoran Informasi & Privasi Data**
   - Pada produksi (`APP_DEBUG=false`), halaman error (`403`, `404`, `500`) tidak boleh menampilkan stack trace, nama tabel/kolom SQL, atau detail internal.
   - Pastikan web server hanya mengekspos folder `public/` sehingga `.env`, `.git/`, `storage/`, dan `composer.json` tidak dapat diakses langsung via HTTP.
   - Jangan pernah mencatat password, session token, Snap server key, atau payload kartu/pembayaran sensitif ke `storage/logs/laravel.log`.
   - Catat event keamanan penting: kegagalan validasi signature webhook Midtrans, percobaan akses terlarang lintas prodi/role, verifikasi pembayaran manual, persetujuan/penolakan KRS (`reviewed_by`, `reviewed_at`), serta pembukaan kunci nilai (`is_locked`).
3. **Audit Dependency & Supply Chain**
   - Jalankan `composer audit` dan `npm audit` secara berkala (serta sebelum rilis) untuk mendeteksi kerentanan paket PHP maupun JavaScript.

---

## 8. Rencana Pengujian Keamanan (Security Test Checklist — Pest)

Sebelum rilis, suite test Pest wajib mencakup skenario keamanan berikut:
- [ ] User tidak bisa mengakses `/register` (route nonaktif / 404).
- [ ] `Student`, `Teacher`, dan `Operator` mendapat `403` saat mengakses route milik role lain.
- [ ] `Operator` Prodi A mendapat `403` saat mencoba melihat, mengedit, atau menyetujui KRS/UKT mahasiswa Prodi B (anti-IDOR).
- [ ] `Student` A mendapat `403` saat mengakses tagihan, KRS, presensi, atau KHS milik `Student` B.
- [ ] `Student` ditolak mengajukan KRS jika DP cicilan ke-1 belum `Sukses` atau `is_krs_open = false`.
- [ ] `Student` ditolak mengakses/mencetak KHS jika `remaining_amount > 0`.
- [ ] Webhook Midtrans dengan `signature_key` tidak valid atau nominal berbeda ditolak (`403`/`400`), dan webhook duplikat bersifat idempotent (tidak menggandakan `paid_amount`).
- [ ] `Teacher` ditolak menginput presensi/nilai untuk jadwal yang bukan diampunya, atau mengubah nilai yang sudah `is_locked = true`.
- [ ] Upload file selain `jpg/jpeg/png/webp` (termasuk `.svg` dan `.php`) ditolak oleh validasi.
- [ ] Endpoint `POST /kontak` terkena rate limit (`429`) setelah melebihi batas pengiriman.
- [ ] Operator tidak dapat membuat/mengedit akun ber-role `Admin` atau `Operator`, maupun menetapkan role secara manual dari payload.
- [ ] Export CSV mengamankan cell berawalan `=`, `+`, `-`, `@` terhadap CSV Formula Injection.
- [ ] Request frontend/redirect finish Midtrans tidak bisa mengubah status tagihan menjadi `Sukses` tanpa verifikasi server-to-server.
- [ ] Webhook Midtrans `capture` dengan `fraud_status = challenge` tidak mengubah status menjadi `Sukses`.
- [ ] Akun dengan `must_change_password = true` dipaksa mengganti password sebelum mengakses fitur akademik, dan akun `Non-Aktif` langsung terputus sesinya.
- [ ] Parameter `sort`/`per_page` di luar whitelist/batas maksimal tidak memicu error SQL atau beban memori berlebih.
- [ ] Aksi massal (Naik Semester / Generate Tagihan UKT) oleh Operator tidak dapat memengaruhi mahasiswa prodi lain.
