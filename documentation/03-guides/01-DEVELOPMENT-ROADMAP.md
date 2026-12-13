# Panduan & Roadmap Pengembangan Bertahap — AKADEMA (SIUNIV)

**Versi Dokumen:** 1.0  
**Tanggal:** 13 Desember 2026  
**Referensi Utama:** [PRD.md](../01-product/PRD.md) (v1.5), [01-ARCHITECTURE.md](../02-technical/01-ARCHITECTURE.md) (v1.2), [02-SECURITY.md](../02-technical/02-SECURITY.md) (v1.4), [03-VALIDATION.md](../02-technical/03-VALIDATION.md) (v1.2), [04-DATABASE.md](../02-technical/04-DATABASE.md) (v1.0), [DESIGN.MD](../02-technical/DESIGN.MD) (v1.0)

Dokumen ini memecah pengembangan **AKADEMA** menjadi tahapan kecil (*sub-sprint*) yang dapat dikerjakan, diuji, dan diverifikasi secara bertahap tanpa menumpuk perubahan besar dalam satu waktu.

---

## 1. Status Kemajuan Proyek Saat Ini

| Tahap | Cakupan | Status | Keterangan Audit Kode |
| :--- | :--- | :---: | :--- |
| **Sprint 0** | Fondasi Teknis, Keamanan, RBAC, Rebranding AKADEMA & Skeleton | **Selesai** | Migrasi (25 file), 6 seeder, Spatie Permission, middleware keamanan, profil, error pages, `DESIGN.MD`, dan `Sprint0FoundationTest` tersedia. |
| **Sprint 1A** | Portal Publik (`/`, `/tentang`, `/program-studi`, `/pmb`, `/artikel`, `/kontak`) & Dashboard Admin | **Selesai** | `Public/*Controller`, `Admin/DashboardController`, `AdminDashboardService`, `LandingPortalTest`, `AdminDashboardTest` tersedia. |
| **Sprint 1B** | Shared UI Kit (`DataTable`, `ConfirmDialog`, `ImageUploadField`) & CMS Admin | **Selesai** | Shared table/form kit, CRUD CMS (`UniversityProfile`, `Article`, `Testimonial`, `Faq`, `ContactMessage`), & `CmsManagementTest` tersedia. |
| **Sprint 1C** | Master Data Akademik (Admin & Scope Prodi) | **Selesai** | Policy, Service, CRUD Fakultas/Prodi/TA/Kelas/MK/UKT/Aturan Cicilan/Konfigurasi Nilai, `MasterAcademicTest`, `GradingConfigTest`. |
| **Sprint 1D** | Manajemen Civitas, Operator, Naik Semester Massal & Dashboard Operator | **Selesai** | Policy, Service, CRUD Operator/Dosen/Mahasiswa, `StudentPromotionService`, `Operator\DashboardController`, `CivitasManagementTest`, & `OperatorDashboardTest`. |
| **Sprint 2A** | Penjadwalan Kuliah & Deteksi Bentrok 3 Arah | **Selesai** | `ScheduleConflictService`, `ScheduleService`, `SchedulePolicy`, CRUD Admin/Operator, Jadwal Dosen & Mahasiswa, serta `ScheduleManagementTest`. |
| **Sprint 2B** | Keuangan, Cicilan UKT, Midtrans Snap, Webhook, Kwitansi PDF & Export | **Selesai** | `FeeBillingService`, `MidtransService`, `PdfExportService`, `CsvExportService`, `FeeRecapExport`, `FeePolicy`, `MidtransWebhookController`, CRUD/UI Tagihan Admin/Operator/Mahasiswa, & `FeeBillingAndWebhookTest`. |
| **Sprint 3** | Pengajuan KRS Mahasiswa, Approval Operator & Kartu KRS PDF | **Selesai** | `StudyPlanService` (`lockForUpdate` kuota, IPS credit limit), `StudyPlanPolicy`, `PdfExportService::downloadStudyPlanCard`, UI Pengajuan/Review KRS, & `StudyPlanManagementTest`. |
| **Sprint 4A** | Presensi Perkuliahan (Dosen & Mahasiswa) + Rekap Export | **Selesai** | `AttendancePolicy`, `AttendanceService`, `AttendanceExport`, PDF Rekap Presensi, UI Dosen & Mahasiswa, & `AttendanceManagementTest`. |
| **Sprint 4B** | Penilaian Dinamis, Finalisasi Nilai, KHS/IPK & Dashboard Dosen/Mahasiswa | **Selesai** | `GradingConfigResolver`, `StudyResultService`, `GradePolicy`, `StudyResultPolicy`, `TeacherDashboardService`, `StudentDashboardService`, `GradeRecapExport`, PDF KHS/Nilai, & test lengkap. |
| **Sprint 5** | Pengujian Keamanan Lengkap, Audit & Polishing Rilis | **Selesai** | Suite keamanan `ComprehensiveSecurityChecklistTest`, unit test `Services/`, audit `composer`/`npm`, verifikasi `npm run build` & `php artisan test`. |

---

## 2. Aturan Kerja Setiap Tahap (Definition of Done)

Sebelum berpindah ke tahap berikutnya, setiap sub-sprint **wajib** memenuhi syarat berikut:
1. **Patuhi Arsitektur & Anti-Duplikasi**:
   - Controller $\le 150–200$ baris (*Thin Controller*); logika bisnis berada di `app/Services/`.
   - Halaman React $\le 200–250$ baris; form yang sama antara `Create`/`Edit` serta `Admin`/`Operator` memakai komponen bersama di `resources/js/Components/domain/forms/`.
2. **Patuhi Keamanan & Validasi**:
   - Gunakan `FormRequest` berbahasa Indonesia + `Policy` (`$this->authorize(...)`) + scoping `HasAcademicScope` untuk Operator.
   - Tabel memakai `AppliesTableQuery` (whitelist `sort`, `per_page` maks `100`).
   - Upload gambar pada mode edit dikirim via `POST` dengan `_method: 'put'`/`'patch'` dan `forceFormData: true` (tolak `.svg`, maks `2 MB`).
3. **Patuhi Sistem Desain (`DESIGN.MD`)**:
   - Seluruh teks UI berbahasa Indonesia, palet Deep Navy + Gold/Amber, font **Poppins**.
   - Halaman terotentikasi mengirim `skeleton={<TableSkeleton />}` / `<FormSkeleton />` ke `AuthenticatedLayout`.
   - Tidak ada tombol/CTA berulang dengan fungsi atau teks sama pada satu tampilan (*Single-Action Rule*).
4. **Verifikasi Nyata**:
   - Tulis minimal 1–2 file Pest Test (Feature/Unit) untuk skenario sukses, validasi gagal, dan proteksi anti-IDOR/otorisasi.
   - Jalankan `php artisan test` dan `npm run build` (`vite build && vite build --ssr`) dan pastikan seluruhnya hijau sebelum lanjut tahap berikutnya.

---

## 3. Rincian Tahapan Pengembangan Bertahap

### Tahap 1B — Shared UI Kit & CMS Admin
**Tujuan:** Menyiapkan komponen tabel/form reusable lintas modul dan fitur CMS Admin untuk mengelola data Landing Page.

- **Komponen Frontend Shared (`resources/js/Components/shared/` & `hooks/`)**:
  - `hooks/useTableFilters.js` (debounce search 300ms, sort, filter, `per_page`).
  - `Components/shared/PageHeader.jsx`, `DataTable.jsx`, `DataTableToolbar.jsx`, `DataTablePagination.jsx`.
  - `Components/shared/ConfirmDialog.jsx` (`AlertDialog` konfirmasi aksi penting/hapus).
  - `Components/shared/ImageUploadField.jsx` (validasi MIME `jpg/jpeg/png/webp` & maks `2 MB` + preview).
- **Backend CMS Admin (`app/Http/Controllers/Admin/` & `Requests/Admin/`)**:
  - `UniversityProfileController` (edit profil kampus, logo, hero image, sambutan rektor, info PMB, kontak, URL `https://` & whitelist Google Maps embed; hapus cache `university_profile_shared` saat update).
  - `ArticleController` (`index`, `create`, `store`, `edit`, `update`, `destroy`; upload thumbnail disk `'public'`, slug unik otomatis, status `Draft`/`Published`).
  - `TestimonialController` (CRUD modal/halaman + upload foto).
  - `FaqController` (CRUD modal kategori `Umum`/`PMB`/`Akademik`/`UKT`).
  - `ContactMessageController` (`index` + tandai `Sudah Dibaca`/`Belum Dibaca` + hapus).
- **Frontend CMS (`resources/js/Pages/Admin/Cms/`)**:
  - `UniversityProfile.jsx`, `Articles/{Index,Create,Edit,Partials/ArticleForm}.jsx`, `Testimonials/Index.jsx`, `Faqs/Index.jsx`, `ContactMessages.jsx`.
  - Aktifkan route terkait di `routes/admin.php` dan sinkronkan `resources/js/lib/navigation.js`.
- **Verifikasi**: Pest test CRUD CMS + cache invalidation + validasi upload anti-SVG & whitelist URL Maps.

---

### Tahap 1C — Master Data Akademik & Kebijakan Dasar
**Tujuan:** Mengelola seluruh master data universitas & aturan dasar UKT/penilaian.

- **Policies (`app/Policies/`)**:
  - `ClassroomPolicy.php`, `CoursePolicy.php`, `GradingConfigPolicy.php` (Admin penuh, Operator hanya `faculty_id` & `department_id` miliknya).
- **Backend Controllers & Requests (`Admin/` + `Operator/` untuk modul bersama)**:
  - **Admin Only**: `FacultyController`, `DepartmentController`, `AcademicYearController` (aktivasi dalam `DB::transaction()`, tolak nonaktifkan satu-satunya tahun aktif, delete guard), `FeeGroupController` (delete guard), `FeeSettingController` (kombinasi unik `academic_year_id + department_id`).
  - **Shared Admin & Operator**: `ClassroomController`, `CourseController`, `GradingConfigController` (validasi mutlak total bobot = `100%` dan rentang skala `0.00–100.00` selisih `0.01` tanpa celah/overlap).
  - Gunakan `Service` bersama untuk query `index`/`show` agar tidak ada duplikasi Eloquent antara `Admin` dan `Operator`.
- **Frontend (`Pages/Admin/` & `Components/domain/`)**:
  - `Pages/Admin/{Faculties,Departments,AcademicYears,FeeGroups,FeeSettings}/...`
  - Shared components di `Components/domain/`: `forms/ClassroomModalForm.jsx`, `forms/CourseForm.jsx`, `GradeWeightEditor.jsx`, `GradeScaleEditor.jsx`.
  - Wrapper tipis di `Pages/Operator/{Classrooms,Courses,GradingConfigs}/...` memakai `routePrefix="operator"` dan `lockedScope`.
- **Verifikasi**: Pest test delete guard master data, transaksi aktivasi tahun akademik, validasi bobot 100%, validasi skala nilai 0–100, serta anti-IDOR Operator lintas prodi.

---

### Tahap 1D — Manajemen Civitas, Naik Semester Massal & Dashboard Operator
**Tujuan:** Mengelola akun Operator, Dosen, dan Mahasiswa beserta fitur promosi semester dan dashboard Operator.

- **Policies & Services**:
  - `TeacherPolicy.php`, `StudentPolicy.php` (scope prodi Operator; Operator dilarang akses `Admin`/`Operator` lain).
  - `app/Services/StudentPromotionService.php` (naik semester massal dalam `DB::transaction()`, hanya status `Aktif`, terkunci ke prodi Operator jika dijalankan Operator).
  - `app/Services/OperatorDashboardService.php` (statistik mahasiswa/dosen prodi, jumlah KRS `Pending`, tagihan UKT tertunda).
- **Backend Controllers & Requests**:
  - `Admin/OperatorController` (Admin only, role-forcing `Operator`).
  - `Admin/TeacherController` & `Operator/TeacherController` (role-forcing `Teacher`, `must_change_password = true` opsional/default).
  - `Admin/StudentController` & `Operator/StudentController` (role-forcing `Student` + endpoint `promote` massal).
  - `Operator/DashboardController`.
- **Frontend**:
  - `Pages/Admin/Operators/...`
  - `Components/domain/forms/{TeacherForm,StudentForm,PromoteStudentModal}.jsx`
  - Wrapper di `Pages/Admin/{Teachers,Students}/` & `Pages/Operator/{Teachers,Students}/` + `Pages/Operator/Dashboard.jsx`.
- **Verifikasi**: Pest test role-forcing server-side, larangan Operator mengedit/melihat Admin/Operator lain, dan isolasi prodi pada Naik Semester Massal.

---

### Tahap 2A — Penjadwalan Kuliah (Bentrok 3 Arah)
**Tujuan:** Mengelola jadwal kuliah per tahun akademik dengan validasi bentrok kelas, dosen, dan ruangan.

- **Service & Policy**:
  - `app/Services/ScheduleConflictService.php`: cek irisan jam (`existing_start < new_end && existing_end > new_start`) pada `academic_year_id` & `day_of_week` yang sama untuk:
    1. `classroom_id`
    2. `teacher_id`
    3. `room` (kecuali `"Daring"`, case-insensitive)
  - `app/Policies/SchedulePolicy.php`.
- **Backend & Frontend**:
  - `Admin/ScheduleController`, `Operator/ScheduleController` (validasi `quota >= jumlah KRS Approve saat update`).
  - `Teacher/ScheduleController` (`index` jadwal mengajar sendiri, `show` daftar peserta KRS `Approve`).
  - `Student/ScheduleController` (`index` jadwal kuliah semester berjalan).
  - Shared form `Components/domain/forms/ScheduleForm.jsx` + halaman `Pages/{Admin,Operator,Teacher,Student}/Schedules/`.
- **Verifikasi**: Pest test bentrok kelas, bentrok dosen, bentrok ruangan, pengecualian `"Daring"`, dan penolakan pengurangan kuota di bawah peserta `Approve`.

---

### Tahap 2B — Keuangan, Cicilan UKT, Midtrans Snap, Kwitansi PDF & Export
**Tujuan:** Mengimplementasikan siklus penagihan dan pembayaran UKT lunas/bertahap secara atomik dan aman.

- **Persiapan Package & Konfigurasi**:
  - Install package ekspor Excel/CSV jika belum terpasang di `composer.json` (misal `composer require maatwebsite/excel`).
  - Pastikan kredensial Sandbox `MIDTRANS_MERCHANT_ID`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_SERVER_KEY` terisi di `.env` saat uji integrasi Snap.
- **Services, Exports & Policy**:
  - `app/Services/FeeBillingService.php`: generate tagihan massal (`total_amount` dari `fee_groups.amount`, hanya mahasiswa `Aktif`), validasi cicilan dengan `DB::transaction()` + `lockForUpdate()`, maksimal 1 transaksi `Tertunda` aktif, batalkan transaksi `Tertunda`, verifikasi manual Operator/Admin (`verified_by`, `paid_at`).
  - `app/Services/MidtransService.php`: buat Snap Token, verifikasi signature SHA-512 memakai `hash_equals()`, cek `gross_amount` & `fraud_status` (`capture`), dan cek status API server-to-server.
  - `app/Services/PdfExportService.php` (`isRemoteEnabled = false`, template `resources/views/pdf/layout.blade.php` & `receipt.blade.php`).
  - `app/Services/CsvExportService.php` & `app/Exports/FeeRecapExport.php` (sanitasi sel berawalan `=`, `+`, `-`, `@`, `\t`, `\r` dengan prefix `'`).
  - `app/Policies/FeePolicy.php`.
- **Controllers & Frontend**:
  - `Webhooks/MidtransWebhookController.php` (route `/webhooks/midtrans`, idempotent).
  - `Admin/FeeController`, `Operator/FeeController`, `Student/FeeController` (`throttle:10,1` pada inisiasi pembayaran).
  - `hooks/useMidtransSnap.js`, `Components/domain/{FeeSummaryCard,FeeInstallmentHistory}.jsx`, `Pages/{Admin,Operator,Student}/Fees/...`.
- **Verifikasi**: Pest test generate tagihan massal, race-condition/batas cicilan, minimal DP, 1 transaksi `Tertunda` aktif, webhook signature invalid/valid/idempotent/fraud challenge, verifikasi manual, sanitasi CSV Formula Injection, dan unduh kwitansi PDF.

---

### Tahap 3 — Pengajuan KRS Mahasiswa, Persetujuan Operator & Kartu KRS PDF
**Tujuan:** Menyelesaikan alur pengisian dan persetujuan KRS dengan gerbang cicilan UKT dan penguncian kuota jadwal.

- **Service & Policy**:
  - `app/Services/StudyPlanService.php`:
    - Cek gerbang `can_take_krs` (`Aktif`, `is_krs_open = true`, cicilan ke-1 `Sukses`).
    - Cek duplikasi mata kuliah, bentrok jadwal terpilih, batas SKS (default 24 atau dinamis dari IPS semester lalu), dan ketersediaan kuota.
    - Saat `Approve` oleh Operator: jalankan `DB::transaction()` + `Schedule::whereIn(...)->lockForUpdate()`, simpan `reviewed_by` & `reviewed_at`.
  - `app/Policies/StudyPlanPolicy.php`.
- **Backend & Frontend**:
  - `Student/StudyPlanController`, `Operator/StudyPlanController`, `Admin/StudyPlanController`, serta cetak Kartu KRS PDF (`resources/views/pdf/krs.blade.php`).
  - `Components/domain/KrsScheduleTable.jsx` (hitung SKS & peringatan bentrok real-time), `Pages/Student/StudyPlans/`, `Pages/Operator/StudyPlans/` (`RejectKrsModal.jsx`), `Pages/Admin/StudyPlans/`.
- **Verifikasi**: Pest test blokir KRS saat DP belum `Sukses` atau `is_krs_open = false`, blokir edit setelah `Approve`, bentrok jadwal, batas SKS, kuota penuh saat `Approve`, serta anti-IDOR Operator lintas prodi & Student lintas akun.

---

### Tahap 4A — Presensi Perkuliahan (Dosen & Mahasiswa)
**Tujuan:** Pencatatan kehadiran per pertemuan pada jadwal kuliah yang KRS-nya disetujui.

- **Policy, Controller & Export**:
  - `app/Policies/AttendancePolicy.php` (Dosen hanya jadwal `teacher_id` miliknya; Student hanya miliknya).
  - `Teacher/AttendanceController` (upsert per `schedule_id`, `student_id`, `section`; hanya peserta KRS `Approve`).
  - `Student/AttendanceController` (rekap kehadiran & persentase per mata kuliah).
  - `app/Exports/AttendanceExport.php` + PDF rekap presensi.
- **Frontend**:
  - `Pages/Teacher/Attendances/{Index,Manage}.jsx` (tombol cepat *"Tandai Semua Hadir"*).
  - `Pages/Student/Attendances/Index.jsx`.
- **Verifikasi**: Pest test penolakan input presensi oleh dosen lain (`403`), penolakan mahasiswa yang belum `Approve` di jadwal tersebut, dan sanitasi export CSV.

---

### Tahap 4B — Penilaian Dinamis, Finalisasi Nilai, KHS/IPK & Dashboard Dosen/Mahasiswa
**Tujuan:** Melengkapi siklus akademik hingga penilaian dinamis, penguncian nilai, KHS/IPK, dan dashboard operasional Dosen & Mahasiswa.

- **Services & Policies**:
  - `app/Services/GradingConfigResolver.php`: hirarki resolusi bobot (`Course` -> `Department` -> `Global`) dan skala huruf (`Department` -> `Global`).
  - `app/Services/StudyResultService.php`: hitung rata-rata kategori, integrasi presensi opsional, nilai akhir `round(..., 2)`, konversi ke `grade_scales`, hitung IPS & IPK (nilai terbaik untuk mata kuliah mengulang), finalisasi `is_locked = true`.
  - `app/Policies/GradePolicy.php` (tolak edit jika `is_locked = true` atau `is_grade_open = false`; buka kunci hanya Admin/Operator dengan audit log).
  - `app/Services/TeacherDashboardService.php` & `app/Services/StudentDashboardService.php`.
- **Backend & Frontend**:
  - `Teacher/{DashboardController,GradeController}`, `Student/{DashboardController,StudyResultController}`.
  - Tegakkan gerbang `can_view_khs` (`remaining_amount == 0`) pada detail & unduh KHS/Transkrip PDF (`resources/views/pdf/khs.blade.php`).
  - `app/Exports/GradeRecapExport.php`.
  - `Pages/Teacher/{Dashboard,Grades/{Index,Manage},GradingConfigs/Index}.jsx`, `Pages/Student/{Dashboard,StudyResults/{Index,Show}}.jsx`.
- **Verifikasi**: Unit test `GradingConfigResolver` & `StudyResultService`; Feature test penguncian nilai `is_locked`, gerbang pelunasan UKT 100% sebelum buka/cetak KHS, dan dashboard Dosen/Mahasiswa.

---

### Tahap 5 — Pengujian Keamanan Menyeluruh, Audit & Kesiapan Rilis
**Tujuan:** Memastikan seluruh kontrol keamanan, validasi, performa, dan kualitas UI siap produksi.

- **Suite Pengujian Keamanan (`tests/Feature/Security/`)**:
  - Implementasikan dan verifikasi seluruh **17+ skenario checklist** di [`02-SECURITY.md`](../02-technical/02-SECURITY.md#8-rencana-pengujian-keamanan-security-test-checklist--pest).
  - Lengkapi unit test seluruh `app/Services/` di `tests/Unit/Services/`.
- **Audit & Optimasi**:
  - Jalankan `composer audit` dan `npm audit` untuk memeriksa kerentanan dependensi.
  - Verifikasi mode produksi (`APP_DEBUG=false`, `SESSION_ENCRYPT=true`, `SESSION_SECURE_COOKIE=true`, `TrustProxies` jika di balik reverse proxy).
  - Uji responsivitas mobile/desktop, render PDF (`krs`, `khs`, `receipt`), Skeleton loading, dan build final `npm run build` + `php artisan test`.
