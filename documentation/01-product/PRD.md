# Product Requirements Document (PRD) — AKADEMA (SIUNIV)

**Versi Dokumen:** 1.5 (Final Locked)  
**Tanggal:** 13 Desember 2026  
**Status:** Final Siap Eksekusi  
**Bahasa UI Aplikasi:** Bahasa Indonesia penuh  

---

## 1. Ringkasan Eksekutif & Tujuan Produk

**AKADEMA** (sebelumnya **SIUNIV**) adalah aplikasi Sistem Informasi Akademik Terpadu berbasis web yang mengelola siklus akademik dan administrasi kampus secara terintegrasi—mulai dari pengelolaan master data fakultas/prodi, tahun akademik, jadwal kuliah, pembayaran UKT, pengisian dan persetujuan KRS, pencatatan presensi, hingga penilaian dan penerbitan KHS/IPK. Standar visual, warna, tipografi, dan pola loading diatur pada [DESIGN.MD](../02-technical/DESIGN.MD).

### Stack Teknologi
- **Backend:** PHP `^8.2`, Laravel `^11.0`, Laravel Breeze, Laravel Sanctum, Spatie Laravel Permission `^6.25`, Barryvdh Laravel DomPDF `^3.1`, Maatwebsite Excel `^3.1`
- **Frontend:** Inertia.js `^2.0`, React `^18.2`, Tailwind CSS, shadcn/ui (Radix UI), Lucide Icons, Recharts, Sonner
- **Payment Gateway:** Midtrans Snap (Sandbox) + opsi verifikasi manual Operator
- **Testing:** Pest PHP `^3.7`

### Kondisi Fondasi Saat Ini
Repositori telah memiliki:
- Autentikasi dasar & manajemen profil (Laravel Breeze + Inertia React).
- Komponen UI shadcn/ui (`resources/js/Components/ui/`).
- Skema migrasi database lengkap (17 tabel inti + tabel bawaan Laravel), Model Eloquent, Enum (`AcademicYearSemester`, `FeeStatus`, `MessageType`, `ScheduleDay`, `StudyPlanStatus`), Trait `Hasfile`, serta helper & middleware dasar.
- **Yang belum ada:** Perbaikan beberapa inkonsistensi model/resource, instalasi package RBAC, controller bisnis, route modul akademik, seeder role/data awal, dan halaman antarmuka React untuk seluruh modul akademik.

---

## 2. Peran Pengguna & Matriks Hak Akses (RBAC)

Sistem menggunakan **4 role utama** (implementasi direkomendasikan menggunakan `spatie/laravel-permission`):

| Role | Deskripsi & Cakupan Data |
| :--- | :--- |
| **Admin** | Pengelola pusat tingkat universitas. Memiliki akses penuh ke seluruh master data lintas fakultas/prodi, manajemen akun Operator/Dosen/Mahasiswa, tahun akademik, golongan UKT, dan pemantauan global. |
| **Operator** | Admin tingkat Fakultas/Prodi (terikat pada `faculty_id` & `department_id` di tabel `operators`). Mengelola data mahasiswa, dosen, kelas, mata kuliah, jadwal, konfigurasi penilaian tingkat prodi, verifikasi pembayaran/cicilan UKT manual, dan **menyetujui/menolak KRS** mahasiswa pada fakultas/prodi terkait. |
| **Teacher (Dosen)** | Tenaga pengajar (terikat pada tabel `teachers`). Melihat jadwal mengajar dan daftar mahasiswa yang KRS-nya disetujui, mengatur bobot penilaian khusus mata kuliah yang diampu (jika diizinkan), mengisi presensi pertemuan, menginput nilai per kategori, dan memfinalisasi nilai ke KHS. |
| **Student (Mahasiswa)** | Peserta didik (terikat pada tabel `students`). Melihat tagihan & membayar UKT (lunas langsung atau bertahap/cicilan), mengajukan KRS setelah cicilan ke-1/DP lunas, melihat jadwal kuliah, memantau rekap presensi, dan melihat KHS/IPK setelah UKT lunas penuh. |

### Matriks Hak Akses per Modul

| Modul / Fitur | Admin | Operator (Scope Prodi/Fakultas) | Teacher (Dosen) | Student (Mahasiswa) |
| :--- | :---: | :---: | :---: | :---: |
| Landing Page Publik (`/`, Tentang, Prodi, PMB, Artikel, Kontak) | Kelola CMS (Profil, Artikel, Testimoni, FAQ) & Pesan Kontak | - | - | Publik (tanpa login) |
| Dashboard Ringkasan | Global | Lingkup Fakultas/Prodi | Jadwal & Kelas Diampu | Status UKT/Cicilan, KRS, SKS, IPK |
| Master Fakultas & Prodi | CRUD | Read | - | - |
| Tahun Akademik & Golongan UKT | CRUD | Read | - | - |
| Aturan Cicilan UKT (`FeeSetting`) | CRUD (Global) | Read / Override Prodi (opsional) | - | Read (info termin) |
| Konfigurasi Bobot & Skala Nilai | CRUD (Global) | CRUD (Scope Prodi) | CRUD Bobot (Mata Kuliah Diampu) | Read |
| Kelas & Mata Kuliah | CRUD | CRUD (lingkup prodi) | Read (diampu) | Read |
| Data Operator | CRUD | - | - | - |
| Data Dosen & Mahasiswa | CRUD | CRUD (lingkup prodi) | Read (profil sendiri) | Read (profil sendiri) |
| Penjadwalan Kuliah | CRUD | CRUD (lingkup prodi) | Read (jadwal sendiri) | Read (jadwal prodi/KRS) |
| Tagihan & Cicilan UKT | CRUD / Monitoring | Monitoring & Verifikasi Manual | - | Bayar (Lunas/Cicil via Midtrans) & Riwayat |
| Pengajuan KRS (`StudyPlan`) | Monitoring | Approve / Reject | Read (daftar peserta) | Ajukan / Edit saat Pending/Reject |
| Presensi (`Attendance`) | Monitoring | Monitoring | CRUD (kelas diampu) | Read (rekap pribadi) |
| Penilaian & KHS (`Grade` / `StudyResult`) | Monitoring | Monitoring / Cetak | Input Nilai & Hitung KHS | Read / Cetak KHS (jika UKT lunas 100%) |

---

## 3. Alur Bisnis Inti (End-to-End Flow)

```mermaid
flowchart LR
    A["Admin: Setup Master Data, Aturan Cicilan UKT & Konfigurasi Nilai"] --> B["Admin/Operator: Kelola Civitas, Kelas, Mata Kuliah, Jadwal"]
    B --> C["Sistem/Operator: Terbitkan Tagihan UKT Semester Berjalan"]
    C --> D1["Mahasiswa: Bayar Cicilan ke-1 (Minimal DP) / Lunas via Midtrans / Operator"]
    D1 -->|"Cicilan 1 Sukses"| E["Mahasiswa: Ajukan KRS (Pilih Jadwal Kuliah)"]
    E -->|"Status = Pending"| F["Operator Prodi/Fakultas: Review KRS"]
    F -->|"Reject + Catatan"| E
    F -->|"Approve"| G["Dosen: Input Presensi & Nilai Sesuai Konfigurasi Bobot"]
    D1 --> D2["Mahasiswa: Pelunasan Sisa Cicilan UKT (100%) Sebelum UAS/KHS"]
    G --> H["Sistem/Dosen: Hitung Nilai Akhir & Huruf Mutu Sesuai Skala Nilai"]
    D2 -->|"UKT Lunas 100%"| I["Mahasiswa: Akses & Cetak KHS (GPA/IPK)"]
    H --> I
```

Aturan gerbang utama:
1. **Tahun Akademik Aktif (`is_active = true`)** menjadi acuan default untuk seluruh transaksi semester berjalan (UKT, Jadwal, KRS, KHS). Hanya boleh ada **1 tahun akademik aktif** pada satu waktu.
2. **Syarat KRS (`can_take_krs`)**: Mahasiswa diperbolehkan mengajukan KRS apabila minimal **cicilan ke-1 / DP** (sesuai persentase/nominal minimum yang dikonfigurasi Admin/Operator) berstatus `Sukses` pada `academic_year_id` aktif dan `semester` berjalan.
3. **Syarat Perkuliahan**: Mahasiswa hanya muncul di daftar presensi (`attendances`) dan daftar penilaian (`grades`) suatu jadwal/mata kuliah jika memiliki `study_plans` berstatus `Approve` yang terhubung ke jadwal tersebut (`study_plan_schedule`).
4. **Syarat Buka/Cetak KHS (`can_view_khs`)**: Mahasiswa wajib melunasi seluruh sisa cicilan UKT (**lunas 100%**) pada semester terkait sebelum nilai akhir/KHS semester tersebut dapat dibuka atau dicetak. (Dosen & Operator tetap dapat menginput dan memproses nilai di backend).

---

## 4. Spesifikasi Fungsional per Modul

### Modul 1: Autentikasi, Profil & Dashboard
- **Autentikasi & Kredensial Awal**: Login, lupa/reset password, verifikasi email, logout (Breeze). **Route pendaftaran publik (`/register`) dinonaktifkan**, karena seluruh akun Mahasiswa, Dosen, dan Operator dibuat/dikelola oleh Admin atau Operator agar NIM/NIDN/NIP, prodi, dan golongan UKT terikat valid sejak awal. Saat akun baru dibuat, Admin/Operator menentukan password awal (atau default otomatis sesuai NIM/NIDN/NIP) dan pengguna diarahkan mengganti password setelah login pertama melalui halaman Profil.
- **Profil**: Edit nama, email, foto profil (`avatar` via `Hasfile`), dan ubah kata sandi.
- **Dashboard per Role**:
  - **Admin**: Total fakultas, prodi, mahasiswa aktif, dosen, pendapatan UKT semester aktif, pesan kontak masuk belum dibaca, grafik distribusi status KRS & pembayaran.
  - **Operator**: Statistik mahasiswa & dosen di prodi/fakultasnya, jumlah KRS menunggu persetujuan (`Pending`), tagihan UKT tertunda.
  - **Dosen**: Jadwal mengajar hari ini/minggu ini, daftar kelas diampu, widget **Pengumuman Akademik Terbaru** (dari `articles` kategori `Pengumuman`), progres pengisian presensi & status finalisasi nilai.
  - **Mahasiswa**: Status pembayaran UKT semester berjalan (badge `Lunas`/`Dicicil`/`Belum Bayar` + tombol cepat bayar), status KRS (`Pending`/`Approve`/`Reject`), widget **Pengumuman Akademik Terbaru** (dari `articles` kategori `Pengumuman`), total SKS diambil, IPS terakhir, dan IPK kumulatif.

### Modul 2: Master Data Akademik
1. **Fakultas (`faculties`)**
   - Field: `name`, `code` (unik, huruf kapital saat tampil), `logo` (opsional, upload gambar), `slug` (otomatis/unik), `description` (opsional, untuk tampilan publik landing page).
   - Validasi: Tidak dapat dihapus jika masih memiliki prodi/mahasiswa aktif atau berikan konfirmasi cascade yang jelas.
2. **Program Studi (`departments`)**
   - Field: `faculty_id`, `name`, `code` (unik), `slug`, `degree` (jenjang: `D3` / `S1` / `S2` / `S3`), `accreditation` (misal `Unggul`, `Baik Sekali`), `description` (untuk halaman publik daftar prodi).
3. **Tahun Akademik (`academic_years`)**
   - Field: `name` (misal `"2026/2027"`), `slug`, `start_date`, `end_date` (`end_date > start_date`), `semester` (`Ganjil` | `Genap`), `is_active` (`boolean`), `is_krs_open` (`boolean`), `is_grade_open` (`boolean`).
   - Aturan: Mengaktifkan satu tahun akademik secara otomatis menonaktifkan tahun akademik lainnya (dalam DB transaction). Pengajuan KRS hanya bisa dilakukan saat `is_krs_open = true`, dan input/ubah nilai oleh dosen hanya aktif saat `is_grade_open = true`.
4. **Kelas (`classrooms`)**
   - Field: `faculty_id`, `department_id`, `academic_year_id`, `name` (misal `"TI-1A"`), `slug`.
5. **Mata Kuliah (`courses`)**
   - Field: `faculty_id`, `department_id`, `teacher_id` (nullable, sebagai koordinator mata kuliah), `academic_year_id` (nullable, agar kurikulum mata kuliah bisa dipakai lintas tahun ajaran), `code` (unik), `name`, `credit` (SKS, min 1), `semester` (1–8+).
6. **Golongan UKT (`fee_groups`)**
   - Field: `group` (angka golongan, misal 1–8), `amount` (nominal rupiah).

### Modul 3: Manajemen Civitas, Operator & Naik Semester
1. **Operator (`operators`)** — hanya dikelola oleh **Admin**
   - Membuat/mengedit akun `User` + profil `Operator` (`employee_number` unik, `faculty_id`, `department_id`) dan otomatis memberikan role `Operator`.
2. **Dosen (`teachers`)** — dikelola oleh **Admin** & **Operator** (sesuai prodi)
   - Membuat/mengedit akun `User` + profil `Teachers` (`teacher_number`/NIDN unik, `academic_title`, `faculty_id`, `department_id`) dan memberikan role `Teacher`.
3. **Mahasiswa (`students`)** — dikelola oleh **Admin** & **Operator** (sesuai prodi)
   - Membuat/mengedit akun `User` + profil `Student` (`student_number`/NIM unik, `faculty_id`, `department_id`, `classroom_id`, `fee_group_id`, `semester`, `batch`/angkatan, `status`: `Aktif` | `Cuti` | `Lulus` | `Non-Aktif`) dan memberikan role `Student`.
   - **Aturan Status Akademik**: Hanya mahasiswa berstatus `Aktif` yang diterbitkan tagihan UKT semester berjalan secara massal, diperbolehkan mengajukan KRS, dan dihitung sebagai "Mahasiswa Aktif" pada statistik Landing Page.
   - **Fitur Naik Semester Massal**: Admin/Operator dapat menaikkan `semester` (+1) dan memperbarui `classroom_id` mahasiswa berstatus `Aktif` secara massal (per angkatan/kelas/prodi) saat pergantian tahun akademik/semester.

### Modul 4: Penjadwalan Kuliah (`schedules`)
- Field: `faculty_id`, `department_id`, `course_id`, `teacher_id` (dosen pengampu kelas jadwal tersebut), `classroom_id`, `room` (ruang fisik/lokasi kuliah, misal `"Gedung A - R.302"`, `"Lab Komputer 1"`, atau `"Daring"`), `academic_year_id`, `day_of_week` (`Senin`–`Minggu`), `start_time`, `end_time`, `quota`.
- *Catatan Desain:* Penempatan `teacher_id` pada `schedules` memungkinkan 1 mata kuliah (misal *Algoritma*) memiliki beberapa kelas paralel (`TI-1A`, `TI-1B`) yang diajar oleh dosen berbeda tanpa duplikasi kode mata kuliah.
- **Aturan Validasi Jadwal**:
  - `end_time` harus lebih besar dari `start_time`.
  - Mencegah bentrok jadwal pada `academic_year_id` yang sama untuk:
    1. Kelas (`classroom_id`) yang sama di hari dan rentang jam yang beririsan.
    2. Dosen pengampu (`schedules.teacher_id`) yang sama di hari dan rentang jam yang beririsan.
    3. Ruangan (`room`, selain `"Daring"`) yang sama di hari dan rentang jam yang beririsan.
  - `quota` minimal 1; sistem menampilkan sisa kuota berdasarkan jumlah KRS berstatus `Approve` (atau `Pending` + `Approve`) yang memilih jadwal tersebut.

### Modul 5: Keuangan & Pembayaran UKT Berbasis Cicilan (`fees`, `fee_installments`, `fee_settings` + Midtrans Snap Sandbox)
- **Konfigurasi Kebijakan Cicilan (`fee_settings`) oleh Admin/Operator**:
  - Mengatur fleksibilitas cicilan per semester (bisa global atau per tahun akademik/prodi):
    - `allow_installment` (aktif/nonaktif cicilan).
    - `max_installments`: batas maksimal termin cicilan per semester (misal `2` atau `3` kali).
    - `min_first_installment_percent`: persentase minimal pembayaran termin ke-1 agar KRS terbuka (misal `50%` dari total UKT).
    - `min_installment_amount`: nominal minimal per transaksi cicilan (misal `Rp 500.000`, kecuali pelunasan sisa terakhir).
- **Struktur Tagihan Induk & Riwayat Termin**:
  - **`fees` (Tagihan Induk per Mahasiswa per Semester)**: menyimpan `fee_code`, `student_id`, `fee_group_id`, `academic_year_id`, `semester`, `total_amount` (nominal UKT golongan mahasiswa), `paid_amount` (akumulasi cicilan berstatus `Sukses`), `remaining_amount` (`total_amount - paid_amount`), dan status tagihan (`Belum Bayar` / `Dicicil` / `Lunas`).
  - **`fee_installments` (Transaksi Pembayaran / Termin Cicilan)**: menyimpan `fee_id`, `installment_number` (termin ke-1, ke-2, dst), `order_id` (unik untuk Midtrans), `amount` (nominal yang dibayar pada termin ini), `status` (`Tertunda` | `Sukses` | `Gagal`), `payment_method` (`midtrans` | `manual`), `snap_token`, `paid_at`, dan `verified_by` (jika diverifikasi manual Operator).
- **Alur Pembayaran Mahasiswa & Penanganan Transaksi Tertunda**:
  - Mahasiswa memilih **Bayar Lunas Sekaligus** atau **Bayar Cicilan** dengan menginput nominal cicilan (validasi: $\ge$ minimal DP untuk termin ke-1, $\ge$ `min_installment_amount`, $\le$ `remaining_amount`, dan jumlah termin sukses $<$ `max_installments`; jika sudah mencapai termin terakhir `max_installments`, wajib melunasi seluruh `remaining_amount`).
  - **Aturan 1 Transaksi Tertunda Aktif**: Per satu tagihan `fees`, hanya boleh ada **maksimal 1 transaksi `fee_installments` berstatus `Tertunda`**. Jika mahasiswa menutup popup Midtrans tanpa selesai membayar dan membuka halaman tagihan lagi, sistem menawarkan tombol **"Lanjutkan Pembayaran"** (menggunakan `snap_token` yang sama) atau **"Batalkan Transaksi Tertunda"** sebelum membuat nominal baru. Perhitungan batas `max_installments` hanya menghitung transaksi yang berstatus `Sukses`.
  - Backend membuat record `fee_installments` berstatus `Tertunda` dan menghasilkan Midtrans Snap Token (`MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_IS_PRODUCTION=false`).
  - Frontend membuka popup Midtrans Snap (`window.snap.pay(snapToken)`).
  - **Unduh Kwitansi PDF**: Mahasiswa dapat mengunduh bukti/kwitansi pembayaran cicilan maupun pelunasan UKT dalam format `.pdf` langsung dari server (`barryvdh/laravel-dompdf`).
- **Webhook & Sinkronisasi Tagihan Induk**:
  - Endpoint webhook/callback Midtrans memvalidasi `signatureMidtrans($order_id, $status_code, $gross_amount, $server_key)` (SHA-512) dan kecocokan nominal `amount`.
  - Ketika transaksi `fee_installments` berubah menjadi `Sukses`:
    - `fees.paid_amount` bertambah sebesar `amount`, dan `fees.remaining_amount` berkurang secara atomik (DB transaction + row lock).
    - Status `fees` otomatis menjadi `Dicicil` (jika `remaining_amount > 0`) atau `Lunas` (jika `remaining_amount == 0`).
- **Verifikasi Manual & Rekap Operator**:
  - Operator/Admin dapat membuat atau memverifikasi transaksi `fee_installments` yang masih `Tertunda` menjadi `Sukses` atau `Gagal` (misal untuk pembayaran transfer bank manual/loket kampus) dan memicu kalkulasi ulang `paid_amount` serta status `fees`.
  - Operator/Admin dapat melihat dan mengekspor rekap pembayaran UKT per semester/prodi (**CSV / XLSX / PDF**).

### Modul 6: Kartu Rencana Studi / KRS (`study_plans` & `study_plan_schedule`)
- **Prasyarat Akses**:
  - Tahun akademik aktif sedang membuka masa KRS (`academic_years.is_krs_open = true`).
  - Mahasiswa harus memenuhi syarat **`can_take_krs`**: minimal sudah memiliki 1 transaksi cicilan berstatus `Sukses` yang memenuhi syarat DP/termin pertama pada `academic_year_id` aktif & `semester` saat ini (atau tagihan `fees` berstatus `Dicicil`/`Lunas`). Jika belum memenuhi, tampilkan status tagihan UKT + tombol cepat menuju halaman Pembayaran UKT.
- **Pengajuan oleh Mahasiswa**:
  - **Daftar Jadwal yang Ditampilkan**: Sistem menampilkan jadwal kuliah pada **tahun akademik aktif** di **prodi mahasiswa tersebut** (dengan penandaan mata kuliah rekomendasi semester berjalan vs mata kuliah mengulang dari semester sebelumnya). Mahasiswa diperbolehkan mengambil mata kuliah mengulang (nilai sebelumnya tidak lulus) selama kuota tersedia, tidak bentrok jadwal, dan total SKS mencukupi.
  - **Validasi Bisnis**:
    - Batas maksimal SKS per semester: default **24 SKS** atau **dinamis berdasarkan IPS semester sebelumnya** (konfigurasi opsional di pengaturan akademik: misal IPS $\ge 3.00 \rightarrow 24$ SKS, $2.50–2.99 \rightarrow 21$ SKS, $< 2.50 \rightarrow 18$ SKS; mahasiswa semester 1 menggunakan batas paket/default).
    - Tidak boleh memilih jadwal mata kuliah yang sama dua kali.
    - Tidak boleh ada jadwal bentrok (hari sama dengan jam beririsan) dalam satu pengajuan KRS.
    - Kuota jadwal masih tersedia.
  - Status awal saat diajukan: `Pending`.
  - Jika ditolak (`Reject`), mahasiswa dapat melihat alasan pada `notes`, merevisi pilihan jadwal, dan mengajukan ulang (status kembali `Pending`).
  - Jika sudah `Approve`, KRS terkunci, tidak dapat diubah oleh mahasiswa, dan tersedia tombol **Unduh Kartu KRS (PDF)** dari server.
- **Persetujuan oleh Operator**:
  - Operator melihat daftar pengajuan KRS mahasiswa di fakultas/prodinya.
  - Operator dapat memilih **Approve** atau **Reject** (wajib mengisi `notes` saat menolak); sistem mencatat `reviewed_by` (user ID Operator) dan `reviewed_at` (waktu review).

### Modul 7: Presensi Perkuliahan (`attendances`)
- **Konteks Akademik**: Setiap record presensi menyimpan `academic_year_id` dan `schedule_id` (selain `course_id`, `student_id`, `classroom_id`, `section`) agar histori lintas semester/tahun ajaran tidak bercampur.
- **Peserta Kelas**: Hanya mahasiswa yang memiliki `StudyPlan` berstatus `Approve` pada jadwal (`schedule_id`) terkait.
- **Input oleh Dosen**:
  - Dosen memilih jadwal kelas yang diampu pada tahun akademik aktif, memilih nomor pertemuan (`section`, misal pertemuan 1 s.d. 16).
  - Menandai status kehadiran tiap mahasiswa (`true` = Hadir, `false` = Tidak Hadir).
  - Dapat memperbarui presensi pada pertemuan yang sudah pernah diisi (upsert per `schedule_id`, `student_id`, `section`).
- **Tampilan Mahasiswa & Export Dosen**:
  - Mahasiswa melihat rekap kehadiran per mata kuliah per pertemuan + persentase kehadiran.
  - Dosen/Operator dapat mengekspor rekap presensi kelas (**CSV / XLSX / PDF**).

### Modul 8: Konfigurasi Penilaian, Input Nilai & KHS (`grade_weight_configs`, `grade_scales`, `grades`, `study_results`, `study_result_grades`)

#### A. Menu Konfigurasi Perhitungan Nilai
Tersedia halaman khusus **Pengaturan Penilaian** agar aturan bobot dan skala nilai tidak hardcoded di kode:
1. **Konfigurasi Bobot Komponen Nilai (`grade_weight_configs`)**
   - **Cakupan / Hirarki Resolusi**:
     - **Level 1 (Override Mata Kuliah):** diatur oleh Dosen pengampu/Operator untuk `course_id` tertentu pada tahun akademik aktif.
     - **Level 2 (Override Prodi):** diatur oleh Operator/Admin untuk `department_id` tertentu.
     - **Level 3 (Default Global Universitas):** diatur oleh Admin sebagai acuan utama bila tidak ada override.
   - **Komponen & Validasi**:
     - Daftar komponen penilaian dinamis (default awal: `Tugas` 30%, `UTS` 30%, `UAS` 40%; dapat ditambah/ubah misal `Presensi` 10%, `Kuis` 10%, `Tugas` 20%, `UTS` 30%, `UAS` 30%).
     - **Validasi Mutlak:** Total seluruh bobot komponen dalam satu konfigurasi **wajib tepat 100%**.
2. **Konfigurasi Skala Nilai Huruf (`grade_scales`)**
   - Dapat diatur di level **Global Universitas (Admin)** dan opsional override per **Program Studi (Operator/Admin)**.
   - Field per baris skala: `letter` (`A`, `A-`, `B+`, `B`, `B-`, `C+`, `C`, `C-`, `D`, `E`), `min_score` (0–100), `max_score` (0–100), `weight_of_value` (bobot IPK skala `0.00`–`4.00`), dan `is_passing` (`boolean`, penanda lulus mata kuliah).
   - **Validasi:** Rentang `min_score`–`max_score` harus berurutan dari 0 hingga 100 tanpa celah atau tumpang tindih.
   - *Default awal (Seeder):* `A` ($\ge 90$, `4.00`), `A-` ($\ge 85$, `3.75`), `B+` ($\ge 80$, `3.50`), `B` ($\ge 75$, `3.00`), `B-` ($\ge 70$, `2.75`), `C+` ($\ge 65$, `2.50`), `C` ($\ge 60$, `2.00`), `C-` ($\ge 55$, `1.75`), `D` ($\ge 50$, `1.00`), `E` ($< 50$, `0.00`).

#### B. Input Nilai, Finalisasi & Kalkulasi KHS
- **Input Nilai per Kategori (`grades`) oleh Dosen**:
  - Tersedia hanya ketika `academic_years.is_grade_open = true` (atau Operator/Admin membuka akses).
  - Setiap record `grades` menyimpan `academic_year_id` dan `schedule_id` agar histori per semester tetap terpisah rapi.
  - Kategori input nilai mengikuti komponen aktif dari hasil resolusi konfigurasi bobot mata kuliah tersebut.
  - Dosen menginput nilai (0–100) untuk setiap mahasiswa peserta kelas. Jika kategori memiliki lebih dari satu `section` (misal Tugas 1, Tugas 2), nilai kategori diambil dari **rata-rata** nilai pada kategori tersebut.
  - *(Opsional)* Jika komponen `Presensi` diaktifkan di bobot nilai, persentase kehadiran dari tabel `attendances` dapat otomatis dihitung sebagai nilai komponen `Presensi` (0–100).
- **Finalisasi Nilai (`is_locked`)**:
  - Dosen dapat menyimpan nilai sebagai **Draft** selama pengisian berlangsung, lalu menekan tombol **"Finalisasi & Publikasikan Nilai"** (`is_locked = true`) untuk menghitung dan menerbitkan nilai akhir ke `study_results` dan `study_result_grades` (perubahan setelah finalisasi hanya dapat dibuka kembali oleh Operator/Admin).
- **Kalkulasi & Sinkronisasi ke KHS (`study_results` & `study_result_grades`)**:
  - Nilai akhir angka mata kuliah dihitung dinamis berdasarkan komponen bobot aktif:
    $$\text{Nilai Akhir} = \sum_{i} \left(\frac{\text{Bobot}_i}{100} \times \text{NilaiKategori}_i\right)$$
  - Konversi ke Nilai Huruf (`letter`) dan bobot (`weight_of_value`) membaca dari `grade_scales` aktif (bukan hardcoded).
  - Perhitungan **IPS (Indeks Prestasi Semester)** disimpan pada `study_results.gpa`:
    $$\text{IPS} = \frac{\sum (\text{SKS mata kuliah semester itu} \times \text{weight\_of\_value})}{\sum \text{SKS mata kuliah semester itu}}$$
  - Perhitungan **IPK (Indeks Prestasi Kumulatif)** dihitung dari gabungan seluruh semester mahasiswa; apabila ada mata kuliah yang diulang (`course_id` sama), sistem mengambil **nilai terbaik** (atau nilai terbaru sesuai kebijakan).
- **Tampilan, Cetak & Gerbang Akses Mahasiswa**:
  - Mahasiswa hanya dapat melihat nilai akhir dan mengunduh **KHS / Transkrip Nilai (`.pdf`)** dari server untuk semester terkait apabila **status UKT semester tersebut sudah Lunas 100%** (`fees.remaining_amount == 0`). Jika masih ada sisa cicilan, sistem menampilkan informasi sisa tagihan dan tombol pelunasan UKT.
  - Dosen & Operator dapat mengekspor rekap nilai akhir kelas (**CSV / XLSX / PDF**).

---

### Modul 9: Landing Page Publik & CMS Profil Universitas (`/`, `/tentang`, `/program-studi`, `/pmb`, `/artikel`, `/kontak`)
Menggantikan halaman bawaan `Welcome.jsx` menjadi portal resmi universitas yang dapat diakses publik tanpa login, dikelola melalui CMS ringan di panel **Admin**:

1. **Halaman Beranda (`/`)**:
   - **Navbar Publik**: Logo & nama universitas, tautan menu (`Beranda`, `Tentang Kami`, `Fakultas & Prodi`, `Info PMB`, `Artikel`, `Kontak`), dan tombol CTA **"Portal SIAKAD / Masuk"** (`/login` atau `/dashboard` jika sudah login).
   - **Hero Section**: Tagline/visi utama kampus, foto/ilustrasi kampus, tombol CTA **"Jelajahi Program Studi"** dan **"Masuk Portal Akademik"**.
   - **Statistik Kampus Real-Time**: Ringkasan jumlah Fakultas, Program Studi, Dosen, dan Mahasiswa Aktif (diambil langsung dari database).
   - **Profil Singkat & Sambutan Rektor**: Pengenalan universitas, akreditasi institusi, visi & misi singkat.
   - **Sorotan Fakultas & Program Studi**: Kartu fakultas/prodi unggulan (dari tabel `faculties` & `departments`) beserta tautan ke halaman detail.
   - **Testimoni Alumni & Prestasi Mahasiswa**: Kutipan pengalaman alumni/mahasiswa berprestasi beserta foto, angkatan/prodi, dan pencapaian (dari tabel `testimonials`).
   - **Artikel, Berita & Pengumuman Terbaru**: 3–6 artikel terbaru berstatus `Published` dari tabel `articles`.
   - **Fasilitas Kampus, Banner Info PMB & Footer Informatif**: Ringkasan fasilitas utama, ajakan info pendaftaran mahasiswa baru, alamat lengkap, telepon, email, jam operasional, dan tautan media sosial.
2. **Halaman Tentang Universitas (`/tentang`)**:
   - Sejarah universitas, Visi & Misi lengkap, Akreditasi & Penghargaan, Struktur Pimpinan, daftar Fasilitas Kampus, serta **FAQ (Pertanyaan Umum)** seputar kehidupan kampus & akademik.
3. **Halaman Daftar Fakultas & Program Studi (`/program-studi` & `/program-studi/{slug}`)**:
   - Daftar seluruh fakultas dan prodi dengan filter per fakultas, jenjang (`D3`/`S1`/`S2`), akreditasi, dan pencarian.
   - Halaman detail prodi menampilkan deskripsi lengkap prodi, akreditasi, daftar dosen tetap prodi (`teachers`), dan ringkasan struktur kurikulum mata kuliah per semester (`courses`).
4. **Halaman Informasi PMB (`/pmb`)**:
   - Halaman informatif Penerimaan Mahasiswa Baru berisi alur pendaftaran, jadwal gelombang penerimaan, syarat berkas, rincian jalur masuk/beasiswa, serta tombol CTA menghubungi admin/WhatsApp layanan PMB atau menuju `/kontak`.
5. **Halaman Artikel & Berita (`/artikel` & `/artikel/{slug}`)**:
   - Daftar artikel dengan pencarian, filter kategori (`Berita`, `Pengumuman`, `Prestasi`, `Beasiswa`), dan paginasi.
   - Halaman detail artikel menampilkan gambar sampul, kategori, penulis, tanggal terbit, dan isi artikel.
6. **Halaman Kontak, Lokasi & FAQ (`/kontak`)**:
   - Informasi alamat kampus, email resmi, telepon/WhatsApp layanan akademik, jam layanan, peta lokasi (embed URL Google Maps), dan ringkasan **FAQ (Pertanyaan Umum)** (misal seputar UKT, jadwal, PMB, dan layanan kampus).
   - **Form Hubungi Kami**: Pengunjung dapat mengirim pesan (`name`, `email`, `subject`, `message`) yang tersimpan ke tabel `contact_messages` untuk ditinjau Admin di dashboard.
7. **CMS Admin untuk Landing Page**:
   - **Pengaturan Profil Universitas & Info PMB (`university_profiles`)**: Mengedit nama universitas, tagline, logo, foto hero, sambutan rektor, sejarah, visi & misi, akreditasi, informasi PMB (alur, jadwal gelombang, persyaratan, kontak PMB), kontak utama, jam layanan, media sosial, dan embed maps.
   - **Manajemen Artikel (`articles`)**: CRUD artikel/berita (`title`, `slug`, `category`, `thumbnail` via `Hasfile`, `excerpt`, `content`, `status`: `Draft`/`Published`, `published_at`, `user_id`).
   - **Manajemen Testimoni (`testimonials`)**: CRUD testimoni alumni/mahasiswa (`name`, `role_or_batch`, `department_name`, `quote`, `photo` via `Hasfile`, `is_active`, `sort_order`).
   - **Manajemen FAQ (`faqs`)**: CRUD pertanyaan umum (`question`, `answer`, `category`, `is_active`, `sort_order`).
   - **Inbox Pesan Kontak (`contact_messages`)**: Melihat pesan masuk dari halaman kontak dan menandai status (`Belum Dibaca` / `Sudah Dibaca`).

---

## 5. Gap Analysis & Perbaikan Fondasi Teknis (Wajib di Sprint 0)

Berdasarkan audit kode sumber saat ini, hal-hal berikut harus diselesaikan terlebih dahulu agar fondasi tidak error saat modul dijalankan:

1. **Instalasi & Konfigurasi RBAC (`spatie/laravel-permission`)**
   - Saat ini `spatie/laravel-permission` belum ada di `composer.json`, tetapi `UserSingleResource.php` dan `HandleInertiaRequests.php` sudah memanggil `hasRole()` dan `getRoleNames()`.
   - **Aksi:** Install `spatie/laravel-permission`, jalankan migrasi permission, tambahkan trait `HasRoles` pada `app/Models/User.php`, dan buat seeder role (`Admin`, `Operator`, `Teacher`, `Student`).
2. **Relasi Eloquent yang Belum Ditulis**
   - Tambahkan relasi `student()`, `teacher()`, `operator()` di `app/Models/User.php`, serta relasi antar tabel di seluruh model (`Faculty`, `Department`, `AcademicYear`, `Classroom`, `Course`, `Schedule`, `Student`, `Teachers`, `Operator`, `StudyPlan`, `Attendance`, `Grade`, `StudyResult`, `StudyResultGrade`, `Fee`, `FeeGroup`).
3. **Perbaikan Bug di File Fondasi**
   - `app/Http/Resources/UserSingleResource.php` baris 27–29: perbaiki `student_number`, `batch`, dan `semester` yang masih mengarah ke `$this->student?->id` menjadi properti sebenarnya (`student_number`, `batch`, `semester`).
   - `app/Helpers/helpers.php` baris 28: perbaiki typo nama fungsi `getLetterGrage` menjadi `getLetterGrade` dan tambahkan helper bobot nilai (`getWeightValue` / skala 4.00).
   - `app/Models/StudyResult.php` baris 10: ubah `$fillable` `'study_id'` menjadi `'student_id'` agar sesuai dengan migrasi `study_results`.
   - `app/Models/Student.php`: tambahkan `'user_id'` ke dalam `$fillable`.
   - `app/Http/Middleware/HandleInertiaRequests.php`: tambahkan null-safe check (`activeAcademicYear()?->id`, `$request->user()->student?->id`) dan ubah `checkFee` agar mengembalikan ringkasan status tagihan semester aktif (misal `total_amount`, `paid_amount`, `remaining_amount`, `can_take_krs`, `can_view_khs`, `status`) dengan query yang dieksekusi (`first()`).
4. **Penambahan & Penyesuaian Skema Migrasi Database**
   - **Penyesuaian tabel akademik existing**:
     - `faculties`: tambah `description` (nullable text) untuk tampilan landing page.
     - `departments`: tambah `degree` (`D3`/`S1`/`S2`/`S3`), `accreditation`, `description` untuk halaman daftar prodi.
     - `academic_years`: tambah `is_krs_open` (boolean) dan `is_grade_open` (boolean).
     - `students`: tambah `status` (`Aktif` | `Cuti` | `Lulus` | `Non-Aktif`, default `Aktif`) + `SoftDeletes`.
     - `courses`: jadikan `teacher_id` nullable (koordinator) dan `academic_year_id` nullable.
     - `schedules`: tambah `teacher_id` (dosen pengampu kelas jadwal tersebut) dan `room` (string nullable/lokasi ruangan).
     - `study_plans`: tambah `reviewed_by` (`foreignId` ke `users`, nullable) dan `reviewed_at` (timestamp nullable).
     - `attendances` & `grades`: tambah `academic_year_id` dan `schedule_id` (serta `is_locked` pada finalisasi nilai).
     - **Proteksi Data Kritis (`SoftDeletes`)**: tambahkan `softDeletes()` pada tabel `users`, `students`, `teachers`, `fees`, `study_plans`, dan `study_results`.
   - **Penambahan tabel Cicilan UKT & Konfigurasi Nilai**:
     - `fees`: tambah `total_amount`, `paid_amount`, `remaining_amount`.
     - `fee_installments`: mencatat setiap termin pembayaran cicilan (`fee_id`, `installment_number`, `order_id`, `amount`, `status`, `payment_method`, `snap_token`, `paid_at`, `verified_by`).
     - `fee_settings`: aturan kebijakan cicilan (`academic_year_id`, `department_id`, `allow_installment`, `max_installments`, `min_first_installment_percent`, `min_installment_amount`).
     - `grade_weight_configs`: konfigurasi bobot nilai (`scope_type`: `global`/`department`/`course`, `department_id`, `course_id`, `academic_year_id`, `components` JSON).
     - `grade_scales`: konfigurasi rentang huruf mutu (`scope_type`: `global`/`department`, `department_id`, `letter`, `min_score`, `max_score`, `weight_of_value`, `is_passing`).
   - **Penambahan tabel Landing Page & CMS Universitas**:
     - `university_profiles`: profil kampus, sambutan rektor, visi misi, informasi PMB (alur, jadwal, syarat), kontak, jam layanan, link sosmed, embed Google Maps.
     - `articles`: artikel/berita kampus (`title`, `slug`, `category`, `thumbnail`, `excerpt`, `content`, `status`, `published_at`, `user_id`).
     - `testimonials`: testimoni alumni/prestasi mahasiswa (`name`, `role_or_batch`, `department_name`, `quote`, `photo`, `is_active`, `sort_order`).
     - `faqs`: pertanyaan umum (`question`, `answer`, `category`, `is_active`, `sort_order`).
     - `contact_messages`: pesan masuk dari halaman kontak (`name`, `email`, `subject`, `message`, `is_read`).
5. **Storage Link, Auth & Konfigurasi Midtrans**
   - Pastikan `php artisan storage:link` dijalankan agar logo fakultas, thumbnail artikel, dan avatar user dapat diakses publik.
   - Nonaktifkan route publik `/register` di `routes/auth.php`.
   - Tambahkan konfigurasi `config/midtrans.php` dan variabel `.env.example` (`MIDTRANS_MERCHANT_ID`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_SERVER_KEY`, `MIDTRANS_IS_PRODUCTION`).
   - Kecualikan route webhook Midtrans dari verifikasi CSRF di `bootstrap/app.php`.

---

## 6. Kebutuhan Non-Fungsional & Keamanan

- **Otorisasi Ketat (Middleware + Policy/Scope)**:
  - Route dipisahkan antara halaman publik (`/`, `/tentang`, `/program-studi`, `/pmb`, `/artikel`, `/kontak`) dan portal terotentikasi berdasarkan prefix & middleware role (`/admin/...`, `/operator/...`, `/teacher/...`, `/student/...`).
  - Operator **wajib** terfilter otomatis oleh `faculty_id` dan `department_id` miliknya (tidak boleh mengakses/approve KRS prodi lain).
  - Dosen hanya boleh menginput presensi/nilai untuk jadwal kuliah yang ia ampu (`schedule.teacher_id === auth()->user()->teacher->id`).
  - Mahasiswa hanya boleh mengakses data KRS, UKT, presensi, dan KHS miliknya sendiri.
- **Integritas Data & Keamanan Pembayaran**:
  - Penghapusan data master (Fakultas, Prodi, Tahun Akademik, Golongan UKT, Kelas, Mata Kuliah) **wajib dicegah** apabila masih memiliki relasi anak aktif; entitas transaksi & civitas utama dilindungi dengan `SoftDeletes`.
  - Callback Midtrans wajib memverifikasi `signature_key` SHA-512 dan mencocokkan nominal tagihan sebelum mengubah status `Fee` menjadi `Sukses`.
- **UX & Konsistensi UI (Lihat [DESIGN.MD](../02-technical/DESIGN.MD))**:
  - Identitas visual **AKADEMA** menggunakan palet **Deep Navy + Gold/Amber** dan tipografi **Poppins** secara konsisten pada portal publik maupun portal terotentikasi.
  - Seluruh perpindahan halaman wajib menerapkan **Skeleton Loading** (`PageSkeletons` + `useInertiaLoading`).
  - Terapkan **Single-Action Rule** (hindari penggunaan tombol/tautan CTA berulang dengan fungsi, tujuan, atau teks yang sama pada satu halaman).
  - Seluruh feedback aksi menggunakan `flashMessage()` (`MessageType`) yang ditampilkan melalui komponen toast (`sonner` / `toaster`).
  - Tabel data mendukung pencarian, filter, pengurutan, paginasi, dan **Empty State** yang jelas saat data kosong.
  - Aksi destruktif/penting (hapus data, reject KRS, finalisasi nilai, batalkan transaksi) wajib menggunakan konfirmasi `AlertDialog`.
  - Halaman error (`403`, `404`, `500`) menggunakan tampilan Inertia berbahasa Indonesia yang konsisten dengan tombol kembali ke halaman utama/dashboard.
  - Seluruh label, menu navigasi, status badge, dan pesan validasi menggunakan **Bahasa Indonesia**.

---

## 7. Batasan Scope (Out of Scope Versi 1.x)

Hal-hal berikut **tidak** termasuk dalam implementasi versi ini agar rilis tetap fokus dan stabil (dapat menjadi fase lanjutan):
- **E-Learning / LMS**: upload materi perkuliahan, pengumpulan tugas file, forum diskusi, atau kuis/ujian online.
- **Integrasi Eksternal PDDIKTI / Neo Feeder**.
- **Pendaftaran Mahasiswa Baru (PMB) Online Penuh**: seleksi ujian masuk, upload berkas pendaftar, dan pembayaran formulir pendaftaran (halaman `/pmb` bersifat informatif).

---

## 8. Roadmap Implementasi yang Disarankan

| Tahap | Fokus Pekerjaan | Output Utama |
| :--- | :--- | :--- |
| **Sprint 0: Fondasi & Perbaikan** | Install Spatie Permission, perbaikan bug Model/Resource/Helper/Middleware, relasi model, migrasi penyesuaian & tabel baru (cicilan UKT, konfigurasi nilai, CMS landing page), nonaktifkan `/register`, config Midtrans, Seeder awal (4 role + user demo + profil univ & info PMB + artikel, testimoni & FAQ contoh + konfigurasi default UKT & nilai), Layout publik & sidebar/navbar per role. | Aplikasi siap login per 4 role + struktur database lengkap tanpa error. |
| **Sprint 1: Landing Page Publik, Master Data & Civitas** | Halaman publik (`/`, `/tentang`, `/program-studi`, `/pmb`, `/artikel`, `/kontak`), CMS Admin (Profil Univ & PMB, Artikel, Testimoni, FAQ, Pesan Kontak), CRUD Fakultas, Prodi, Tahun Akademik (`is_krs_open`/`is_grade_open`), Golongan UKT, Aturan Cicilan, Konfigurasi Nilai, Kelas, Mata Kuliah, Operator, Dosen, Mahasiswa + Naik Semester Massal. | Website profil universitas tampil penuh + seluruh master data & akun civitas terkelola. |
| **Sprint 2: Penjadwalan & Pembayaran UKT (Cicilan)** | CRUD Jadwal Kuliah (berbasis `schedules.teacher_id` & `room`, cek bentrok ruang/kelas/dosen & kuota), Tagihan Induk UKT, pembayaran lunas atau cicilan per termin (maks 1 transaksi `Tertunda` aktif) via Midtrans Snap Sandbox + webhook + verifikasi manual Operator + cetak kwitansi & export rekap CSV. | Mahasiswa dapat membayar UKT secara lunas atau mencicil hingga terupdate otomatis ke sisa tagihan. |
| **Sprint 3: KRS & Persetujuan** | Pengajuan KRS mahasiswa (terbuka saat `is_krs_open` & cicilan ke-1/DP `Sukses`, validasi bentrok/SKS dinamis/kuota), halaman review Approve/Reject Operator, dan cetak Kartu KRS. | Alur KRS end-to-end berjalan lengkap sesuai gerbang cicilan UKT. |
| **Sprint 4: Presensi, Nilai & KHS Dinamis** | Input presensi per pertemuan (`schedule_id`), input nilai Draft & Finalisasi (`is_locked`) sesuai komponen bobot aktif, kalkulasi otomatis Nilai Huruf, IPS & IPK dari `grade_scales`, gerbang pelunasan UKT 100% untuk buka/cetak KHS Mahasiswa, serta export rekap CSV presensi/nilai. | Siklus akademik penuh dari UKT cicilan hingga KHS dinamis selesai. |
| **Sprint 5: Uji Coba & Polishing** | Feature/Unit test Pest untuk alur kritis (izin akses, cicilan & webhook Midtrans, validasi KRS, resolusi konfigurasi bobot/skala nilai, IPS/IPK, form kontak), optimasi UI responsif & cetak dokumen. | Seluruh test hijau dan siap demo/rilis. |

---

## 9. Kriteria Keberhasilan (Acceptance Criteria)
1. Pengunjung publik dapat mengenal universitas melalui Landing Page (`/`, `/tentang`, `/program-studi`, `/pmb`, `/artikel`, `/kontak`), melihat daftar prodi, info PMB, testimoni, FAQ, & artikel dari database, serta mengirim pesan kontak ke inbox Admin.
2. Keempat role (**Admin, Operator, Teacher, Student**) dapat login (tanpa registrasi publik) dan mengakses menu sesuai hak akses serta cakupan datanya masing-masing.
3. Mahasiswa dapat membayar UKT secara **lunas langsung** maupun **cicilan bertahap** sesuai batas termin dan minimal DP yang diatur Admin/Operator; setiap transaksi sukses otomatis mengurangi `remaining_amount` pada tagihan induk.
4. Mahasiswa yang belum membayar minimal cicilan ke-1/DP **terblokir** dari pengajuan KRS; setelah memenuhi DP (`Sukses`) dan `is_krs_open = true`, KRS terbuka. Namun mahasiswa **wajib melunasi 100%** sisa UKT sebelum dapat melihat/mencetak KHS semester tersebut.
5. Admin/Operator (dan Dosen di level mata kuliah) dapat mengonfigurasi bobot komponen nilai (total wajib 100%) serta skala huruf mutu (`A`–`E`), dan perhitungan KHS menggunakan konfigurasi aktif sesuai hirarki (`Course` → `Department` → `Global`).
6. Jadwal kuliah mendukung dosen pengampu berbeda untuk kelas paralel pada mata kuliah yang sama, dan menolak entri yang bentrok jam/hari atau melebihi kuota/batas SKS.
7. Operator hanya dapat menyetujui/menolak KRS mahasiswa dari fakultas & prodi tempat ia bertugas.
8. Presensi dan input nilai hanya dapat dilakukan untuk mahasiswa dengan KRS `Approve`, mendukung finalisasi nilai, dan perhitungan KHS (`StudyResult` & `StudyResultGrade`) menghasilkan huruf mutu, IPS, dan IPK sesuai konfigurasi aktif.
