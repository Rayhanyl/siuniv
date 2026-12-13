# Dokumentasi Validasi Backend & Frontend — AKADEMA (SIUNIV)

**Versi Dokumen:** 1.2 (Final Locked)  
**Tanggal:** 13 Desember 2026  
**Referensi:** [PRD.md](../01-product/PRD.md) (v1.5), [02-SECURITY.md](./02-SECURITY.md) (v1.4), [DESIGN.MD](./DESIGN.MD) (v1.0)  
**Bahasa Pesan Error:** Bahasa Indonesia penuh

---

## 1. Prinsip & Arsitektur Validasi

AKADEMA (SIUNIV) menerapkan prinsip **Dual-Layer Validation**:

1. **Frontend Validation (UX & Fast Feedback)**
   - Menggunakan Inertia `useForm` (`data`, `setData`, `errors`, `setError`, `clearErrors`, `processing`), atribut HTML5 dasar (`required`, `min`, `max`, `type="email"`), dan helper validator JavaScript sebelum `post`/`put`/`patch` dikirim.
   - **Tujuan:** Memberikan umpan balik instan tanpa reload (misal: total bobot nilai belum 100%, jam selesai $\le$ jam mulai, ukuran file $> 2$ MB, nominal cicilan kurang dari DP), mencegah *double-submit* dengan `disabled={processing}`, serta menampilkan pesan error server dari Inertia (`errors.<field>`) melalui komponen `<InputError />` dan toast `sonner`.
2. **Backend Validation (Sumber Kebenaran Mutlak / Authoritative)**
   - Menggunakan **Laravel `FormRequest`** (`authorize()`, `rules()`, `messages()`, `attributes()`) ditambah validasi aturan bisnis/concurrency di **Service / Controller** (`DB::transaction()` + `lockForUpdate()`).
   - **Tujuan:** Menjamin keamanan dan integritas data meskipun request dikirim langsung via cURL/Postman atau memodifikasi DOM browser.

---

## 2. Standar & Aturan Validasi Global (Reusable)

### A. Pola Implementasi Backend (`FormRequest`)
- Setiap aksi `store` dan `update` (serta aksi bisnis seperti `approve`, `reject`, `pay`, `finalize`) wajib memakai `FormRequest` khusus.
- Method `authorize()` wajib memeriksa role dan cakupan data (misal Operator hanya untuk prodi miliknya).
- Seluruh pesan validasi (`messages()`) dan nama field (`attributes()`) menggunakan **Bahasa Indonesia** yang jelas dan informatif.
- Error aturan bisnis lintas tabel yang terjadi di luar rule field tunggal dikembalikan melalui `ValidationException::withMessages([...])` atau `flashMessage(..., MessageType::ERROR)`.

### B. Pola Implementasi Frontend (React + Inertia)
- Setiap field form menampilkan `<InputError message={errors.<field>} />` tepat di bawah input dan menandai border input berwarna merah saat ada error.
- Gunakan `onChange` yang memanggil `clearErrors('<field>')` agar pesan error langsung hilang saat pengguna memperbaiki isian.
- Untuk upload gambar, validasi di client sebelum preview/submit:
  - Hanya izinkan `image/jpeg`, `image/png`, `image/webp` (**tolak `.svg`**).
  - Ukuran maksimal `2 * 1024 * 1024` byte (2 MB).
- **Aturan Wajib Upload File pada Update (`PUT`/`PATCH` via Inertia):** PHP tidak mem-parsing `multipart/form-data` pada request HTTP `PUT`/`PATCH`. Seluruh form edit yang membawa input file (Avatar Profil, Logo Fakultas, Foto Mahasiswa/Dosen/Testimoni, Thumbnail Artikel, Profil Universitas) **wajib** dikirim via `POST` dengan payload `_method: 'put'` (atau `_method: 'patch'`) dan `forceFormData: true`. Field gambar lama bersifat opsional (`nullable`) saat edit jika tidak diganti.

### C. Aturan Global Reusable

| Jenis Input | Validasi Backend (Laravel) | Validasi Frontend (React) |
| :--- | :--- | :--- |
| **Upload Gambar** (Avatar, Logo, Thumbnail, Foto) | `nullable` (atau `required` saat wajib), `'file'`, `'mimes:jpg,jpeg,png,webp'`, `'max:2048'`, `'dimensions:max_width=4000,max_height=4000'` | `accept="image/jpeg,image/png,image/webp"`, cek `file.size <= 2097152` & tipe MIME sebelum preview |
| **URL Eksternal** (Sosmed, Link) | `'nullable'`, `'url:https'`, `'max:500'` | `type="url"`, cek awalan `https://` |
| **Embed Google Maps** | `'nullable'`, `'url:https'`, regex/prefix whitelist `https://www.google.com/maps/embed` | Cek awalan `https://www.google.com/maps/embed` + tampilkan info format embed |
| **Parameter Tabel** (`index`) | `sort` di-whitelist per controller, `direction`: `'in:asc,desc'`, `per_page`: `'integer|min:1|max:100'`, `search`: `'nullable|string|max:100'` | Dropdown `per_page` (10, 25, 50, 100), debounce search 300ms |

---

## 3. Spesifikasi Validasi per Modul (Backend & Frontend)

### Modul 1: Autentikasi, Ganti Password Wajib & Profil

| Aksi / Form | Validasi Backend | Validasi Frontend |
| :--- | :--- | :--- |
| **Login** (`LoginRequest`) | `email`: `required\|string\|email`<br>`password`: `required\|string`<br>`remember`: `boolean`<br>Rate limit 5x per `email+IP`. | `email` required & format email; `password` required; disable submit saat `processing`; reset password onFinish. |
| **Lupa / Reset Password** | `email`: `required\|email` (respons status generik)<br>`token`: `required`<br>`password`: `required\|confirmed\|min:8` (`Rules\Password::defaults()`). | Konfirmasi kecocokan `password === password_confirmation` sebelum submit; indikator min 8 karakter. |
| **Wajib Ganti Password Awal** (`must_change_password`) | `password`: `required\|confirmed\|min:8\|different:current_password` (atau tidak sama dengan password lama); set `must_change_password = false`. | Wajib isi password baru & konfirmasi cocok; tampilkan banner/halaman paksa ganti password. |
| **Update Profil** (`ProfileUpdateRequest`) | `name`: `required\|string\|max:255`<br>`email`: `required\|lowercase\|email\|max:255\|unique:users,email,{id}`<br>`avatar`: Aturan Upload Gambar Global.<br>*(Jika mengubah email sensitif, minta `current_password` bila diterapkan)* | Validasi nama tidak kosong, format email valid, preview & cek ukuran/tipe avatar. |
| **Update Password** | `current_password`: `required\|current_password`<br>`password`: `required\|confirmed\|min:8` | Pastikan password baru & konfirmasi sama; clear field saat selesai. |
| **Hapus Akun Mandiri** (`ProfileController@destroy`) | **Dinonaktifkan (`403` / route dihapus)** untuk mencegah Mahasiswa/Dosen/Operator menghapus akun akademik dan riwayat tagihan/nilainya sendiri. Pengelolaan non-aktif/hapus hanya oleh Admin/Operator. | Hapus section `DeleteUserForm` dari halaman `/profile`. |

---

### Modul 2: Master Data Akademik

| Entitas | Validasi Backend | Validasi Frontend |
| :--- | :--- | :--- |
| **Fakultas** (`faculties`) | `name`: `required\|string\|max:255`<br>`code`: `required\|string\|max:20\|alpha_dash\|unique:faculties,code,{id}`<br>`logo`: Aturan Upload Gambar Global<br>`description`: `nullable\|string\|max:5000`<br>*Delete guard:* tolak hapus jika masih punya `departments` atau `students`. | `name` & `code` required; auto-uppercase tampilan kode; validasi file logo. |
| **Program Studi** (`departments`) | `faculty_id`: `required\|exists:faculties,id`<br>`name`: `required\|string\|max:255`<br>`code`: `required\|string\|max:20\|alpha_dash\|unique:departments,code,{id}`<br>`degree`: `required\|in:D3,S1,S2,S3`<br>`accreditation`: `nullable\|string\|max:50`<br>`description`: `nullable\|string\|max:5000`<br>*Delete guard:* tolak hapus jika masih punya `students`/`courses`. | Select Fakultas wajib dipilih; Select Jenjang (`D3`/`S1`/`S2`/`S3`); `name` & `code` required. |
| **Tahun Akademik** (`academic_years`) | `name`: `required\|string\|max:50` (misal `2026/2027`)<br>`start_date`: `required\|date`<br>`end_date`: `required\|date\|after:start_date`<br>`semester`: `required\|in:Ganjil,Genap` (kombinasi `name + semester` wajib **unik**)<br>`is_active`: `boolean` (jika `true`, nonaktifkan lainnya via DB transaction; **tolak** menonaktifkan satu-satunya tahun akademik yang sedang aktif agar selalu ada 1 tahun aktif)<br>`is_krs_open`: `boolean`<br>`is_grade_open`: `boolean`<br>*Delete guard:* tolak hapus jika sudah dipakai di `schedules`/`fees`/`study_plans`. | Pastikan `end_date > start_date` secara instan sebelum submit; konfirmasi `AlertDialog` saat mengaktifkan tahun akademik baru. |
| **Kelas** (`classrooms`) | `faculty_id`: `required\|exists:faculties,id`<br>`department_id`: `required\|exists:departments,id` (wajib milik `faculty_id` tersebut)<br>`academic_year_id`: `required\|exists:academic_years,id`<br>`name`: `required\|string\|max:100` (kombinasi `department_id + academic_year_id + name` wajib **unik**)<br>*Delete guard:* tolak hapus jika masih punya `students`/`schedules`. | Cascade dropdown: pilih Fakultas → filter Prodi milik fakultas itu; seluruh field wajib diisi. |
| **Mata Kuliah** (`courses`) | `faculty_id`: `required\|exists:faculties,id`<br>`department_id`: `required\|exists:departments,id` (milik `faculty_id`)<br>`teacher_id`: `nullable\|exists:teachers,id` (koordinator)<br>`academic_year_id`: `nullable\|exists:academic_years,id`<br>`code`: `required\|string\|max:30\|unique:courses,code,{id}`<br>`name`: `required\|string\|max:255`<br>`credit`: `required\|integer\|min:1\|max:12`<br>`semester`: `required\|integer\|min:1\|max:14`<br>*Delete guard:* tolak hapus jika masih dipakai di `schedules`/`study_result_grades`. | Cascade dropdown Fakultas → Prodi; input angka `credit` (1–12) dan `semester` (1–14) tervalidasi. |
| **Golongan UKT** (`fee_groups`) | `group`: `required\|integer\|min:1\|max:20\|unique:fee_groups,group,{id}`<br>`amount`: `required\|integer\|min:0` (perubahan nominal hanya berlaku untuk tagihan baru, tidak mengubah `fees.total_amount` yang sudah terbit)<br>*Delete guard:* tolak hapus jika masih dipakai di `students`/`fees`. | Input angka bulat `group >= 1` dan format rupiah `amount >= 0`. |

---

### Modul 3: Manajemen Civitas, Operator & Naik Semester Massal

| Entitas / Aksi | Validasi Backend | Validasi Frontend |
| :--- | :--- | :--- |
| **Operator** (`operators` — Admin only) | `name`: `required\|string\|max:255`<br>`email`: `required\|email\|max:255\|unique:users,email,{user_id}`<br>`password`: `required\|min:8` saat create (`nullable\|min:8` saat update)<br>`employee_number`: `required\|string\|max:50\|unique:operators,employee_number,{id}`<br>`faculty_id`: `required\|exists:faculties,id`<br>`department_id`: `required\|exists:departments,id` (milik `faculty_id`)<br>`avatar`: Aturan Upload Gambar Global.<br>Role dipaksa `Operator` di server. | Cascade Fakultas → Prodi; validasi email, NIP wajib, password min 8 karakter saat buat akun baru. |
| **Dosen** (`teachers`) | `name`, `email`, `password` (sama seperti di atas)<br>`teacher_number`: `required\|string\|max:50\|unique:teachers,teacher_number,{id}`<br>`academic_title`: `nullable\|string\|max:100`<br>`faculty_id` & `department_id`: wajib valid (jika Operator, dipaksa sama dengan scope Operator!).<br>Role dipaksa `Teacher` di server. | Untuk Operator, field Fakultas & Prodi otomatis terisi dan terkunci (*disabled*) sesuai prodi Operator. |
| **Mahasiswa** (`students`) | `name`, `email`, `password` (sama seperti di atas)<br>`student_number`: `required\|string\|max:50\|unique:students,student_number,{id}`<br>`faculty_id`, `department_id`: wajib valid & cocok scope Operator<br>`classroom_id`: `nullable\|exists:classrooms,id` (harus milik `department_id` mahasiswa)<br>`fee_group_id`: `required\|exists:fee_groups,id`<br>`semester`: `required\|integer\|min:1\|max:14`<br>`batch`: `required\|integer\|digits:4\|min:2000\|max:2100`<br>`status`: `required\|in:Aktif,Cuti,Lulus,Non-Aktif`<br>Role dipaksa `Student` di server. | Cascade Fakultas → Prodi → Kelas; validasi angkatan 4 digit, semester 1–14, pilihan status & golongan UKT wajib. |
| **Naik Semester Massal** | `department_id`: `required\|exists:departments,id` (dipaksa scope Operator jika Operator)<br>`batch`: `nullable\|integer\|digits:4`<br>`from_semester`: `required\|integer\|min:1\|max:13`<br>`target_classroom_id`: `nullable\|exists:classrooms,id` (wajib milik `department_id` yang sama)<br>Hanya memproses mahasiswa berstatus `Aktif`; dibungkus `DB::transaction()`. | Tampilkan preview jumlah mahasiswa `Aktif` yang akan dinaikkan semesternya sebelum konfirmasi `AlertDialog`. |

---

### Modul 4: Penjadwalan Kuliah (`schedules`)

| Aksi | Validasi Backend | Validasi Frontend |
| :--- | :--- | :--- |
| **Create / Update Jadwal** | `faculty_id` & `department_id`: wajib valid (dan sesuai scope Operator)<br>`course_id`: `required\|exists:courses,id` (milik `department_id`)<br>`teacher_id`: `required\|exists:teachers,id` (diizinkan lintas prodi untuk dosen MKU)<br>`classroom_id`: `required\|exists:classrooms,id` (milik `department_id` & `academic_year_id`)<br>`academic_year_id`: `required\|exists:academic_years,id`<br>`room`: `required\|string\|max:100` (misal `"R.301"` atau `"Daring"`)<br>`day_of_week`: `required\|in:Senin,Selasa,Rabu,Kamis,Jumat,Sabtu,Minggu`<br>`start_time`: `required\|date_format:H:i`<br>`end_time`: `required\|date_format:H:i\|after:start_time`<br>`quota`: `required\|integer\|min:1\|max:500` (saat update, `quota >= jumlah peserta KRS Approve saat ini`)<br>**Cek Bentrok 3 Arah** (pada `academic_year_id` & `day_of_week` sama, rentang waktu beririsan `existing_start < new_end && existing_end > new_start`, abaikan ID sendiri saat update):<br>1. Bentrok `classroom_id`<br>2. Bentrok `teacher_id`<br>3. Bentrok `room` (kecuali `strtolower(room) === 'daring'`). | Cascade Prodi → Mata Kuliah & Kelas; validasi instan `end_time > start_time` dan `quota >= 1`; tampilkan pesan error spesifik dari server bila terjadi bentrok kelas, dosen, atau ruangan. |

---

### Modul 5: Kebijakan Cicilan & Pembayaran UKT (`fee_settings`, `fees`, `fee_installments`)

| Aksi | Validasi Backend | Validasi Frontend |
| :--- | :--- | :--- |
| **Pengaturan Cicilan** (`fee_settings`) | `academic_year_id`: `nullable\|exists:academic_years,id`<br>`department_id`: `nullable\|exists:departments,id` (kombinasi `academic_year_id + department_id` wajib **unik**)<br>`allow_installment`: `required\|boolean`<br>`max_installments`: `required\|integer\|min:1\|max:12` (jika `allow_installment = false`, paksa `1`)<br>`min_first_installment_percent`: `required\|integer\|min:10\|max:100`<br>`min_installment_amount`: `required\|integer\|min:0`. | Disable input batas cicilan jika `allow_installment` dimatikan; validasi persentase 10–100%. |
| **Generate Tagihan UKT Massal** | `academic_year_id`: `required\|exists:academic_years,id`<br>`department_id`: `nullable\|exists:departments,id` (wajib scope Operator bila Operator)<br>Hanya untuk mahasiswa berstatus `Aktif` yang belum memiliki `fees` pada tahun akademik & semester mahasiswa tersebut; `total_amount` diambil dari `fee_groups.amount`. | Konfirmasi `AlertDialog` beserta estimasi jumlah mahasiswa penerima tagihan. |
| **Inisiasi Bayar / Cicilan UKT** (Mahasiswa) | Middleware `throttle:10,1` + `DB::transaction()` + `lockForUpdate()` pada `fees`:<br>- Tagihan milik `auth()->user()->student->id` & `remaining_amount > 0`.<br>- Tidak boleh ada transaksi `Tertunda` lain yang masih aktif.<br>- `amount`: `required\|integer\|min:1\|max:{remaining_amount}`.<br>- Jika `paid_amount == 0` (termin ke-1): jika mencicil, `amount >= ceil(total_amount * min_first_installment_percent / 100)`.<br>- Jika `remaining_amount > min_installment_amount`: `amount >= min_installment_amount`.<br>- Jika termin terakhir (`jumlah sukses + 1 == max_installments`): `amount === remaining_amount` (wajib lunas). | Tampilkan dua mode pilihan jelas: **Bayar Lunas** (mengisi `remaining_amount` otomatis) atau **Bayar Cicilan**; tampilkan info batas minimal DP/cicilan dan validasi real-time apakah nominal input valid sebelum memanggil Midtrans Snap. |
| **Batalkan Transaksi Tertunda** (Mahasiswa) | Hanya boleh untuk `fee_installments` milik mahasiswa sendiri yang masih berstatus `Tertunda`. | Konfirmasi `AlertDialog` sebelum membatalkan transaksi `Tertunda`. |
| **Verifikasi Manual** (Operator/Admin) | `status`: `required\|in:Sukses,Gagal`<br>Cek scope prodi Operator; hanya boleh memverifikasi transaksi `Tertunda`; update `paid_amount`, `remaining_amount`, `verified_by`, `paid_at` secara atomik. | Konfirmasi `AlertDialog` dengan detail mahasiswa, termin ke-n, dan nominal pembayaran. |
| **Webhook Midtrans** | Wajib `order_id`, `status_code`, `gross_amount`, `signature_key`, `transaction_status`; verifikasi SHA-512 `hash_equals()`; cocokkan nominal `(int) round((float) gross_amount) === (int) installment->amount`; cek `fraud_status` untuk `capture`; idempotent. | *(Tidak ada UI — endpoint server-to-server)* |

---

### Modul 6: Kartu Rencana Studi / KRS (`study_plans`)

| Aksi | Validasi Backend | Validasi Frontend |
| :--- | :--- | :--- |
| **Ajukan / Simpan KRS** (Mahasiswa) | - Mahasiswa berstatus `Aktif`, `academic_years.is_krs_open === true`, dan syarat DP UKT (`can_take_krs`) terpenuhi.<br>- Jika sudah punya `StudyPlan` di semester & tahun akademik aktif, statusnya harus `Pending` atau `Reject` (tolak jika sudah `Approve`).<br>- `schedule_ids`: `required\|array\|min:1`<br>- `schedule_ids.*`: `required\|integer\|distinct\|exists:schedules,id` (wajib pada `academic_year_id` aktif & `department_id` mahasiswa).<br>- **Validasi Bisnis Server-Side**:<br>  1. Tidak memilih 2 jadwal untuk `course_id` yang sama.<br>  2. Total SKS seluruh jadwal terpilih $\le$ batas SKS mahasiswa (default 24 atau sesuai IPS terakhir).<br>  3. Tidak ada jadwal bentrok (hari sama & jam beririsan) antar jadwal terpilih.<br>  4. Kuota tiap jadwal masih tersedia. | Hitung & tampilkan total SKS real-time saat mahasiswa mencentang mata kuliah; beri warning langsung dan cegah submit bila SKS melewati batas, ada bentrok jam/hari, mata kuliah kembar, atau kuota penuh (0 tersisa). |
| **Approve / Reject KRS** (Operator) | Cek scope `faculty_id` & `department_id` Operator.<br>Status saat ini harus `Pending`.<br>`status`: `required\|in:Approve,Reject`<br>`notes`: `required_if:status,Reject\|nullable\|string\|max:1000`.<br>Jika `Approve`: jalankan `DB::transaction()` + `lockForUpdate()` pada seluruh `schedules` di KRS untuk memastikan kuota tidak terlampaui saat eksekusi paralel; simpan `reviewed_by` & `reviewed_at`. | Saat klik **Tolak (Reject)**, buka modal wajib isi alasan (`notes`) sebelum submit; saat klik **Setujui (Approve)**, tampilkan konfirmasi `AlertDialog`. |

---

### Modul 7: Presensi Perkuliahan (`attendances`)

| Aksi | Validasi Backend | Validasi Frontend |
| :--- | :--- | :--- |
| **Simpan / Update Presensi** (Dosen) | - Verifikasi `schedule->teacher_id === auth()->user()->teacher->id` dan `schedule->academic_year_id === activeAcademicYear()->id`.<br>- `section`: `required\|integer\|min:1\|max:32`<br>- `attendances`: `required\|array\|min:1`<br>- `attendances.*.student_id`: `required\|exists:students,id` (**wajib** terdaftar di KRS `Approve` untuk `schedule_id` ini)<br>- `attendances.*.status`: `required\|boolean`. | Pilih pertemuan (`section`); sediakan tombol cepat **"Tandai Semua Hadir"**; validasi semua mahasiswa punya status hadir/tidak sebelum simpan. |

---

### Modul 8: Konfigurasi Penilaian, Input Nilai & KHS

| Aksi / Entitas | Validasi Backend | Validasi Frontend |
| :--- | :--- | :--- |
| **Konfigurasi Bobot Nilai** (`grade_weight_configs`) | `scope_type`: `required\|in:global,department,course` (hanya 1 konfigurasi aktif per kombinasi `scope_type + department_id + course_id + academic_year_id`)<br>- `global`: hanya Admin.<br>- `department`: wajib `department_id` (Operator sesuai prodinya).<br>- `course`: wajib `course_id` (Dosen sesuai mata kuliah yang diampu / Operator sesuai prodi).<br>`components`: `required\|array\|min:1`<br>`components.*.category`: `required\|string\|max:50\|distinct` (case-insensitive unik)<br>`components.*.weight`: `required\|numeric\|min:1\|max:100`<br>**Validasi Mutlak:** `array_sum(weights) == 100`. | Hitung total persentase bobot secara real-time (`Total: X%`); tampilkan badge hijau jika `100%` atau merah jika `!= 100%` dan nonaktifkan tombol simpan sampai tepat `100%`. |
| **Konfigurasi Skala Nilai** (`grade_scales`) | `scope_type`: `required\|in:global,department` (`global` hanya Admin, `department` Admin/Operator prodi; 1 set skala per `scope_type + department_id`)<br>`scales`: `required\|array\|min:2`<br>`scales.*.letter`: `required\|string\|max:2\|distinct`<br>`scales.*.min_score`: `required\|numeric\|min:0\|max:100`<br>`scales.*.max_score`: `required\|numeric\|gt:scales.*.min_score\|max:100`<br>`scales.*.weight_of_value`: `required\|numeric\|min:0\|max:4`<br>`scales.*.is_passing`: `required\|boolean`.<br>**Aturan Presisi Desimal:** Setelah diurutkan naik dari `0.00` hingga `100.00`, batas bawah terendah wajib `0.00`, batas atas tertinggi wajib `100.00`, selisih antar baris tepat `0.01` (misal `0.00–49.99`, `50.00–54.99`, ..., `90.00–100.00`), dan nilai akhir mata kuliah dibulatkan 2 desimal (`round($score, 2)`) sebelum pencocokan huruf mutu agar tidak ada skor jatuh di celah desimal. | Tabel interaktif edit rentang nilai (`step="0.01"`); cek instan di client bila ada celah/overlap dari `0.00` ke `100.00` sebelum submit. |
| **Input Nilai (`grades`)** (Dosen) | - `schedule->teacher_id === auth()->user()->teacher->id` & `academic_years.is_grade_open === true`.<br>- Tolak jika nilai kelas sudah difinalisasi (`is_locked === true`).<br>- `category`: wajib termasuk dalam komponen aktif konfigurasi bobot mata kuliah tersebut.<br>- `section`: `nullable\|integer\|min:1\|max:20`<br>- `grades.*.student_id`: wajib peserta KRS `Approve` jadwal tersebut.<br>- `grades.*.grade`: `required\|numeric\|min:0\|max:100`. | Input numerik `0–100` (step `0.01` atau integer); tampilkan pratinjau nilai akhir & huruf mutu secara real-time saat mengetik. |
| **Finalisasi / Buka Kunci Nilai** | - **Finalisasi (Dosen):** hanya untuk jadwal yang diampu; memastikan seluruh komponen bobot aktif memiliki nilai atau mengonfirmasi nilai kosong dianggap `0`; set `is_locked = true` dan hitung/simpan `StudyResult` + `StudyResultGrade`.<br>- **Buka Kunci (Admin/Operator):** verifikasi role & scope prodi Operator, catat log audit. | Konfirmasi `AlertDialog` saat **Finalisasi Nilai** dengan peringatan bahwa nilai tidak bisa diubah lagi oleh dosen setelah dikunci. |

---

### Modul 9: Landing Page Publik & CMS Admin

| Aksi / Entitas | Validasi Backend | Validasi Frontend |
| :--- | :--- | :--- |
| **Form Kontak Publik** (`POST /kontak`) | Middleware `throttle:5,10` + *honeypot* (`website` harus kosong `prohibited` / `max:0`)<br>`name`: `required\|string\|min:2\|max:100`<br>`email`: `required\|email\|max:150`<br>`subject`: `required\|string\|min:3\|max:150`<br>`message`: `required\|string\|min:10\|max:2000`. | Validasi seluruh field wajib, panjang minimal pesan 10 karakter, disable tombol saat `processing`, tampilkan toast sukses setelah terkirim. |
| **Profil Universitas & Info PMB** (`university_profiles`) | `university_name`: `required\|string\|max:255`<br>`tagline`, `accreditation`, `rector_name`: `nullable\|string\|max:255`<br>`rector_message`, `history`, `vision`, `mission`, `pmb_description`, `pmb_schedule`, `pmb_requirements`: `nullable\|string\|max:10000`<br>`logo`, `hero_image`, `rector_photo`: Aturan Upload Gambar Global<br>`email`: `nullable\|email\|max:150`<br>`phone`, `whatsapp`, `service_hours`: `nullable\|string\|max:100`<br>`address`: `nullable\|string\|max:500`<br>`maps_embed_url`: Whitelist Google Maps `https://www.google.com/maps/embed...`<br>`instagram_url`, `youtube_url`, `website_url`: `nullable\|url:https`. | Form bertab (*Profil Umum*, *Visi & Sambutan*, *Info PMB*, *Kontak & Maps*); validasi format URL `https://` dan file gambar sebelum submit. |
| **Artikel / Berita** (`articles`) | `title`: `required\|string\|max:255` (`slug` di-generate unik otomatis dengan suffix jika judul sama)<br>`category`: `required\|in:Berita,Pengumuman,Prestasi,Beasiswa`<br>`thumbnail`: Aturan Upload Gambar Global<br>`excerpt`: `required\|string\|max:500`<br>`content`: `required\|string\|min:20\|max:50000` (disimpan & dirender aman tanpa raw HTML)<br>`status`: `required\|in:Draft,Published`<br>`published_at`: `nullable\|date` (jika `Published` dan kosong, server otomatis mengisi `now()`). | Counter karakter untuk `excerpt` (maks 500), preview thumbnail, validasi minimal panjang konten. |
| **Testimoni** (`testimonials`) | `name`: `required\|string\|max:120`<br>`role_or_batch`: `required\|string\|max:120` (misal `"Alumni 2024"`)<br>`department_name`: `required\|string\|max:120`<br>`quote`: `required\|string\|min:10\|max:600`<br>`photo`: Aturan Upload Gambar Global<br>`is_active`: `boolean`<br>`sort_order`: `integer\|min:0\|max:999`. | Counter karakter untuk `quote` (maks 600), preview foto, validasi wajib isi. |
| **FAQ** (`faqs`) | `question`: `required\|string\|min:5\|max:255`<br>`answer`: `required\|string\|min:5\|max:2000`<br>`category`: `required\|in:Umum,PMB,Akademik,UKT`<br>`is_active`: `boolean`<br>`sort_order`: `integer\|min:0\|max:999`. | Validasi pertanyaan & jawaban tidak kosong, select kategori wajib. |

---

## 4. Checklist Pengujian Validasi (Pest & Manual)

- [ ] Setiap `FormRequest` memiliki unit/feature test untuk kasus **valid** dan **invalid** (field wajib kosong, format salah, duplikat `unique`, batasan `min`/`max`).
- [ ] Pesan error validasi Laravel muncul tepat di `<InputError />` masing-masing field di React (tanpa halaman blank atau uncaught exception).
- [ ] Uji validasi bisnis kompleks di Pest: bentrok jadwal 3 arah, kuota KRS penuh, batas SKS KRS, minimal DP cicilan ke-1, total bobot nilai $\neq 100\%$, rentang skala nilai celah/overlap, dan honeypot form kontak.
