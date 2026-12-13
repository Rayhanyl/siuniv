# Dokumentasi Proyek — AKADEMA (SIUNIV)

Folder ini berisi seluruh spesifikasi produk, arsitektur kode, standar keamanan, aturan validasi, skema database, dan sistem desain yang menjadi acuan tunggal pengembangan **AKADEMA** (*Sistem Informasi Akademik Terpadu*, sebelumnya **SIUNIV** — Laravel 11 + Inertia.js + React + Tailwind CSS + shadcn/ui + Midtrans Snap).

---

## Struktur Direktori Dokumentasi

```text
documentation/
├── README.md                       # Indeks utama & urutan baca dokumentasi
├── 01-product/
│   └── PRD.md                      # Kebutuhan produk, alur bisnis, modul & roadmap
├── 02-technical/
│   ├── 01-ARCHITECTURE.md          # Struktur folder backend/frontend & aturan modularisasi
│   ├── 02-SECURITY.md              # Arsitektur keamanan, anti-IDOR, Midtrans & test checklist
│   ├── 03-VALIDATION.md            # Spesifikasi validasi backend (FormRequest) & frontend (useForm)
│   ├── 04-DATABASE.md              # Skema database AKADEMA, DBML code (dbdiagram.io) & ERD
│   └── DESIGN.MD                   # Identitas merek AKADEMA, warna, tipografi, skeleton & aturan UI
└── 03-guides/
    ├── 01-DEVELOPMENT-ROADMAP.md        # Panduan & checklist eksekusi development bertahap (Sprint 0–5)
    └── 02-DEPLOYMENT-AND-MAINTENANCE.md # Panduan deploy produksi, .env, & rencana pemeliharaan dependensi
```

---

## Daftar Dokumen & Urutan Baca Disarankan

| Urutan | Kategori | Dokumen | Versi | Status | Ringkasan Cakupan |
| :---: | :--- | :--- | :---: | :---: | :--- |
| **1** | Produk | [PRD.md](./01-product/PRD.md) | 1.5 | Final Locked | Visi produk, 4 role RBAC, 9 modul (SIAKAD + Cicilan UKT + Konfigurasi Nilai + Landing Page & CMS), gap analysis, out-of-scope, dan roadmap Sprint 0–5. |
| **2** | Teknis | [01-ARCHITECTURE.md](./02-technical/01-ARCHITECTURE.md) | 1.2 | Final Locked | Struktur folder Laravel (`routes/`, `Services/`, `Policies/`, `Controllers/`, `Requests/`) dan React (`Layouts/`, `Components/shared/`, `Components/domain/`, `Pages/`), serta aturan anti-duplikasi & performa Inertia. |
| **3** | Teknis | [02-SECURITY.md](./02-technical/02-SECURITY.md) | 1.4 | Final Locked | Keamanan autentikasi/sesi, RBAC + anti-IDOR, keamanan cicilan & webhook Midtrans, CSV/URL/upload safety, security headers, `no-store` cache, dan 17+ checklist test Pest. |
| **4** | Teknis | [03-VALIDATION.md](./02-technical/03-VALIDATION.md) | 1.2 | Final Locked | Dual-layer validation (Frontend React + Backend Laravel FormRequest & DB locking) untuk seluruh 9 modul beserta penanganan upload multipart Inertia (`_method`). |
| **5** | Teknis | [04-DATABASE.md](./02-technical/04-DATABASE.md) | 1.0 | Final Locked | Skema database lengkap **AKADEMA**, DBML code siap pakai untuk `dbdiagram.io`, diagram ERD Mermaid, dan daftar migrasi Sprint 0. |
| **6** | Teknis | [DESIGN.MD](./02-technical/DESIGN.MD) | 1.0 | Final Locked | Sistem desain **AKADEMA** (Deep Navy + Gold/Amber), tipografi **Poppins**, arsitektur layout publik & portal, sistem loading **Skeleton**, dan aturan *Single-Action* anti-tombol berulang. |
| **7** | Panduan | [01-DEVELOPMENT-ROADMAP.md](./03-guides/01-DEVELOPMENT-ROADMAP.md) | 1.0 | Active Guide | Status progres aktual & rencana eksekusi bertahap per sub-sprint (`Sprint 1B` s.d. `Sprint 5`) beserta *Definition of Done*. |
| **8** | Panduan | [02-DEPLOYMENT-AND-MAINTENANCE.md](./03-guides/02-DEPLOYMENT-AND-MAINTENANCE.md) | 1.0 | Active Guide | Konfigurasi `.env` produksi, urutan perintah deployment, `akadema:check-readiness`, data simulasi, dan rencana upgrade dependensi. |

---

## Panduan Pembaruan Dokumentasi

1. Setiap perubahan alur bisnis atau penambahan fitur baru wajib memperbarui [PRD.md](./01-product/PRD.md) terlebih dahulu, lalu menyesuaikan dokumen teknis terkait.
2. Gunakan tautan relatif (`./` atau `../`) untuk referensi antardokumen di dalam folder `documentation/` agar tetap portabel di semua editor dan repositori Git.
3. Dokumen panduan lanjutan seperti deployment (`03-guides/DEPLOYMENT.md`) atau panduan pengguna dapat ditambahkan mengikuti konvensi penomoran di atas.
