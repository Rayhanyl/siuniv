# DESIGN.MD — Panduan Identitas Merek & Sistem Desain AKADEMA (SIUNIV)

**Versi Dokumen:** 1.0 (Final Locked)  
**Tanggal:** 13 Desember 2026  
**Referensi:** [PRD.md](../01-product/PRD.md) (v1.5), [01-ARCHITECTURE.md](./01-ARCHITECTURE.md) (v1.2), [03-VALIDATION.md](./03-VALIDATION.md) (v1.2)  

Dokumen ini menjadi acuan resmi standar visual, identitas merek, tipografi, palet warna, komponen antarmuka, dan pola loading (**Skeleton**) untuk aplikasi **AKADEMA** (*Sistem Informasi Akademik Terpadu*).

---

## 1. Identitas Merek (Brand Identity)

| Elemen | Nilai Standar | Sumber Implementasi |
| :--- | :--- | :--- |
| **Nama Aplikasi** | **AKADEMA** | `resources/js/lib/brand.js` (`BRAND.name`) |
| **Subjudul** | **Sistem Informasi Akademik Terpadu** | `resources/js/lib/brand.js` (`BRAND.subtitle`) |
| **Tagline** | *Tata Kelola Akademik Modern, Presisi, & Terintegrasi* | `resources/js/lib/brand.js` (`BRAND.tagline`) |
| **Bahasa Antarmuka** | Bahasa Indonesia penuh | Seluruh halaman, label, validasi, dan halaman error |
| **Karakter Visual** | Akademik Modern, Berwibawa, Presisi, Bersih | Nuansa **Deep Navy + Gold/Amber** |

### Logo & Favicon
- **Favicon**: [`public/favicon.svg`](../../public/favicon.svg) (dirujuk oleh [`resources/views/app.blade.php`](../../resources/views/app.blade.php)).
- **Komponen Logo**: [`resources/js/Components/ApplicationLogo.jsx`](../../resources/js/Components/ApplicationLogo.jsx) menyediakan:
  - `BrandMark`: emblem perisai akademik berwarna dasar Deep Navy (`#0F274A`), garis aksen emas (`#D4A037`), monogram `A` putih ivory (`#F8FAFC`), dan titik bintang emas (`#E3B341`).
  - `ApplicationLogo`: mendukung prop `showWordmark`, `showSubtitle`, `inverted` (untuk latar belakang gelap/navy), dan `markClassName`.

---

## 2. Sistem Warna (Color System)

Palet utama **AKADEMA** menggabungkan **Deep Navy** sebagai warna otoritas akademik dan **Gold/Amber** sebagai aksen keunggulan.

### A. Token CSS (`shadcn/ui` Variables)
Didefinisikan pada [`resources/css/app.css`](../../resources/css/app.css) untuk mode terang (`:root`) dan mode gelap (`.dark`):

| Token | Mode Terang (`:root` HSL) | Fungsi |
| :--- | :--- | :--- |
| `--background` | `210 33% 98%` | Latar permukaan aplikasi |
| `--foreground` | `218 55% 11%` | Warna teks utama |
| `--card` | `0 0% 100%` | Latar kartu / panel konten |
| `--primary` | `216 66% 17%` | Deep Navy untuk tombol & elemen utama |
| `--primary-foreground` | `45 100% 97%` | Teks di atas warna primary |
| `--secondary` | `214 32% 93%` | Permukaan sekunder / tombol sekunder |
| `--accent` | `42 78% 92%` | Sorotan lembut bernuansa emas |
| `--accent-foreground` | `36 68% 26%` | Teks di atas aksen emas |
| `--destructive` | `0 76% 52%` | Aksi destruktif / error |
| `--border` / `--input` | `214 25% 88%` / `214 24% 84%` | Garis pemisah & border input |
| `--radius` | `0.625rem` | Radius standar komponen UI |

### B. Skala Warna Tailwind Kustom
Dikonfigurasi di [`tailwind.config.js`](../../tailwind.config.js):
- **`navy` (`50`–`950`)**: Warna utama `navy-900` (`#0f274a`) dan `navy-950` (`#091830`) untuk hero, sidebar/panel gelap, judul utama, dan tombol primer.
- **`gold` (`50`–`900`)**: Warna aksen `gold-500` (`#d4a037`) dan `gold-400` (`#e3b341`) untuk CTA utama di latar gelap, indikator aktif, badge sorotan, dan progress bar Inertia (`#D4A037` di [`resources/js/app.jsx`](../../resources/js/app.jsx)).
- **Meta Theme Color**: `#0F274A` pada [`resources/views/app.blade.php`](../../resources/views/app.blade.php).

---

## 3. Tipografi (Typography)

- **Keluarga Font**: **Poppins** (bobot `400`, `500`, `600`, `700`, `800`).
- **Sumber Font**: Bunny Fonts dimuat pada [`resources/views/app.blade.php`](../../resources/views/app.blade.php).
- **Konfigurasi Tailwind** ([`tailwind.config.js`](../../tailwind.config.js)):
  - `fontFamily.sans`: `['Poppins', ...defaultTheme.fontFamily.sans]`
  - `fontFamily.display`: `['Poppins', ...defaultTheme.fontFamily.sans]`

### Hierarki Teks Standar
- **Display / Hero Heading**: `font-display font-bold tracking-tight` (`text-3xl` hingga `text-5xl`).
- **Page Header**: `text-xl font-bold leading-tight text-navy-950`.
- **Section Heading**: `text-lg font-bold text-navy-950`.
- **Body & Deskripsi**: `text-sm leading-relaxed text-slate-600`.
- **Label Form**: `text-sm font-semibold text-navy-900`.

---

## 4. Arsitektur Layout & Halaman

### A. Portal Publik (`resources/js/Layouts/PublicLayout.jsx` & `resources/js/Pages/Public/`)
Dirancang modular menggunakan [`PublicNavbar.jsx`](../../resources/js/Layouts/Partials/PublicNavbar.jsx), [`PublicFooter.jsx`](../../resources/js/Layouts/Partials/PublicFooter.jsx), serta partials pada `resources/js/Pages/Public/Partials/` (`HeroSection.jsx`, `StatsSection.jsx`, `RectorProfileSection.jsx`, `FacultySection.jsx`, `CampusLifeSection.jsx`, `TestimonialSection.jsx`, `ArticleSection.jsx`, `PmbBannerSection.jsx`, `FaqAccordion.jsx`, `PublicPageBanner.jsx`):
- Halaman utama [`Home.jsx`](../../resources/js/Pages/Public/Home.jsx) merakit seluruh section publik berbasis data CMS & master data kampus.
- Halaman pendukung meliputi [`About.jsx`](../../resources/js/Pages/Public/About.jsx), [`Admission.jsx`](../../resources/js/Pages/Public/Admission.jsx), [`Contact.jsx`](../../resources/js/Pages/Public/Contact.jsx), `Programs/{Index,Show}.jsx`, dan `Articles/{Index,Show}.jsx`.
- CTA **Portal SIAKAD / Buka Dasbor** ditempatkan satu kali di navbar atas (`PublicNavbar`) agar tidak berulang di Hero atau Banner bawah.

### B. Layout Autentikasi (`resources/js/Layouts/GuestLayout.jsx`)
- **Desktop (`lg:grid-cols-12`)**:
  - Panel kiri (`lg:col-span-5`): Latar gradient Deep Navy dengan logo `ApplicationLogo` (`inverted`), tagline, dan 3 sorotan keunggulan sistem.
  - Panel kanan (`lg:col-span-7`): Navigasi kembali ke Beranda, judul/subjudul halaman, dan kartu form `rounded-2xl border bg-white shadow-xl`.
- Digunakan oleh halaman `Login.jsx`, `ForgotPassword.jsx`, `ResetPassword.jsx`, `VerifyEmail.jsx`, `ConfirmPassword.jsx`, dan `ForceChangePassword.jsx`.

### C. Layout Portal Terotentikasi (`resources/js/Layouts/AuthenticatedLayout.jsx`)
- Menggunakan shell sidebar + topbar modular ([`AppSidebar.jsx`](../../resources/js/Layouts/Partials/AppSidebar.jsx) dan [`AppTopbar.jsx`](../../resources/js/Layouts/Partials/AppTopbar.jsx)):
  - `AppSidebar` menampilkan menu peran dari `resources/js/lib/navigation.js` dan satu tautan **Portal Publik Kampus** di bagian footer sidebar.
  - `AppTopbar` menampilkan garis aksen gradient atas (`from-navy-950 via-navy-800 to-gold-500`), badge Tahun Akademik aktif, dan dropdown profil pengguna (`Profil Akun`, `Keluar`).

### D. Halaman Error (`resources/js/Pages/Errors/`)
- `403.jsx`, `404.jsx`, dan `500.jsx` berbagi template [`ErrorPageView.jsx`](../../resources/js/Pages/Errors/Partials/ErrorPageView.jsx) berbahasa Indonesia dengan tautan kembali ke Beranda dan Dasbor.

---

## 5. Sistem Loading & Skeleton

Setiap perpindahan halaman maupun pemuatan konten menerapkan **Skeleton** agar transisi antarmuka terasa halus tanpa layar kosong (*blank flash*).

### Komponen & Hook
1. **Base Component**: [`resources/js/Components/ui/skeleton.jsx`](../../resources/js/Components/ui/skeleton.jsx) (`Skeleton` dengan animasi `animate-pulse`).
2. **Preset Skeleton Halaman**: [`resources/js/Components/shared/PageSkeletons.jsx`](../../resources/js/Components/shared/PageSkeletons.jsx):
   - `DashboardSkeleton`: Banner sambutan + 4 kartu metrik/modul.
   - `TableSkeleton`: Toolbar filter + tabel dengan prop `rows` dan `columns` dinamis + paginasi.
   - `FormSkeleton`: Kartu formulir dengan prop `fields`.
   - `AuthFormSkeleton`: Kerangka kartu login/autentikasi.
   - `LandingSkeleton`: Kerangka halaman beranda publik.
3. **Hook Navigasi Inertia (SSR-Safe)**: [`resources/js/hooks/useInertiaLoading.js`](../../resources/js/hooks/useInertiaLoading.js) (`useInertiaLoading`):
   - Berlangganan event `router.on('start')` dan `router.on('finish')` di dalam `useEffect`.
   - Secara default hanya aktif pada navigasi `GET` non-prefetch (`onlyGet = true`) agar pengiriman form (`POST`/`PATCH`/`PUT`) tetap menampilkan tombol loading inline dan error validasi secara stabil.

### Konvensi Pemakaian Skeleton pada Modul Baru (Sprint 1–4)
- **Halaman Tabel/Index**: Kirim prop `skeleton={<TableSkeleton />}` ke `AuthenticatedLayout`.
- **Halaman Form Create/Edit/Profil**: Kirim prop `skeleton={<FormSkeleton fields={...} />}` ke `AuthenticatedLayout`.
- **Halaman Dasbor**: Gunakan default `DashboardSkeleton` dari `AuthenticatedLayout`.
- **Submit Form**: Gunakan state `processing` dari Inertia `useForm` untuk menonaktifkan tombol submit (`disabled={processing}`) dan menampilkan teks status (*Memproses...* / *Menyimpan...*).

---

## 6. Aturan Teknis & Konsistensi UI

1. **Hindari Tombol Berulang (Single-Action Rule)**: Dilarang menampilkan beberapa tombol atau tautan CTA dengan fungsi, tujuan route, atau teks yang sama di dalam satu halaman/tampilan. Contoh: tombol masuk ke portal (`Portal SIAKAD` / `Buka Dasbor`) cukup di `PublicNavbar`, akses `Profil Akun` cukup di dropdown `AppTopbar`, dan tautan `Portal Publik Kampus` cukup di footer `AppSidebar` (tanpa diulang di banner sambutan dasbor maupun topbar).
2. **Kompatibilitas SSR (`vite build --ssr`)**: Dilarang mengakses `window` atau `document` di top-level modul; gunakan di dalam `useEffect` atau lakukan pengecekan `typeof window !== 'undefined'`.
3. **Modularitas Komponen**: Target maksimal 200–250 baris per halaman React; pecah bagian besar ke `Partials/`, `Components/shared/`, atau `Components/domain/`.
4. **Anti-Duplikasi Form**: Modul yang dipakai bersama oleh `Admin` dan `Operator` menempatkan form bersama di `Components/domain/forms/` dengan prop `routePrefix` dan `lockedScope`.
5. **Upload Gambar Aman**: Validasi di client hanya `image/jpeg`, `image/png`, `image/webp` (maksimal `2 MB`, tolak `.svg`). Untuk request edit/update yang membawa file via Inertia, kirim via `POST` dengan `_method: 'patch'`/`'put'` dan `forceFormData: true`.
6. **Konfirmasi & Umpan Balik**: Gunakan `AlertDialog` untuk aksi destruktif/krusial dan tampilkan `flash_message` dari server secara konsisten.
