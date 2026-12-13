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
                'tagline' => 'Didukung Platform AKADEMA — Tata Kelola Akademik Modern, Presisi, & Terintegrasi',
                'accreditation' => 'Akreditasi Institusi Unggul',
                'rector_name' => 'Prof. Dr. Hendra Wijaya, M.Sc.',
                'rector_message' => 'Kami berkomitmen menghadirkan pendidikan tinggi berkualitas dengan dukungan tata kelola akademik digital yang transparan, presisi, dan berorientasi masa depan. Melalui ekosistem kampus terpadu, setiap mahasiswa didampingi untuk bertumbuh secara akademik maupun profesional.',
                'history' => 'Didirikan pada tahun 2008 sebagai institusi pendidikan tinggi berbasis riset dan teknologi, Universitas Nusantara Digital terus berinovasi dalam menyelenggarakan layanan akademik terpadu, kolaborasi industri nasional dan internasional, serta pengembangan talenta digital unggul.',
                'vision' => 'Menjadi universitas unggul berdaya saing global yang berlandaskan integritas, riset terapan, dan inovasi teknologi pada tahun 2035.',
                'mission' => "1. Menyelenggarakan pendidikan tinggi berkualitas berbasis kurikulum adaptif dan relevan dengan kebutuhan industri.\n2. Mengembangkan riset terapan dan pengabdian masyarakat yang memberikan dampak nyata.\n3. Mengimplementasikan tata kelola akademik digital yang akuntabel, transparan, dan berorientasi pelayanan civitas.",
                'pmb_description' => 'Penerimaan Mahasiswa Baru Tahun Akademik 2026/2027 terbuka melalui jalur Reguler, Prestasi Akademik/Non-Akademik, serta Beasiswa Unggulan dengan dukungan skema UKT berkeadilan dan cicilan bertahap.',
                'pmb_schedule' => "Gelombang 1 (Early Bird): Januari – Maret 2026\nGelombang 2 (Reguler): April – Juni 2026\nGelombang 3 (Akhir): Juli – Agustus 2026",
                'pmb_requirements' => "1. Fotokopi ijazah SMA/SMK/MA atau Surat Keterangan Lulus (SKL) terlegalisir.\n2. Rapor semester 1 s.d. 5 untuk pendaftar jalur Prestasi/Beasiswa.\n3. Fotokopi KTP/Kartu Pelajar dan Kartu Keluarga (KK).\n4. Pas foto berwarna terbaru ukuran 3x4 dan 4x6.\n5. Sertifikat prestasi akademik/non-akademik (opsional untuk jalur prestasi).",
                'email' => 'admisi@akadema.ac.id',
                'phone' => '(021) 555-0192',
                'whatsapp' => '6281234567890',
                'service_hours' => 'Senin–Jumat, 08.00–16.00 WIB',
                'address' => 'Jl. Pendidikan Raya No. 10, Kebayoran Baru, Jakarta Selatan 12160',
                'instagram_url' => 'https://instagram.com/universitasnusantaradigital',
                'youtube_url' => 'https://youtube.com/@universitasnusantaradigital',
                'website_url' => 'https://akadema.ac.id',
            ],
        );

        $admin = User::query()->where('email', 'admin@akadema.ac.id')->first();

        $articles = [
            [
                'slug' => 'pembukaan-pengisian-krs-semester-ganjil-2026-2027',
                'title' => 'Pembukaan Pengisian KRS Semester Ganjil 2026/2027',
                'category' => ArticleCategory::ANNOUNCEMENT->value,
                'excerpt' => 'Mahasiswa aktif yang telah melunasi minimal cicilan pertama UKT kini dapat mengajukan KRS melalui portal AKADEMA.',
                'content' => "Masa pengisian Kartu Rencana Studi (KRS) Semester Ganjil 2026/2027 telah resmi dibuka bagi seluruh mahasiswa aktif di lingkungan Universitas Nusantara Digital.\n\nPastikan Anda telah menyelesaikan pembayaran UKT minimal termin pertama (50% dari tagihan semester) melalui kanal pembayaran resmi agar akses pengajuan KRS terbuka otomatis pada akun masing-masing.\n\nSetelah memilih mata kuliah bebas bentrok jadwal, Operator Program Studi akan melakukan verifikasi dan persetujuan KRS secara daring sebelum perkuliahan dimulai.",
                'status' => ArticleStatus::PUBLISHED->value,
                'published_at' => now()->subDays(1),
            ],
            [
                'slug' => 'panduan-pembayaran-ukt-bertahap-via-akadema',
                'title' => 'Panduan Pembayaran UKT Bertahap melalui AKADEMA',
                'category' => ArticleCategory::NEWS->value,
                'excerpt' => 'Ketahui skema pembayaran cicilan UKT hingga 3 termin beserta syarat aktivasi KRS dan akses KHS akhir semester.',
                'content' => "Sistem AKADEMA mendukung pembayaran Uang Kuliah Tunggal (UKT) secara penuh maupun bertahap hingga 3 kali termin sesuai kebijakan program studi.\n\nUntuk mengikuti pengisian KRS, mahasiswa minimal menyelesaikan termin pertama sebesar 50% dari total tagihan UKT. Pembayaran dapat dilakukan langsung melalui portal menggunakan Virtual Account, QRIS, maupun verifikasi loket kampus.\n\nPelunasan penuh sebesar 100% diperlukan sebelum penerbitan dan pencetakan Kartu Hasil Studi (KHS) pada akhir semester.",
                'status' => ArticleStatus::PUBLISHED->value,
                'published_at' => now()->subDays(3),
            ],
            [
                'slug' => 'beasiswa-prestasi-akademik-tahun-2026',
                'title' => 'Program Beasiswa Prestasi Akademik & Talenta Digital 2026',
                'category' => ArticleCategory::SCHOLARSHIP->value,
                'excerpt' => 'Kesempatan beasiswa potongan UKT hingga 100% bagi mahasiswa berprestasi dengan IPK minimal 3.50 maupun calon mahasiswa unggul.',
                'content' => "Universitas Nusantara Digital kembali membuka program Beasiswa Prestasi Akademik dan Talenta Digital bagi mahasiswa aktif maupun calon mahasiswa baru Tahun Akademik 2026/2027.\n\nPenerima beasiswa berhak mendapatkan keringanan UKT mulai dari 50% hingga 100% serta pendampingan riset dan inkubasi karier.\n\nInformasi jadwal seleksi dan berkas persyaratan dapat dilihat pada halaman Informasi PMB atau dikonsultasikan langsung dengan bagian Kemahasiswaan dan Operator Program Studi.",
                'status' => ArticleStatus::PUBLISHED->value,
                'published_at' => now()->subDays(5),
            ],
            [
                'slug' => 'tim-informatika-raih-juara-inovasi-ai-nasional-2026',
                'title' => 'Tim Mahasiswa Teknik Informatika Raih Juara 1 Inovasi AI Nasional',
                'category' => ArticleCategory::ACHIEVEMENT->value,
                'excerpt' => 'Delegasi mahasiswa FTI berhasil mengungguli 120 tim perguruan tinggi lewat solusi analitik energi kampus cerdas.',
                'content' => "Kabar membanggakan datang dari mahasiswa Program Studi Teknik Informatika yang sukses meraih Juara 1 pada Kompetisi Inovasi Kecerdasan Buatan Nasional 2026.\n\nKarya bertajuk Smart Campus Energy Predictor tersebut memadukan model machine learning dan pemantauan sensor IoT untuk mengoptimalkan efisiensi listrik gedung perkuliahan.\n\nPrestasi ini menjadi bukti nyata kuatnya kultur riset terapan serta dukungan laboratorium komputasi di Universitas Nusantara Digital.",
                'status' => ArticleStatus::PUBLISHED->value,
                'published_at' => now()->subDays(7),
            ],
            [
                'slug' => 'kalender-akademik-dan-orientasi-mahasiswa-baru-2026',
                'title' => 'Jadwal Orientasi Mahasiswa Baru & Kuliah Perdana 2026/2027',
                'category' => ArticleCategory::ANNOUNCEMENT->value,
                'excerpt' => 'Simak rangkaian jadwal pengenalan kehidupan kampus, aktivasi akun SIAKAD, dan pekan pertama perkuliahan.',
                'content' => "Selamat datang kepada seluruh mahasiswa baru angkatan 2026 di Universitas Nusantara Digital.\n\nKegiatan Pengenalan Kehidupan Kampus bagi Mahasiswa Baru (PKKMB) akan dilaksanakan pada minggu terakhir bulan Agustus 2026, dilanjutkan dengan sesi aktivasi akun portal AKADEMA dan bimbingan akademik bersama dosen wali.\n\nPastikan seluruh calon mahasiswa memantau informasi resmi melalui menu Artikel & Pengumuman atau menghubungi layanan admisi.",
                'status' => ArticleStatus::PUBLISHED->value,
                'published_at' => now()->subDays(10),
            ],
            [
                'slug' => 'kolaborasi-industri-program-magang-merdeka-2026',
                'title' => 'Ekspansi Kerja Sama Industri untuk Program Magang Berdampak 2026',
                'category' => ArticleCategory::NEWS->value,
                'excerpt' => 'Lebih dari 45 perusahaan teknologi, perbankan, dan media nasional membuka jalur magang terkonversi SKS bagi mahasiswa.',
                'content' => "Universitas Nusantara Digital resmi memperluas kemitraan strategis bersama 45 mitra industri nasional guna memfasilitasi program magang terstruktur dan proyek industri.\n\nMahasiswa semester 6 ke atas dapat mengonversi pengalaman magang hingga 20 SKS sesuai persetujuan Ketua Program Studi dan dosen pembimbing lapangan.",
                'status' => ArticleStatus::PUBLISHED->value,
                'published_at' => now()->subDays(14),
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
                'name' => 'Raka Pratama, S.Kom.',
                'role_or_batch' => 'Alumni 2024 • Software Engineer',
                'department_name' => 'Teknik Informatika',
                'quote' => 'Pengurusan KRS, pemantauan jadwal kuliah, hingga cetak KHS terasa jauh lebih cepat dan tertata sejak menggunakan portal digital terpadu.',
                'is_active' => true,
                'sort_order' => 1,
            ],
            [
                'name' => 'Siti Rahmawati',
                'role_or_batch' => 'Mahasiswa Berprestasi 2025',
                'department_name' => 'Teknik Informatika',
                'quote' => 'Fitur transparansi cicilan UKT dan rekap presensi sangat membantu mahasiswa merencanakan studi setiap semester tanpa harus antre di loket.',
                'is_active' => true,
                'sort_order' => 2,
            ],
            [
                'name' => 'Dimas Aditya Putra, S.E.',
                'role_or_batch' => 'Alumni 2023 • Business Analyst',
                'department_name' => 'Manajemen Bisnis Digital',
                'quote' => 'Kurikulum yang dekat dengan praktik industri dan bimbingan dosen yang responsif membuat saya siap berkarier sejak sebelum wisuda.',
                'is_active' => true,
                'sort_order' => 3,
            ],
            [
                'name' => 'Nadia Kusuma Wardani',
                'role_or_batch' => 'Penerima Beasiswa Unggulan 2025',
                'department_name' => 'Sistem Informasi',
                'quote' => 'Lingkungan belajar kolaboratif dan fasilitas laboratorium riset modern mendorong kami aktif berkompetisi di tingkat nasional.',
                'is_active' => true,
                'sort_order' => 4,
            ],
        ];

        foreach ($testimonials as $item) {
            Testimonial::updateOrCreate(
                ['name' => $item['name']],
                $item,
            );
        }

        $faqs = [
            [
                'question' => 'Bagaimana cara mendapatkan akun untuk masuk ke portal AKADEMA?',
                'answer' => 'Akun mahasiswa, dosen, dan operator dibuat langsung oleh admin atau operator program studi agar terhubung dengan NIM/NIDN serta prodi masing-masing. Saat login pertama, pengguna diminta mengganti kata sandi demi keamanan.',
                'category' => FaqCategory::GENERAL->value,
                'sort_order' => 1,
            ],
            [
                'question' => 'Apa saja jalur pendaftaran Penerimaan Mahasiswa Baru (PMB) yang tersedia?',
                'answer' => 'Universitas membuka jalur Reguler (tes potensi akademik), jalur Prestasi Akademik/Non-Akademik (rapor & sertifikat), serta jalur Beasiswa Unggulan yang dibuka dalam 3 gelombang setiap tahun.',
                'category' => FaqCategory::PMB->value,
                'sort_order' => 2,
            ],
            [
                'question' => 'Apa syarat agar dapat mengajukan KRS semester berjalan?',
                'answer' => 'Mahasiswa harus berstatus Aktif, masa pengisian KRS pada tahun akademik berjalan sedang dibuka, dan telah menyelesaikan pembayaran UKT minimal termin pertama (DP).',
                'category' => FaqCategory::ACADEMIC->value,
                'sort_order' => 3,
            ],
            [
                'question' => 'Apakah pembayaran UKT dapat dicicil?',
                'answer' => 'Ya, pembayaran UKT dapat dilakukan lunas sekaligus maupun bertahap hingga 3 termin sesuai kebijakan cicilan yang berlaku pada semester berjalan.',
                'category' => FaqCategory::UKT->value,
                'sort_order' => 4,
            ],
            [
                'question' => 'Mengapa KHS belum dapat dicetak meskipun nilai sudah diinput dosen?',
                'answer' => 'Akses lihat dan cetak KHS semester berjalan terbuka otomatis setelah tagihan UKT pada semester tersebut lunas 100% (sisa tagihan Rp 0).',
                'category' => FaqCategory::UKT->value,
                'sort_order' => 5,
            ],
            [
                'question' => 'Bagaimana jika terdapat kendala jadwal kuliah bentrok saat pengisian KRS?',
                'answer' => 'Sistem AKADEMA mendeteksi bentrok jam/hari secara otomatis sebelum KRS dikirim. Mahasiswa dapat memilih kelas paralel lain yang masih memiliki kuota atau berkonsultasi dengan Operator Prodi.',
                'category' => FaqCategory::ACADEMIC->value,
                'sort_order' => 6,
            ],
        ];

        foreach ($faqs as $faq) {
            Faq::updateOrCreate(
                ['question' => $faq['question']],
                [...$faq, 'is_active' => true],
            );
        }
    }
}
