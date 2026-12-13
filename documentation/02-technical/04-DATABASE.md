# Dokumentasi Skema Database & DBML Code — AKADEMA (SIUNIV)

**Versi Dokumen:** 1.0 (Final Locked)  
**Tanggal:** 13 Desember 2026  
**Referensi:** [PRD.md](../01-product/PRD.md) (v1.5), [01-ARCHITECTURE.md](./01-ARCHITECTURE.md) (v1.2), [02-SECURITY.md](./02-SECURITY.md) (v1.4), [03-VALIDATION.md](./03-VALIDATION.md) (v1.2), [DESIGN.MD](./DESIGN.MD) (v1.0)  

---

## 1. Ringkasan Arsitektur Data

Skema database **AKADEMA (SIUNIV)** terdiri dari:
- **17 tabel inti** yang sudah ada pada migrasi awal `database/migrations/2025_*` + tabel `users` bawaan Laravel.
- **Tabel Spatie Laravel Permission** (`roles`, `permissions`, `model_has_roles`, `model_has_permissions`, `role_has_permissions`).
- **Penyesuaian kolom & `SoftDeletes`** pada tabel existing (`users`, `faculties`, `departments`, `academic_years`, `students`, `teachers`, `courses`, `schedules`, `study_plans`, `attendances`, `grades`, `study_results`, `fees`).
- **10 tabel baru** untuk mendukung:
  - Cicilan UKT & Kebijakan Termin (`fee_installments`, `fee_settings`)
  - Konfigurasi Perhitungan Nilai (`grade_weight_configs`, `grade_scales`)
  - Landing Page & CMS Universitas (`university_profiles`, `articles`, `testimonials`, `faqs`, `contact_messages`)

---

## 2. DBML Code (Siap Paste ke `dbdiagram.io`)

```dbml
Project AKADEMA {
  database_type: 'MySQL'
  Note: 'Sistem Informasi Akademik & Portal Universitas SIUNIV (AKADEMA)'
}

// ==========================================
// 1. AUTENTIKASI & RBAC (Spatie Permission)
// ==========================================

Table users {
  id bigint [pk, increment]
  name varchar(255) [not null]
  email varchar(255) [not null, unique]
  email_verified_at timestamp [null]
  password varchar(255) [not null]
  must_change_password boolean [not null, default: true, note: 'Paksa ganti password saat login pertama']
  remember_token varchar(100) [null]
  avatar varchar(255) [null]
  created_at timestamp [null]
  updated_at timestamp [null]
  deleted_at timestamp [null, note: 'SoftDeletes']
}

Table roles {
  id bigint [pk, increment]
  name varchar(255) [not null, note: 'Admin, Operator, Teacher, Student']
  guard_name varchar(255) [not null, default: 'web']
  created_at timestamp [null]
  updated_at timestamp [null]

  indexes {
    (name, guard_name) [unique]
  }
}

Table model_has_roles {
  role_id bigint [not null, ref: > roles.id]
  model_type varchar(255) [not null]
  model_id bigint [not null]

  indexes {
    (role_id, model_id, model_type) [pk]
  }
}

// ==========================================
// 2. MASTER DATA ORGANISASI & AKADEMIK
// ==========================================

Table faculties {
  id bigint [pk, increment]
  name varchar(255) [not null]
  code varchar(255) [not null, unique]
  logo varchar(255) [null]
  slug varchar(255) [not null, unique]
  description text [null, note: 'Tambahan: deskripsi publik landing page']
  created_at timestamp [null]
  updated_at timestamp [null]
}

Table departments {
  id bigint [pk, increment]
  faculty_id bigint [not null, ref: > faculties.id]
  name varchar(255) [not null]
  code varchar(255) [not null, unique]
  slug varchar(255) [not null, unique]
  degree varchar(10) [not null, default: 'S1', note: 'Tambahan: D3, S1, S2, S3']
  accreditation varchar(50) [null, note: 'Tambahan: Unggul, Baik Sekali, A, B']
  description text [null, note: 'Tambahan: deskripsi halaman detail prodi']
  created_at timestamp [null]
  updated_at timestamp [null]
}

Table academic_years {
  id bigint [pk, increment]
  name varchar(255) [not null, note: 'Contoh: 2026/2027']
  slug varchar(255) [null, unique]
  start_date date [not null]
  end_date date [not null]
  semester varchar(255) [not null, default: 'Ganjil', note: 'Ganjil | Genap']
  is_active boolean [not null, default: false]
  is_krs_open boolean [not null, default: false, note: 'Tambahan: gerbang buka/tutup KRS']
  is_grade_open boolean [not null, default: false, note: 'Tambahan: gerbang buka/tutup input nilai']
  created_at timestamp [null]
  updated_at timestamp [null]

  indexes {
    (name, semester) [unique]
  }
}

Table classrooms {
  id bigint [pk, increment]
  faculty_id bigint [not null, ref: > faculties.id]
  department_id bigint [not null, ref: > departments.id]
  academic_year_id bigint [not null, ref: > academic_years.id]
  name varchar(255) [not null, note: 'Contoh: TI-1A']
  slug varchar(255) [not null, unique]
  created_at timestamp [null]
  updated_at timestamp [null]

  indexes {
    (department_id, academic_year_id, name) [unique]
  }
}

Table fee_groups {
  id bigint [pk, increment]
  group int [not null, unique, default: 1]
  amount int [not null]
  created_at timestamp [null]
  updated_at timestamp [null]
}

// ==========================================
// 3. CIVITAS AKADEMIKA & OPERATOR
// ==========================================

Table operators {
  id bigint [pk, increment]
  user_id bigint [not null, unique, ref: - users.id]
  faculty_id bigint [not null, ref: > faculties.id]
  department_id bigint [not null, ref: > departments.id]
  employee_number varchar(255) [not null, unique]
  created_at timestamp [null]
  updated_at timestamp [null]
}

Table teachers {
  id bigint [pk, increment]
  user_id bigint [not null, unique, ref: - users.id]
  faculty_id bigint [not null, ref: > faculties.id]
  department_id bigint [not null, ref: > departments.id]
  teacher_number varchar(255) [not null, unique]
  academic_title varchar(255) [null]
  created_at timestamp [null]
  updated_at timestamp [null]
  deleted_at timestamp [null, note: 'Tambahan: SoftDeletes']
}

Table students {
  id bigint [pk, increment]
  user_id bigint [not null, unique, ref: - users.id]
  faculty_id bigint [not null, ref: > faculties.id]
  department_id bigint [not null, ref: > departments.id]
  classroom_id bigint [null, ref: > classrooms.id]
  fee_group_id bigint [null, ref: > fee_groups.id]
  student_number varchar(255) [not null, unique]
  semester int [not null, default: 1]
  batch year [not null]
  status varchar(30) [not null, default: 'Aktif', note: 'Tambahan: Aktif | Cuti | Lulus | Non-Aktif']
  created_at timestamp [null]
  updated_at timestamp [null]
  deleted_at timestamp [null, note: 'Tambahan: SoftDeletes']
}

// ==========================================
// 4. KURIKULUM, JADWAL & KRS
// ==========================================

Table courses {
  id bigint [pk, increment]
  faculty_id bigint [not null, ref: > faculties.id]
  department_id bigint [not null, ref: > departments.id]
  teacher_id bigint [null, ref: > teachers.id, note: 'Diubah nullable: koordinator mata kuliah']
  academic_year_id bigint [null, ref: > academic_years.id]
  code varchar(255) [not null, unique]
  name varchar(255) [not null]
  credit int [not null]
  semester int [not null]
  created_at timestamp [null]
  updated_at timestamp [null]
}

Table schedules {
  id bigint [pk, increment]
  faculty_id bigint [not null, ref: > faculties.id]
  department_id bigint [not null, ref: > departments.id]
  course_id bigint [not null, ref: > courses.id]
  teacher_id bigint [not null, ref: > teachers.id, note: 'Tambahan: dosen pengampu kelas jadwal']
  classroom_id bigint [not null, ref: > classrooms.id]
  academic_year_id bigint [not null, ref: > academic_years.id]
  room varchar(100) [not null, default: 'Daring', note: 'Tambahan: ruang fisik/Daring']
  start_time time [not null]
  end_time time [not null]
  day_of_week varchar(255) [not null, note: 'Senin..Minggu']
  quota int [not null, default: 0]
  created_at timestamp [null]
  updated_at timestamp [null]
}

Table study_plans {
  id bigint [pk, increment]
  student_id bigint [not null, ref: > students.id]
  academic_year_id bigint [not null, ref: > academic_years.id]
  status varchar(255) [not null, default: 'Pending', note: 'Pending | Approve | Reject']
  notes varchar(255) [null]
  semester int [not null, default: 1]
  reviewed_by bigint [null, ref: > users.id, note: 'Tambahan: Operator yang review']
  reviewed_at timestamp [null, note: 'Tambahan: waktu review']
  created_at timestamp [null]
  updated_at timestamp [null]
  deleted_at timestamp [null, note: 'Tambahan: SoftDeletes']

  indexes {
    (student_id, academic_year_id, semester) [unique]
  }
}

Table study_plan_schedule {
  id bigint [pk, increment]
  study_plan_id bigint [not null, ref: > study_plans.id]
  schedule_id bigint [not null, ref: > schedules.id]
  created_at timestamp [null]
  updated_at timestamp [null]

  indexes {
    (study_plan_id, schedule_id) [unique]
  }
}

// ==========================================
// 5. PRESENSI, PENILAIAN & KHS
// ==========================================

Table attendances {
  id bigint [pk, increment]
  academic_year_id bigint [not null, ref: > academic_years.id, note: 'Tambahan konteks tahun akademik']
  schedule_id bigint [not null, ref: > schedules.id, note: 'Tambahan konteks jadwal spesifik']
  course_id bigint [not null, ref: > courses.id]
  student_id bigint [not null, ref: > students.id]
  classroom_id bigint [not null, ref: > classrooms.id]
  status boolean [not null]
  section int [not null, default: 1]
  created_at timestamp [null]
  updated_at timestamp [null]

  indexes {
    (schedule_id, student_id, section) [unique]
  }
}

Table grades {
  id bigint [pk, increment]
  academic_year_id bigint [not null, ref: > academic_years.id, note: 'Tambahan konteks tahun akademik']
  schedule_id bigint [not null, ref: > schedules.id, note: 'Tambahan konteks jadwal spesifik']
  course_id bigint [not null, ref: > courses.id]
  student_id bigint [not null, ref: > students.id]
  classroom_id bigint [not null, ref: > classrooms.id]
  grade decimal(5,2) [not null, default: 0]
  section int [null]
  category varchar(255) [not null]
  is_locked boolean [not null, default: false, note: 'Tambahan: terkunci setelah finalisasi']
  created_at timestamp [null]
  updated_at timestamp [null]
}

Table grade_weight_configs {
  id bigint [pk, increment]
  scope_type varchar(20) [not null, note: 'global | department | course']
  department_id bigint [null, ref: > departments.id]
  course_id bigint [null, ref: > courses.id]
  academic_year_id bigint [null, ref: > academic_years.id]
  components json [not null, note: 'Array [{category, weight}] dengan total wajib 100']
  created_at timestamp [null]
  updated_at timestamp [null]
}

Table grade_scales {
  id bigint [pk, increment]
  scope_type varchar(20) [not null, note: 'global | department']
  department_id bigint [null, ref: > departments.id]
  letter char(2) [not null]
  min_score decimal(5,2) [not null]
  max_score decimal(5,2) [not null]
  weight_of_value decimal(5,2) [not null]
  is_passing boolean [not null, default: true]
  created_at timestamp [null]
  updated_at timestamp [null]
}

Table study_results {
  id bigint [pk, increment]
  student_id bigint [not null, ref: > students.id]
  academic_year_id bigint [not null, ref: > academic_years.id]
  semester int [not null, default: 1]
  gpa double(5,2) [not null, default: 0, note: 'IPS semester bersangkutan']
  created_at timestamp [null]
  updated_at timestamp [null]
  deleted_at timestamp [null, note: 'Tambahan: SoftDeletes']

  indexes {
    (student_id, academic_year_id, semester) [unique]
  }
}

Table study_result_grades {
  id bigint [pk, increment]
  study_result_id bigint [not null, ref: > study_results.id]
  course_id bigint [not null, ref: > courses.id]
  letter char(2) [not null]
  weight_of_value double(5,2) [not null, default: 0]
  grade double(5,2) [not null]
  created_at timestamp [null]
  updated_at timestamp [null]

  indexes {
    (study_result_id, course_id) [unique]
  }
}

// ==========================================
// 6. KEUANGAN & CICILAN UKT
// ==========================================

Table fee_settings {
  id bigint [pk, increment]
  academic_year_id bigint [null, ref: > academic_years.id]
  department_id bigint [null, ref: > departments.id]
  allow_installment boolean [not null, default: true]
  max_installments int [not null, default: 2]
  min_first_installment_percent int [not null, default: 50]
  min_installment_amount int [not null, default: 500000]
  created_at timestamp [null]
  updated_at timestamp [null]

  indexes {
    (academic_year_id, department_id) [unique]
  }
}

Table fees {
  id bigint [pk, increment]
  fee_code varchar(255) [not null, unique]
  student_id bigint [not null, ref: > students.id]
  fee_group_id bigint [not null, ref: > fee_groups.id]
  academic_year_id bigint [not null, ref: > academic_years.id]
  semester int [not null]
  total_amount int [not null, note: 'Tambahan: snapshot nominal UKT dari fee_groups.amount']
  paid_amount int [not null, default: 0, note: 'Tambahan: akumulasi cicilan Sukses']
  remaining_amount int [not null, note: 'Tambahan: total_amount - paid_amount']
  status varchar(255) [not null, default: 'Belum Bayar', note: 'Belum Bayar | Dicicil | Lunas']
  created_at timestamp [null]
  updated_at timestamp [null]
  deleted_at timestamp [null, note: 'Tambahan: SoftDeletes']

  indexes {
    (student_id, academic_year_id, semester) [unique]
  }
}

Table fee_installments {
  id bigint [pk, increment]
  fee_id bigint [not null, ref: > fees.id]
  installment_number int [not null, note: 'Termin ke-1, ke-2, dst']
  order_id varchar(255) [not null, unique, note: 'Order ID unik Midtrans']
  amount int [not null]
  status varchar(30) [not null, default: 'Tertunda', note: 'Tertunda | Sukses | Gagal']
  payment_method varchar(30) [not null, default: 'midtrans', note: 'midtrans | manual']
  snap_token varchar(255) [null, note: 'Disembunyikan di Model $hidden']
  paid_at timestamp [null]
  verified_by bigint [null, ref: > users.id, note: 'Admin/Operator yang verifikasi manual']
  created_at timestamp [null]
  updated_at timestamp [null]
}

// ==========================================
// 7. LANDING PAGE & CMS UNIVERSITAS
// ==========================================

Table university_profiles {
  id bigint [pk, increment]
  university_name varchar(255) [not null]
  tagline varchar(255) [null]
  accreditation varchar(100) [null]
  logo varchar(255) [null]
  hero_image varchar(255) [null]
  rector_name varchar(255) [null]
  rector_photo varchar(255) [null]
  rector_message text [null]
  history text [null]
  vision text [null]
  mission text [null]
  facilities text [null]
  pmb_description text [null]
  pmb_schedule text [null]
  pmb_requirements text [null]
  email varchar(150) [null]
  phone varchar(100) [null]
  whatsapp varchar(100) [null]
  service_hours varchar(100) [null]
  address varchar(500) [null]
  maps_embed_url varchar(500) [null]
  instagram_url varchar(500) [null]
  youtube_url varchar(500) [null]
  website_url varchar(500) [null]
  created_at timestamp [null]
  updated_at timestamp [null]
}

Table articles {
  id bigint [pk, increment]
  user_id bigint [not null, ref: > users.id]
  title varchar(255) [not null]
  slug varchar(255) [not null, unique]
  category varchar(50) [not null, note: 'Berita | Pengumuman | Prestasi | Beasiswa']
  thumbnail varchar(255) [null]
  excerpt varchar(500) [not null]
  content longtext [not null]
  status varchar(30) [not null, default: 'Draft', note: 'Draft | Published']
  published_at timestamp [null]
  created_at timestamp [null]
  updated_at timestamp [null]
}

Table testimonials {
  id bigint [pk, increment]
  name varchar(120) [not null]
  role_or_batch varchar(120) [not null]
  department_name varchar(120) [not null]
  quote text [not null]
  photo varchar(255) [null]
  is_active boolean [not null, default: true]
  sort_order int [not null, default: 0]
  created_at timestamp [null]
  updated_at timestamp [null]
}

Table faqs {
  id bigint [pk, increment]
  question varchar(255) [not null]
  answer text [not null]
  category varchar(50) [not null, default: 'Umum', note: 'Umum | PMB | Akademik | UKT']
  is_active boolean [not null, default: true]
  sort_order int [not null, default: 0]
  created_at timestamp [null]
  updated_at timestamp [null]
}

Table contact_messages {
  id bigint [pk, increment]
  name varchar(100) [not null]
  email varchar(150) [not null]
  subject varchar(150) [not null]
  message text [not null]
  is_read boolean [not null, default: false]
  created_at timestamp [null]
  updated_at timestamp [null]
}
```

---

## 3. Diagram Relasi Inti (Mermaid ERD)

```mermaid
erDiagram
    users ||--o| students : "has one"
    users ||--o| teachers : "has one"
    users ||--o| operators : "has one"
    users ||--o{ articles : "authors"

    faculties ||--o{ departments : "contains"
    departments ||--o{ classrooms : "has"
    departments ||--o{ courses : "offers"
    departments ||--o{ students : "enrolls"
    departments ||--o{ teachers : "employs"
    departments ||--o{ operators : "managed by"

    academic_years ||--o{ classrooms : "scoped to"
    academic_years ||--o{ schedules : "active in"
    academic_years ||--o{ fees : "billed in"
    academic_years ||--o{ study_plans : "submitted in"
    academic_years ||--o{ study_results : "summarized in"

    fee_groups ||--o{ students : "assigned to"
    students ||--o{ fees : "has invoices"
    fees ||--o{ fee_installments : "paid via"

    courses ||--o{ schedules : "scheduled as"
    teachers ||--o{ schedules : "teaches"
    classrooms ||--o{ schedules : "assigned to"

    students ||--o{ study_plans : "submits"
    study_plans }o--o{ schedules : "study_plan_schedule"

    schedules ||--o{ attendances : "records"
    students ||--o{ attendances : "attends"

    schedules ||--o{ grades : "assessed in"
    students ||--o{ grades : "receives"

    students ||--o{ study_results : "achieves"
    study_results ||--o{ study_result_grades : "contains"
    courses ||--o{ study_result_grades : "graded for"
```

---

## 4. Daftar Perubahan Migrasi untuk Sprint 0

Saat mengeksekusi **Sprint 0**, migrasi yang perlu dibuat/dijalankan:
1. Publish migrasi bawaan `spatie/laravel-permission`.
2. Migrasi penyesuaian tabel existing:
   - `add_security_and_soft_deletes_to_users_table` (`must_change_password`, `deleted_at`)
   - `add_public_fields_to_faculties_and_departments_tables` (`description`, `degree`, `accreditation`)
   - `add_period_flags_to_academic_years_table` (`is_krs_open`, `is_grade_open`, unique `[name, semester]`)
   - `add_status_and_soft_deletes_to_students_and_teachers_tables` (`students.status`, `deleted_at`)
   - `update_courses_and_schedules_tables` (`courses.teacher_id` & `academic_year_id` nullable; `schedules.teacher_id`, `schedules.room`)
   - `add_review_and_context_columns_to_academic_transactions` (`study_plans.reviewed_by`, `reviewed_at`, `deleted_at`; `attendances` & `grades` tambah `academic_year_id`, `schedule_id`, `grades.is_locked`; `study_results.deleted_at`)
   - `update_fees_table_for_installments` (`total_amount`, `paid_amount`, `remaining_amount`, `deleted_at`, unique `[student_id, academic_year_id, semester]`)
3. Migrasi tabel baru:
   - `create_fee_settings_table`
   - `create_fee_installments_table`
   - `create_grade_weight_configs_table`
   - `create_grade_scales_table`
   - `create_university_profiles_table`
   - `create_articles_table`
   - `create_testimonials_table`
   - `create_faqs_table`
   - `create_contact_messages_table`
