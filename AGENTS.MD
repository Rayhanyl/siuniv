# AGENTS.MD — Panduan Kerja & Batasan AI untuk Proyek AKADEMA (SIUNIV)

Dokumen ini mengikat seluruh agen AI yang bekerja di repositori **AKADEMA** (*Sistem Informasi Akademik Terpadu*, sebelumnya **SIUNIV**) agar setiap implementasi akurat, terstruktur, aman, bebas duplikasi, dan **tidak berhalusinasi**.

---

## 1. Sumber Kebenaran Mutlak (Single Source of Truth)

Sebelum merancang, mengedit, atau membuat kode untuk fitur apa pun, **wajib membaca dan mematuhi** dokumen resmi proyek di folder `documentation/`:

1. [`documentation/README.md`](./documentation/README.md) — Indeks & urutan baca dokumentasi.
2. [`documentation/01-product/PRD.md`](./documentation/01-product/PRD.md) (**v1.5 Final Locked**) — Spesifikasi produk, 4 role, 9 modul bisnis, roadmap Sprint 0–5, dan batasan scope.
3. [`documentation/02-technical/01-ARCHITECTURE.md`](./documentation/02-technical/01-ARCHITECTURE.md) (**v1.2 Final Locked**) — Struktur folder backend/frontend dan aturan modularisasi anti-duplikasi.
4. [`documentation/02-technical/02-SECURITY.md`](./documentation/02-technical/02-SECURITY.md) (**v1.4 Final Locked**) — Kontrol keamanan wajib, anti-IDOR, Midtrans, upload, CSV, headers, dan security test checklist.
5. [`documentation/02-technical/03-VALIDATION.md`](./documentation/02-technical/03-VALIDATION.md) (**v1.2 Final Locked**) — Spesifikasi validasi Backend (`FormRequest`) & Frontend (`useForm`).
6. [`documentation/02-technical/04-DATABASE.md`](./documentation/02-technical/04-DATABASE.md) (**v1.0 Final Locked**) — Skema database, DBML code, dan ERD.
7. [`documentation/02-technical/DESIGN.MD`](./documentation/02-technical/DESIGN.MD) (**v1.0 Final Locked**) — Identitas merek **AKADEMA**, palet Deep Navy + Gold/Amber, tipografi **Poppins**, **Skeleton Loading**, dan larangan tombol berulang.

> **Aturan Keras:** Dilarang mengarang nama tabel, kolom, enum, route, alur bisnis, atau aturan validasi di luar dokumen di atas. Jika ada kebutuhan baru atau kontradiksi, konfirmasi ke pengguna dan perbarui dokumentasi terlebih dahulu.

---

## 2. Aturan Anti-Halusinasi & Verifikasi Kode

1. **Baca Sebelum Berasumsi:**
   - Wajib memeriksa isi file terkait (`composer.json`, `package.json`, migrasi, model, controller, komponen UI) sebelum menyebut simbol, path, atau menyatakan bahwa sebuah library/fitur sudah tersedia.
   - Jangan menganggap package seperti `spatie/laravel-permission`, `zod`, atau library PDF sudah terpasang sebelum melihatnya langsung di `composer.json` / `package.json`.
2. **Temuan Bug Fondasi Awal (Wajib Ditangani di Sprint 0):**
   - `app/Http/Resources/UserSingleResource.php` (baris 27–29): `student_number`, `batch`, dan `semester` masih menunjuk ke `$this->student?->id`.
   - `app/Helpers/helpers.php`: typo nama fungsi `getLetterGrage` → `getLetterGrade`.
   - `app/Models/StudyResult.php`: `$fillable` tertulis `'study_id'`, sedangkan kolom migrasi adalah `'student_id'`.
   - `app/Models/Student.php`: `'user_id'` belum masuk ke `$fillable`.
   - `app/Http/Middleware/HandleInertiaRequests.php`: query `checkFee` belum null-safe dan belum dieksekusi (`first()`).
   - `app/Models/User.php`: belum memiliki trait `HasRoles` maupun relasi `student()`, `teacher()`, `operator()`.
3. **Wajib Verifikasi dengan Eksekusi Nyata:**
   - Jangan pernah mengklaim kode berfungsi, migrasi bersih, build sukses, atau test lolos tanpa benar-benar menjalankan perintah terkait (misal `php artisan test`, `vendor/bin/pest`, `npm run build`) setelah edit terakhir dan memeriksa hasilnya.
4. **Lingkungan Kerja:**
   - Sistem operasi pengembangan adalah **Windows (PowerShell)**. Gunakan sintaks PowerShell yang valid (jangan gunakan operator bash `&&` atau perintah POSIX seperti `rm -rf` / `grep` di PowerShell).

---

## 3. Batasan Scope (Dilarang Dikerjakan Tanpa Permintaan Eksplisit)

Hal-hal berikut adalah **Out of Scope** untuk SIUNIV v1.x dan **dilarang dibuat secara sepihak**:
- Fitur **E-Learning / LMS** (upload materi kuliah, tugas file, forum diskusi, kuis/ujian online).
- Integrasi eksternal **PDDIKTI / Neo Feeder**.
- **PMB Online Penuh** (formulir pendaftaran calon mahasiswa, ujian masuk, verifikasi berkas pendaftar, pembayaran pendaftaran) — halaman `/pmb` hanya informatif.
- Membuka kembali **registrasi publik (`/register`)**, mempertahankan **hapus akun mandiri (`DeleteUserForm` di `/profile`)**, atau membuka route `/api/*` publik tanpa otorisasi.

---

## 4. Standar Kode, Struktur & Modularisasi (Anti-God-File)

1. **Bahasa Antarmuka:**
   - Seluruh label UI, menu navigasi, status badge, pesan flash (`flashMessage`), dan pesan error validasi wajib menggunakan **Bahasa Indonesia**.
2. **Backend (Laravel 11):**
   - **Route Modular:** Pecah route di `routes/` (`public.php`, `auth.php`, `admin.php`, `operator.php`, `teacher.php`, `student.php`, `webhook.php`); `routes/web.php` hanya sebagai entrypoint.
   - **Thin Controllers ($\le 150–200$ baris):** Controller hanya memanggil `FormRequest`, `Policy`/`authorize()`, dan `Service`, lalu mengembalikan `Inertia::render(...)` atau `redirect()`.
   - **Services (`app/Services/`):** Seluruh logika bisnis kompleks (tagihan & cicilan UKT, Midtrans, bentrok jadwal 3 arah, validasi & approval KRS, resolusi bobot/skala nilai, hitung IPS/IPK, promosi semester, export CSV) wajib berada di `Services/`.
   - **Anti-Duplikasi Admin & Operator:** Query `index`/`show` yang sama antara `Admin` dan `Operator` wajib memakai `Service` bersama dengan scoping `HasAcademicScope`.
   - **Query Safety:** Gunakan trait `AppliesTableQuery` untuk mem-whitelist kolom `sort`, arah `asc`/`desc`, dan membatasi `per_page` maksimal `100`.
   - **Explicit `$fillable` & `SoftDeletes`:** Seluruh model wajib mendefinisikan `$fillable` secara eksplisit (dilarang `$guarded = []`).
3. **Frontend (React + Inertia + Tailwind + shadcn/ui):**
   - **Modularitas Halaman ($\le 200–250$ baris):** Pecah section, tabel, filter, dan modal ke `Partials/`, `Components/shared/`, atau `Components/domain/`.
   - **Anti-Duplikasi Form:** Gunakan satu form bersama di `Components/domain/forms/` (dengan prop `routePrefix` & `lockedScope`) untuk modul yang sama antara `Admin` dan `Operator`, serta share komponen form antara `Create.jsx` dan `Edit.jsx`.
   - **Gunakan UI Kit & Sistem Desain yang Ada (`DESIGN.MD`):** Manfaatkan komponen di `resources/js/Components/ui/`, `<InputError />`, `ConfirmDialog` (`AlertDialog`), `StatusBadge`, `EmptyState`, dan toast `sonner`, dengan identitas **AKADEMA** (`resources/js/lib/brand.js`), warna Deep Navy + Gold/Amber, serta font **Poppins**.
   - **Wajib Skeleton Loading:** Gunakan `useInertiaLoading` dan preset di `resources/js/Components/shared/PageSkeletons.jsx` (`DashboardSkeleton`, `TableSkeleton`, `FormSkeleton`, `AuthFormSkeleton`, `LandingSkeleton`) untuk perpindahan halaman.
   - **Hindari Tombol Berulang (Single-Action Rule):** Dilarang menampilkan beberapa tombol atau tautan CTA dengan fungsi, tujuan route, atau teks yang sama pada satu halaman/tampilan.
   - **Kompatibilitas SSR (`vite build --ssr`):** Jangan mengakses `window` atau `document` langsung di top-level modul; selalu bungkus di dalam `useEffect` atau cek `typeof window !== 'undefined'`.
   - **Upload Multipart saat Edit:** Form edit yang membawa input file wajib dikirim via Inertia `POST` dengan `_method: 'put'` / `'patch'` dan `forceFormData: true`.

---

## 5. Aturan Wajib Keamanan & Integritas Data (Non-Negotiable)

1. **Otorisasi 2 Lapis (Anti-IDOR):**
   - Setiap endpoint wajib dilindungi middleware role **dan** Policy/Scope:
     - `Operator` hanya boleh mengakses/mengubah data pada `faculty_id` & `department_id` miliknya (dilarang mengelola akun `Admin`/`Operator` lain).
     - `Teacher` hanya boleh mengelola presensi/nilai untuk jadwal yang ia ampu (`schedules.teacher_id`).
     - `Student` hanya boleh mengakses tagihan, KRS, presensi, dan KHS miliknya sendiri.
   - Penetapan role saat create user wajib dilakukan paksa di server (*role-forcing*).
   - Akun `Non-Aktif` / `SoftDeleted` langsung diputus sesinya (`EnsureUserIsActive`); akun baru dengan `must_change_password = true` dipaksa ganti password sebelum mengakses fitur akademik (`EnsurePasswordChanged`).
2. **Keuangan & Midtrans:**
   - Nominal tagihan induk (`fees.total_amount`) selalu diambil dari `fee_groups.amount` di server, bukan dari input client.
   - Transaksi cicilan wajib memakai `DB::transaction()` + `lockForUpdate()`, maksimal 1 transaksi `Tertunda` aktif per tagihan, dan rate-limited (`throttle:10,1`).
   - Webhook `/webhooks/midtrans` wajib memverifikasi signature SHA-512 dengan `hash_equals()` memakai string `gross_amount` persis dari payload, mengecek `fraud_status` untuk `capture`, dan bersifat idempotent.
   - **Dilarang keras** mengubah status cicilan menjadi `Sukses` dari callback JavaScript browser (`onSuccess` / `finish_redirect_url`).
   - Sembunyikan `snap_token` dengan `$hidden` pada model `FeeInstallment`, dan jangan pernah kirim `MIDTRANS_SERVER_KEY` ke client/Inertia.
3. **Integritas Akademik:**
   - Gerbang `can_take_krs` (status `Aktif`, `is_krs_open`, DP cicilan ke-1 `Sukses`) dan `can_view_khs` (pelunasan UKT 100%, `remaining_amount == 0`) wajib ditegakkan di backend.
   - Persetujuan KRS (`Approve`) wajib memakai `DB::transaction()` + `lockForUpdate()` pada `schedules` untuk mencegah kelebihan kuota.
   - Total bobot komponen nilai wajib tepat `100%`; nilai akhir di-`round(..., 2)` sebelum dicocokkan ke `grade_scales` (`0.00–100.00` selisih `0.01`); nilai terkunci (`is_locked = true`) tidak boleh diubah oleh dosen.
4. **Upload File, XSS, CSV & Cache:**
   - Simpan upload gambar publik secara eksplisit pada disk `'public'`, hanya izinkan `jpg/jpeg/png/webp` (maks `2048 KB`, maks `4000x4000 px`), dan **tolak `.svg`**.
   - Jangan gunakan `dangerouslySetInnerHTML` untuk konten artikel/pesan CMS.
   - Sanitasi seluruh cell string saat export CSV yang diawali `=`, `+`, `-`, `@`, `\t`, atau `\r` dengan awalan `'`.
   - Terapkan `SecurityHeaders` dan `Cache-Control: no-store` (`NoCacheAuthenticated`) pada seluruh halaman ber-middleware `auth`.

---

## 6. Urutan Eksekusi Pekerjaan

Ikuti tahapan **Sprint 0 → Sprint 5** di [`documentation/01-product/PRD.md`](./documentation/01-product/PRD.md). Jangan melompati **Sprint 0** (perbaikan bug fondasi, instalasi `spatie/laravel-permission`, relasi model, migrasi baru, konfigurasi Midtrans, seeder awal, dan layout dasar).
