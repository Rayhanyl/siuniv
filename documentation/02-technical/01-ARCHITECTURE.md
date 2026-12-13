# Dokumentasi Struktur Folder & Modularisasi Kode — AKADEMA (SIUNIV)

**Versi Dokumen:** 1.2 (Final Locked)  
**Tanggal:** 13 Desember 2026  
**Referensi:** [PRD.md](../01-product/PRD.md) (v1.5), [02-SECURITY.md](./02-SECURITY.md) (v1.4), [03-VALIDATION.md](./03-VALIDATION.md) (v1.2), [04-DATABASE.md](./04-DATABASE.md) (v1.0), [DESIGN.MD](./DESIGN.MD) (v1.0)  

---

## 1. Prinsip Dasar Modularisasi (Anti-God-File)

Agar kode tetap rapi, ringkas, mudah dibaca, dan mudah di-maintain saat tim atau fitur berkembang:

1. **Batas Ukuran File yang Sehat**:
   - **Controller (`app/Http/Controllers/`)**: *Thin Controller* (target $\le 150–200$ baris). Hanya menerima `FormRequest`, memanggil `Policy`/`Service`, dan mengembalikan `Inertia::render(...)` atau `redirect()->with(...)`.
   - **Service / Action (`app/Services/`)**: Seluruh logika bisnis kompleks (cicilan UKT, integrasi Midtrans, validasi bentrok jadwal, kalkulasi KRS/kuota, resolusi konfigurasi bobot/skala nilai, hitung IPS/IPK, export CSV) diletakkan di Service terpisah agar dapat diuji unit/feature test dan dipakai lintas role (`Admin` & `Operator`).
   - **Halaman React (`resources/views/
├── app.blade.php               # Root template Inertia
└── pdf/                        # Template Blade khusus render DomPDF (isRemoteEnabled = false)
    ├── layout.blade.php        # Kop universitas & styling A4 PDF
    ├── khs.blade.php           # KHS & Transkrip Nilai (.pdf)
    ├── krs.blade.php           # Kartu Rencana Studi (.pdf)
    └── receipt.blade.php       # Kwitansi Pembayaran / Cicilan UKT (.pdf)

resources/js/Pages/`)**: Target $\le 200–250$ baris per file. Jangan menumpuk tabel, filter, modal, dan form dalam satu file; pecah ke `Partials/`, `Components/shared/`, atau `Components/domain/`.
2. **Reuse Form (`Create` + `Edit`) & Shared Modul Lintas Role (`Admin` + `Operator`)**:
   - Form fields yang sama antara Create dan Edit diekstrak ke `Partials/<Entity>Form.jsx` agar tidak ada duplikasi kode JSX maupun logika validasi.
   - Modul yang dipakai bersama oleh **Admin** dan **Operator** (`Student`, `Teacher`, `Classroom`, `Course`, `Schedule`, `Fee`, `StudyPlan`, `GradingConfig`) menempatkan komponen form/tabelnya di `Components/domain/` dengan prop `routePrefix` (`"admin"` | `"operator"`) dan `lockedScope` (terkunci prodi untuk Operator), sehingga tidak menduplikasi JSX di `Pages/Admin/` dan `Pages/Operator/`.
3. **Pecah Route per Role**:
   - `bootstrap/
└── app.php                     # Registrasi alias middleware (active, password.changed, role), TrustProxies, CSRF except (/webhooks/midtrans), & Inertia Error rendering (403/404/500)

config/
├── filesystems.php             # Disk 'public' untuk aset publik & 'local' untuk privat
└── midtrans.php                # merchant_id, client_key, server_key, is_production, snap_url

routes/web.php` tidak boleh membengkak ratusan baris; route dipecah ke file terpisah per konteks (`public.php`, `admin.php`, `operator.php`, `teacher.php`, `student.php`, `webhook.php`).

---

## 2. Struktur Folder Backend (`app/`, `bootstrap/
└── app.php                     # Registrasi alias middleware (active, password.changed, role), TrustProxies, CSRF except (/webhooks/midtrans), & Inertia Error rendering (403/404/500)

config/
├── filesystems.php             # Disk 'public' untuk aset publik & 'local' untuk privat
└── midtrans.php                # merchant_id, client_key, server_key, is_production, snap_url

routes/`, `database/`, `tests/`)

```text
bootstrap/
└── app.php                     # Registrasi alias middleware (active, password.changed, role), TrustProxies, CSRF except (/webhooks/midtrans), & Inertia Error rendering (403/404/500)

config/
├── filesystems.php             # Disk 'public' untuk aset publik & 'local' untuk privat
└── midtrans.php                # merchant_id, client_key, server_key, is_production, snap_url

routes/
├── web.php                     # Entrypoint: include file route per konteks + /dashboard & /profile
├── auth.php                    # Login, Reset/Forgot Password, Email Verification (/register dinonaktifkan)
├── public.php                  # Landing page (/, /tentang, /program-studi, /pmb, /artikel, /kontak)
├── admin.php                   # Prefix /admin, middleware: auth, active, password.changed, role:Admin
├── operator.php                # Prefix /operator, middleware: auth, active, password.changed, role:Operator
├── teacher.php                 # Prefix /teacher, middleware: auth, active, password.changed, role:Teacher
├── student.php                 # Prefix /student, middleware: auth, active, password.changed, role:Student
└── webhook.php                 # /webhooks/midtrans (non-auth, dikecualikan CSRF)

app/
├── Enums/
│   ├── AcademicYearSemester.php
│   ├── ArticleCategory.php     # Berita, Pengumuman, Prestasi, Beasiswa
│   ├── ArticleStatus.php       # Draft, Published
│   ├── FaqCategory.php         # Umum, PMB, Akademik, UKT
│   ├── FeeInvoiceStatus.php    # Belum Bayar, Dicicil, Lunas
│   ├── FeeStatus.php           # Tertunda, Sukses, Gagal (status transaksi cicilan)
│   ├── GradingScope.php        # global, department, course
│   ├── MessageType.php
│   ├── ScheduleDay.php
│   ├── StudentStatus.php       # Aktif, Cuti, Lulus, Non-Aktif
│   └── StudyPlanStatus.php     # Pending, Approve, Reject
├── Exports/                    # Kelas Maatwebsite Excel (.xlsx/.csv) dengan sanitasi anti-Formula Injection
│   ├── AttendanceExport.php
│   ├── FeeRecapExport.php
│   └── GradeRecapExport.php
├── Helpers/
│   └── helpers.php             # flashMessage, signatureMidtrans, activeAcademicYear, formatRupiah
├── Traits/
│   ├── AppliesTableQuery.php   # Search, whitelist sort column/direction, clamp per_page (maks 100)
│   ├── HasAcademicScope.php    # Helper scope otomatis faculty_id & department_id untuk Operator
│   └── Hasfile.php             # Upload/update/delete file eksplisit di disk 'public'
├── Models/                     # 1 file per tabel, $fillable eksplisit, relasi Eloquent & SoftDeletes
├── Policies/                   # Lapisan otorisasi anti-IDOR (Scope Operator, Teacher, Student)
│   ├── AttendancePolicy.php
│   ├── ClassroomPolicy.php
│   ├── CoursePolicy.php
│   ├── FeePolicy.php
│   ├── GradePolicy.php
│   ├── GradingConfigPolicy.php
│   ├── SchedulePolicy.php
│   ├── StudentPolicy.php
│   ├── StudyPlanPolicy.php
│   └── TeacherPolicy.php
├── Services/                   # Logika bisnis terisolasi & testable
│   ├── CsvExportService.php    # Helper sanitasi & wrapper ekspor CSV/XLSX (delegasi ke app/Exports/)
│   ├── FeeBillingService.php   # Generate UKT massal, validasi cicilan, lockForUpdate, verifikasi manual
│   ├── GradingConfigResolver.php # Resolusi hirarki bobot (Course->Dept->Global) & skala (Dept->Global)
│   ├── MidtransService.php     # Generate Snap Token, cek signature hash_equals, status API, fraud_status
│   ├── PdfExportService.php    # Render & stream/download PDF (KRS, KHS/Transkrip, Kwitansi UKT) via DomPDF
│   ├── ScheduleConflictService.php # Cek bentrok 3 arah (kelas, dosen, ruang)
│   ├── StudentPromotionService.php # Naik semester massal (DB transaction)
│   ├── StudyPlanService.php    # Cek syarat DP/is_krs_open, SKS, bentrok, approve + lockForUpdate kuota
│   └── StudyResultService.php  # Hitung nilai akhir, round(2), konversi skala huruf, IPS & IPK
└── Http/
    ├── Middleware/
    │   ├── EnsurePasswordChanged.php # Paksa ganti password awal jika must_change_password = true
    │   ├── EnsureUserIsActive.php    # Auto-logout jika akun Non-Aktif / SoftDeleted
    │   ├── HandleInertiaRequests.php # Shared props aman, ringkas & kondisional per konteks (cache profil publik, checkFee khusus Student)
    │   ├── NoCacheAuthenticated.php  # Cache-Control: no-store untuk halaman terotentikasi
    │   └── SecurityHeaders.php       # X-Frame-Options, nosniff, Referrer-Policy, HSTS
    ├── Resources/              # Transformasi JSON/Inertia props agar rapi & tidak bocor field sensitif
    │   ├── UserSingleResource.php
    │   ├── FeeResource.php
    │   ├── ScheduleResource.php
    │   └── StudyPlanResource.php
    ├── Requests/               # FormRequest terorganisir sesuai namespace Controller
    │   ├── Auth/
    │   ├── Public/
    │   ├── Admin/
    │   ├── Operator/
    │   ├── Teacher/
    │   └── Student/
    └── Controllers/            # Thin controllers terpisah per role/konteks
        ├── Auth/
        ├── ProfileController.php
        ├── DashboardRedirectController.php # Redirect /dashboard ke dashboard sesuai role
        ├── Public/
        │   ├── AdmissionController.php
        │   ├── ArticleController.php
        │   ├── ContactController.php
        │   ├── HomeController.php
        │   └── ProgramController.php
        ├── Admin/
        │   ├── AcademicYearController.php
        │   ├── ArticleController.php
        │   ├── ClassroomController.php
        │   ├── ContactMessageController.php
        │   ├── CourseController.php
        │   ├── DashboardController.php
        │   ├── DepartmentController.php
        │   ├── FacultyController.php
        │   ├── FaqController.php
        │   ├── FeeController.php
        │   ├── FeeGroupController.php
        │   ├── FeeSettingController.php
        │   ├── GradingConfigController.php
        │   ├── OperatorController.php
        │   ├── ScheduleController.php
        │   ├── StudentController.php
        │   ├── StudyPlanController.php
        │   ├── TeacherController.php
        │   ├── TestimonialController.php
        │   └── UniversityProfileController.php
        ├── Operator/
        │   ├── ClassroomController.php
        │   ├── CourseController.php
        │   ├── DashboardController.php
        │   ├── FeeController.php
        │   ├── GradingConfigController.php
        │   ├── ScheduleController.php
        │   ├── StudentController.php
        │   ├── StudyPlanController.php
        │   └── TeacherController.php
        ├── Teacher/
        │   ├── AttendanceController.php
        │   ├── DashboardController.php
        │   ├── GradeController.php
        │   ├── GradingConfigController.php
        │   └── ScheduleController.php
        ├── Student/
        │   ├── AttendanceController.php
        │   ├── DashboardController.php
        │   ├── FeeController.php
        │   ├── ScheduleController.php
        │   ├── StudyPlanController.php
        │   └── StudyResultController.php
        └── Webhooks/
            └── MidtransWebhookController.php

database/
├── migrations/
├── factories/
└── seeders/
    ├── RoleSeeder.php
    ├── DemoUserSeeder.php
    ├── MasterAcademicSeeder.php
    ├── GradingDefaultSeeder.php
    ├── FeeSettingSeeder.php
    ├── LandingPageSeeder.php
    └── DatabaseSeeder.php

tests/
├── Unit/
│   └── Services/               # Unit test kalkulasi IPK/IPS, resolusi bobot/skala, bentrok 3 arah, validasi cicilan, signature Midtrans
└── Feature/
    ├── Auth/
    ├── Security/               # 17+ skenario checklist dari 02-SECURITY.md
    ├── Admin/
    ├── Operator/
    ├── Teacher/
    ├── Student/
    └── Public/
```

---

## 3. Struktur Folder Frontend (`resources/views/
├── app.blade.php               # Root template Inertia
└── pdf/                        # Template Blade khusus render DomPDF (isRemoteEnabled = false)
    ├── layout.blade.php        # Kop universitas & styling A4 PDF
    ├── khs.blade.php           # KHS & Transkrip Nilai (.pdf)
    ├── krs.blade.php           # Kartu Rencana Studi (.pdf)
    └── receipt.blade.php       # Kwitansi Pembayaran / Cicilan UKT (.pdf)

resources/js/`)

```text
resources/views/
├── app.blade.php               # Root template Inertia
└── pdf/                        # Template Blade khusus render DomPDF (isRemoteEnabled = false)
    ├── layout.blade.php        # Kop universitas & styling A4 PDF
    ├── khs.blade.php           # KHS & Transkrip Nilai (.pdf)
    ├── krs.blade.php           # Kartu Rencana Studi (.pdf)
    └── receipt.blade.php       # Kwitansi Pembayaran / Cicilan UKT (.pdf)

resources/js/
├── app.jsx
├── ssr.jsx
├── bootstrap.js
├── lib/
│   ├── brand.js                # Identitas merek AKADEMA (name, subtitle, tagline, description)
│   ├── utils.js                # Helper shadcn cn()
│   ├── formatters.js           # formatRupiah(), formatDateID(), formatNumberID(), storageUrl(), getInitials()
│   ├── navigation.js           # Konfigurasi menu sidebar per role (Admin, Operator, Teacher, Student)
│   └── validators.js           # validateImageFile(), hasTimeConflict(), sumWeights(), checkScaleGaps()
├── hooks/
│   ├── use-toast.js
│   ├── useInertiaLoading.js    # Tracking navigasi GET Inertia untuk Skeleton loading (SSR-safe)
│   ├── useTableFilters.js      # Kelola state search, sort, filter, per_page via Inertia router.get
│   └── useMidtransSnap.js      # Load Snap JS SDK & trigger window.snap.pay(snapToken)
├── Layouts/
│   ├── GuestLayout.jsx         # Layout form Auth split-screen (Login, Reset Password, ForceChangePassword)
│   ├── PublicLayout.jsx        # Navbar publik + Footer dinamis profil kampus + LandingSkeleton
│   ├── AuthenticatedLayout.jsx # Shell utama portal SIAKAD (Sidebar, Topbar, Flash Toast, Skeleton)
│   └── Partials/
│       ├── PublicNavbar.jsx
│       ├── PublicFooter.jsx
│       ├── AppSidebar.jsx      # Render menu dari lib/navigation.js berdasarkan auth.user.role_name
│       └── AppTopbar.jsx
├── Components/
│   ├── ui/                     # Komponen shadcn/ui murni + skeleton.jsx
│   ├── shared/                 # Komponen UI reusable lintas modul
│   │   ├── ConfirmDialog.jsx   # Wrapper AlertDialog untuk aksi hapus/approve/reject/finalize
│   │   ├── DataTable.jsx       # Tabel generic dengan kolom sortable & empty state otomatis
│   │   ├── DataTablePagination.jsx
│   │   ├── DataTableToolbar.jsx
│   │   ├── EmptyState.jsx
│   │   ├── ImageUploadField.jsx # Input gambar dengan validasi client + preview
│   │   ├── PageHeader.jsx
│   │   ├── PageSkeletons.jsx   # DashboardSkeleton, TableSkeleton, FormSkeleton, AuthFormSkeleton, LandingSkeleton
│   │   ├── StatCard.jsx
│   │   └── StatusBadge.jsx     # Badge konsisten (Aktif, Cuti, Sukses, Tertunda, Approve, Reject)
│   └── domain/                 # Komponen domain akademik & form shared lintas role (Admin/Operator/Teacher/Student)
│       ├── forms/              # ClassroomModalForm.jsx, CourseForm.jsx, ScheduleForm.jsx, StudentForm.jsx, TeacherForm.jsx, PromoteStudentModal.jsx
│       ├── FeeInstallmentHistory.jsx
│       ├── FeeSummaryCard.jsx
│       ├── GradeScaleEditor.jsx
│       ├── GradeWeightEditor.jsx
│       └── KrsScheduleTable.jsx
└── Pages/
    ├── Errors/                 # 403.jsx, 404.jsx, 500.jsx + Partials/ErrorPageView.jsx (Bahasa Indonesia)
    ├── Auth/
    │   ├── ConfirmPassword.jsx
    │   ├── ForceChangePassword.jsx
    │   ├── ForgotPassword.jsx
    │   ├── Login.jsx
    │   ├── ResetPassword.jsx
    │   └── VerifyEmail.jsx
    ├── Profile/
    │   ├── Edit.jsx
    │   └── Partials/           # ProfileSummaryCard.jsx, UpdateProfileInformationForm.jsx, UpdatePasswordForm.jsx (tanpa Delete)
    ├── Public/
    │   ├── Home.jsx            # Merakit section dari Partials/
    │   ├── About.jsx
    │   ├── Admission.jsx       # Halaman /pmb
    │   ├── Contact.jsx
    │   ├── Partials/           # HeroSection, StatsSection, RectorProfileSection, FacultySection, CampusLifeSection, TestimonialSection, ArticleSection, PmbBannerSection, FaqAccordion, PublicPageBanner
    │   ├── Programs/
    │   │   ├── Index.jsx
    │   │   └── Show.jsx
    │   └── Articles/
    │       ├── Index.jsx
    │       └── Show.jsx
    ├── Admin/
    │   ├── Dashboard.jsx
    │   ├── Partials/           # AdminWelcomeBanner, AdminChartsSection, AdminFacultyBreakdown, AdminModuleDirectory, AdminRecentActivity
    │   ├── Faculties/          # Index.jsx, Create.jsx, Edit.jsx, Partials/FacultyForm.jsx
    │   ├── Departments/        # Index.jsx, Create.jsx, Edit.jsx, Partials/DepartmentForm.jsx
    │   ├── AcademicYears/      # Index.jsx, Create.jsx, Edit.jsx, Partials/AcademicYearForm.jsx
    │   ├── Classrooms/         # Index.jsx (memakai Components/domain/forms/ClassroomModalForm.jsx)
    │   ├── Courses/            # Index.jsx, Create.jsx, Edit.jsx (memakai Components/domain/forms/CourseForm.jsx)
    │   ├── FeeGroups/          # Index.jsx, Partials/FeeGroupModalForm.jsx
    │   ├── FeeSettings/        # Index.jsx, Partials/FeeSettingModalForm.jsx
    │   ├── GradingConfigs/     # Index.jsx (Tab Bobot Nilai & Skala Nilai memakai Components/domain/)
    │   ├── Operators/          # Index.jsx, Create.jsx, Edit.jsx, Partials/OperatorForm.jsx
    │   ├── Teachers/           # Index.jsx, Create.jsx, Edit.jsx (memakai Components/domain/forms/TeacherForm.jsx)
    │   ├── Students/           # Index.jsx, Create.jsx, Edit.jsx (memakai Components/domain/forms/StudentForm.jsx & PromoteStudentModal.jsx)
    │   ├── Schedules/          # Index.jsx, Create.jsx, Edit.jsx (memakai Components/domain/forms/ScheduleForm.jsx)
    │   ├── Fees/               # Index.jsx, Show.jsx, Partials/GenerateFeeModal.jsx
    │   ├── StudyPlans/         # Index.jsx, Show.jsx
    │   └── Cms/
    │       ├── UniversityProfile.jsx
    │       ├── Articles/       # Index.jsx, Create.jsx, Edit.jsx, Partials/ArticleForm.jsx
    │       ├── Testimonials/   # Index.jsx, Partials/TestimonialModalForm.jsx
    │       ├── Faqs/           # Index.jsx, Partials/FaqModalForm.jsx
    │       └── ContactMessages.jsx
    ├── Operator/
    │   ├── Dashboard.jsx
    │   ├── Teachers/           # Index.jsx, Create.jsx, Edit.jsx (memakai Components/domain/forms/TeacherForm.jsx dengan lockedScope)
    │   ├── Students/           # Index.jsx, Create.jsx, Edit.jsx (memakai Components/domain/forms/StudentForm.jsx & PromoteStudentModal.jsx)
    │   ├── Classrooms/         # Index.jsx (memakai Components/domain/forms/ClassroomModalForm.jsx)
    │   ├── Courses/            # Index.jsx, Create.jsx, Edit.jsx (memakai Components/domain/forms/CourseForm.jsx)
    │   ├── Schedules/          # Index.jsx, Create.jsx, Edit.jsx (memakai Components/domain/forms/ScheduleForm.jsx)
    │   ├── Fees/               # Index.jsx, Show.jsx, Partials/VerifyInstallmentModal.jsx
    │   ├── StudyPlans/         # Index.jsx, Show.jsx, Partials/RejectKrsModal.jsx
    │   └── GradingConfigs/     # Index.jsx
    ├── Teacher/
    │   ├── Dashboard.jsx
    │   ├── Schedules/          # Index.jsx, Show.jsx (daftar peserta KRS Approve)
    │   ├── Attendances/        # Index.jsx, Manage.jsx (input per pertemuan/section)
    │   ├── Grades/             # Index.jsx, Manage.jsx (input draft & tombol finalisasi)
    │   └── GradingConfigs/     # Index.jsx (override bobot mata kuliah diampu)
    └── Student/
        ├── Dashboard.jsx
        ├── Fees/               # Index.jsx (tagihan + modal bayar cicil/lunas + cetak kwitansi)
        ├── StudyPlans/         # Index.jsx, Create.jsx (pilih jadwal KRS + cetak kartu KRS)
        ├── Schedules/          # Index.jsx (jadwal kuliah semester berjalan)
        ├── Attendances/        # Index.jsx (rekap kehadiran per mata kuliah)
        └── StudyResults/       # Index.jsx, Show.jsx (KHS per semester, IPK, cetak KHS/transkrip)
```

---

## 4. Aturan Praktis Saat Menambah Kode Baru

1. **Jangan duplikasi logika & query antar role (`Admin` & `Operator`)**:
   - Gunakan `Service` dan `Policy` yang sama di backend (termasuk query `index`/`show` beserta filter & relasinya; Controller `Operator` cukup meneruskan `$departmentId` dari `HasAcademicScope` ke Service bersama agar tidak menulis ulang query Eloquent yang sama).
   - Di frontend, komponen form/editor yang dipakai bersama (`Components/domain/forms/*`, `GradeWeightEditor`, `GradeScaleEditor`, `FeeSummaryCard`) menerima prop `routePrefix` dan `lockedScope` agar halaman `Admin` dan `Operator` hanya menjadi wrapper tipis. Dokumen resmi (KRS, KHS, Kwitansi UKT) di-render di server via `PdfExportService` (`resources/views/pdf/*.blade.php`) dan diunduh langsung sebagai file `.pdf`.
2. **Jaga Shared Props Inertia Tetap Ringan (`HandleInertiaRequests`)**:
   - Data `university_profile` untuk header/footer di-cache (dan dibersihkan saat diupdate di CMS), sedangkan `checkFee` hanya diquery ketika user login memiliki role `Student` (menggunakan *lazy closure* agar tidak membebani halaman publik maupun role lain).
3. **Pisahkan Form Modal vs Halaman Penuh**:
   - Entitas sederhana ($\le 4–5$ field, seperti `FeeGroup`, `Classroom`, `Faq`, `FeeSetting`) gunakan Modal di `*ModalForm.jsx` agar navigasi cepat.
   - Entitas kompleks atau punya upload gambar/teks panjang (seperti `Student`, `Teacher`, `Course`, `Schedule`, `Article`, `UniversityProfile`) gunakan halaman terpisah `Create.jsx` & `Edit.jsx` dengan form shared (`*Form.jsx`).
4. **Konvensi Nama Route**:
   - Selalu gunakan prefix konsisten sesuai role (`admin.*`, `operator.*`, `teacher.*`, `student.*`, `public.*`, `webhooks.*`) sehingga pemanggilan `route(...)` via Ziggy di React selalu jelas dan tidak bertabrakan.
5. **Satu Tanggung Jawab per Komponen/Class**:
   - Jika satu halaman React atau Controller melewati ~250 baris, pecah sub-bagian UI ke `Partials/` atau pindahkan logika query/kalkulasi ke `Service`/`Hook`.
6. **Konsistensi Sistem Desain ([DESIGN.MD](./DESIGN.MD))**:
   - Setiap halaman baru wajib menggunakan token warna `navy`/`gold` & font **Poppins**, menyertakan prop `skeleton` yang sesuai (`TableSkeleton` / `FormSkeleton` / `DashboardSkeleton`), dan menghindari tombol CTA berulang dengan fungsi atau teks yang sama pada satu halaman.
