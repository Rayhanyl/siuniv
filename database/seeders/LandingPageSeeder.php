<?php

namespace Database\Seeders;

use App\Enums\ArticleCategory;
use App\Enums\ArticleStatus;
use App\Enums\FaqCategory;
use App\Models\Article;
use App\Models\Faq;
use App\Models\Testimonial;
use App\Models\UniversityProfile;
use App\Models\User;
use Illuminate\Database\Seeder;

class LandingPageSeeder extends Seeder
{
    public function run(): void
    {
        UniversityProfile::updateOrCreate(
            ['id' => 1],
            [
                'university_name' => 'Universitas Nusantara Digital',
                'tagline' => 'Didukung Platform AKADEMA — Tata Kelola Akademik Modern & Terintegrasi',
                'accreditation' => 'Akreditasi Institusi Unggul',
                'rector_name' => 'Prof. Dr. Hendra Wijaya, M.Sc.',
                'rector_message' => 'Kami berkomitmen menghadirkan pendidikan tinggi berkualitas dengan dukungan tata kelola akademik digital yang transparan, presisi, dan berorientasi masa depan.',
                'history' => 'Didirikan sebagai institusi pendidikan tinggi berbasis riset dan teknologi, kami terus berinovasi dalam menyelenggarakan layanan akademik terpadu.',
                'vision' => 'Menjadi universitas unggul berdaya saing global yang berlandaskan integritas dan inovasi teknologi.',
                'mission' => "1. Menyelenggarakan pendidikan tinggi berkualitas.\n2. Mengembangkan riset terapan yang berdampak bagi masyarakat.\n3. Mengimplementasikan tata kelola akademik digital yang akuntabel.",
                'pmb_description' => 'Informasi lengkap penerimaan mahasiswa baru jalur reguler, prestasi, dan beasiswa.',
                'pmb_schedule' => 'Gelombang 1: Januari–Maret | Gelombang 2: April–Juni | Gelombang 3: Juli–Agustus',
                'pmb_requirements' => 'Fotokopi ijazah/SKL terlegalisir, rapor semester 1–5, KTP/KK, dan pas foto terbaru.',
                'email' => 'admisi@akadema.ac.id',
                'phone' => '(021) 555-0192',
                'whatsapp' => '6281234567890',
                'service_hours' => 'Senin–Jumat, 08.00–16.00 WIB',
                'address' => 'Jl. Pendidikan Raya No. 10, Jakarta Selatan',
            ],
        );

        $admin = User::query()->where('email', 'admin@akadema.ac.id')->first();

        $articles = [
            [
                'slug' => 'pembukaan-pengisian-krs-semester-ganjil-2026-2027',
                'title' => 'Pembukaan Pengisian KRS Semester Ganjil 2026/2027',
                'category' => ArticleCategory::ANNOUNCEMENT->value,
                'excerpt' => 'Mahasiswa aktif yang telah melunasi minimal cicilan pertama UKT kini dapat mengajukan KRS melalui portal AKADEMA.',
                'content' => "Masa pengisian Kartu Rencana Studi (KRS) Semester Ganjil 2026/2027 telah resmi dibuka.\n\nPastikan Anda telah menyelesaikan pembayaran UKT minimal termin pertama agar akses pengajuan KRS terbuka otomatis pada akun masing-masing.",
                'status' => ArticleStatus::PUBLISHED->value,
                'published_at' => now()->subDays(2),
            ],
            [
                'slug' => 'panduan-pembayaran-ukt-bertahap-via-akadema',
                'title' => 'Panduan Pembayaran UKT Bertahap melalui AKADEMA',
                'category' => ArticleCategory::NEWS->value,
                'excerpt' => 'Ketahui skema pembayaran cicilan UKT hingga 3 termin beserta syarat aktivasi KRS dan akses KHS.',
                'content' => "Sistem AKADEMA mendukung pembayaran UKT secara penuh maupun bertahap sesuai kebijakan program studi.\n\nUntuk mengikuti pengisian KRS, mahasiswa minimal menyelesaikan termin pertama sebesar 50% dari total UKT. Pelunasan penuh sebesar 100% diperlukan sebelum penerbitan KHS akhir semester.",
                'status' => ArticleStatus::PUBLISHED->value,
                'published_at' => now()->subDays(5),
            ],
            [
                'slug' => 'beasiswa-prestasi-akademik-tahun-2026',
                'title' => 'Program Beasiswa Prestasi Akademik Tahun 2026',
                'category' => ArticleCategory::SCHOLARSHIP->value,
                'excerpt' => 'Kesempatan beasiswa potongan UKT bagi mahasiswa berprestasi dengan IPK minimal 3.50.',
                'content' => "Universitas membuka pendaftaran Beasiswa Prestasi Akademik bagi mahasiswa aktif minimal semester 3.\n\nInformasi persyaratan lengkap dapat dikonsultasikan langsung dengan operator program studi masing-masing.",
                'status' => ArticleStatus::PUBLISHED->value,
                'published_at' => now()->subDays(8),
            ],
        ];

        foreach ($articles as $article) {
            Article::updateOrCreate(
                ['slug' => $article['slug']],
                [
                    ...$article,
                    'user_id' => $admin?->id,
                ],
            );
        }

        $testimonials = [
            [
                'name' => 'Raka Pratama',
                'role_or_batch' => 'Alumni 2024',
                'department_name' => 'Teknik Informatika',
                'quote' => 'Pengurusan KRS, pemantauan jadwal kuliah, hingga cetak KHS terasa jauh lebih cepat dan tertata sejak menggunakan portal digital terpadu.',
                'is_active' => true,
                'sort_order' => 1,
            ],
            [
                'name' => 'Siti Rahmawati',
                'role_or_batch' => 'Mahasiswa Berprestasi 2025',
                'department_name' => 'Teknik Informatika',
                'quote' => 'Fitur transparansi cicilan UKT dan rekap presensi sangat membantu mahasiswa merencanakan studi setiap semester.',
                'is_active' => true,
                'sort_order' => 2,
            ],
        ];

        foreach ($testimonials as $item) {
            Testimonial::firstOrCreate(
                ['name' => $item['name'], 'role_or_batch' => $item['role_or_batch']],
                $item,
            );
        }

        $faqs = [
            [
                'question' => 'Bagaimana cara mendapatkan akun untuk masuk ke portal AKADEMA?',
                'answer' => 'Akun mahasiswa, dosen, dan operator dibuat langsung oleh admin atau operator program studi agar terhubung dengan NIM/NIDN serta prodi masing-masing.',
                'category' => FaqCategory::GENERAL->value,
                'sort_order' => 1,
            ],
            [
                'question' => 'Apa syarat agar dapat mengajukan KRS semester berjalan?',
                'answer' => 'Mahasiswa harus berstatus Aktif, masa pengisian KRS sedang dibuka, dan telah menyelesaikan pembayaran UKT minimal termin pertama (DP).',
                'category' => FaqCategory::ACADEMIC->value,
                'sort_order' => 2,
            ],
            [
                'question' => 'Apakah pembayaran UKT dapat dicicil?',
                'answer' => 'Ya, pembayaran UKT dapat dilakukan lunas maupun bertahap sesuai kebijakan cicilan yang berlaku pada semester berjalan.',
                'category' => FaqCategory::UKT->value,
                'sort_order' => 3,
            ],
            [
                'question' => 'Mengapa KHS belum dapat dicetak meskipun nilai sudah diinput dosen?',
                'answer' => 'Akses lihat dan cetak KHS semester berjalan terbuka otomatis setelah tagihan UKT pada semester tersebut lunas 100%.',
                'category' => FaqCategory::UKT->value,
                'sort_order' => 4,
            ],
        ];

        foreach ($faqs as $faq) {
            Faq::firstOrCreate(
                ['question' => $faq['question']],
                [...$faq, 'is_active' => true],
            );
        }
    }
}
