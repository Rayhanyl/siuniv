<?php

use App\Enums\ArticleCategory;
use App\Enums\ArticleStatus;
use App\Models\Article;
use App\Models\ContactMessage;
use App\Models\Faq;
use App\Models\Testimonial;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('landing page displays real database stats, faculties, published articles, active testimonials, and active faqs', function () {
    $this->seed(DatabaseSeeder::class);

    Article::query()->create([
        'title' => 'Artikel Draft Rahasia',
        'slug' => 'artikel-draft-rahasia',
        'category' => ArticleCategory::NEWS->value,
        'excerpt' => 'Ringkasan draft yang tidak boleh tampil ke publik.',
        'content' => 'Konten draft minimal dua puluh karakter untuk pengujian.',
        'status' => ArticleStatus::DRAFT->value,
    ]);

    Testimonial::query()->create([
        'name' => 'Testimoni Nonaktif',
        'role_or_batch' => 'Alumni 2020',
        'department_name' => 'Teknik Informatika',
        'quote' => 'Testimoni ini tidak aktif sehingga tidak boleh muncul di beranda.',
        'is_active' => false,
        'sort_order' => 99,
    ]);

    Faq::query()->create([
        'question' => 'Pertanyaan Nonaktif untuk Pengujian',
        'answer' => 'Jawaban nonaktif tidak boleh tampil di halaman utama.',
        'category' => 'Umum',
        'is_active' => false,
        'sort_order' => 99,
    ]);

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Public/Home')
            ->where('stats.faculties', 3)
            ->where('stats.departments', 6)
            ->where('stats.active_students', 1)
            ->has('faculties', 3)
            ->has('featuredDepartments', 6)
            ->has('articles', 6)
            ->has('testimonials', 4)
            ->has('faqs', 4)
            ->where('university_profile.university_name', 'Universitas Nusantara Digital')
        );
});

test('all public portal pages render successfully and hide draft articles', function () {
    $this->seed(DatabaseSeeder::class);

    Article::query()->create([
        'title' => 'Draft Pengumuman Internal',
        'slug' => 'draft-pengumuman-internal',
        'category' => ArticleCategory::ANNOUNCEMENT->value,
        'excerpt' => 'Draft pengumuman yang belum diterbitkan.',
        'content' => 'Konten draft pengumuman minimal dua puluh karakter.',
        'status' => ArticleStatus::DRAFT->value,
    ]);

    $this->get('/tentang')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Public/About'));

    $this->get('/program-studi?degree=D3')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Public/Programs/Index')
            ->has('departments', 1)
            ->where('departments.0.slug', 'manajemen-informatika')
        );

    $this->get('/program-studi/teknik-informatika')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Public/Programs/Show')
            ->where('department.name', 'Teknik Informatika')
            ->has('department.courses')
        );

    $this->get('/pmb')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Public/Admission')
            ->has('feeGroups', 4)
        );

    $this->get('/artikel')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Public/Articles/Index')
            ->has('articles.data', 6)
        );

    $this->get('/artikel/pembukaan-pengisian-krs-semester-ganjil-2026-2027')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Public/Articles/Show'));

    $this->get('/artikel/draft-pengumuman-internal')->assertNotFound();

    $this->get('/kontak')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Public/Contact'));
});

test('contact form validates input, blocks honeypot spam, stores messages, and enforces rate limit', function () {
    $this->post('/kontak', [
        'website' => 'https://spam-bot.example',
        'name' => 'Bot Spam',
        'email' => 'bot@example.com',
        'subject' => 'Promo Spam',
        'message' => 'Ini adalah pesan spam otomatis dari bot.',
    ])->assertSessionHasErrors('website');

    $this->post('/kontak', [
        'website' => '',
        'name' => 'Calon Mahasiswa',
        'email' => 'calon@example.com',
        'subject' => 'Tanya Jadwal PMB',
        'message' => 'Halo admin, kapan jadwal gelombang kedua dibuka?',
    ])->assertRedirect();

    expect(ContactMessage::query()->where('email', 'calon@example.com')->exists())->toBeTrue();

    // Throttle limit is 5 requests per 10 minutes (honeypot + valid above = 2 requests already)
    for ($i = 0; $i < 3; $i++) {
        $this->post('/kontak', [
            'website' => '',
            'name' => 'Pengirim '.$i,
            'email' => "user{$i}@example.com",
            'subject' => 'Pertanyaan Akademik',
            'message' => 'Mohon informasi terkait pembayaran cicilan UKT.',
        ])->assertRedirect();
    }

    $this->post('/kontak', [
        'website' => '',
        'name' => 'Pengirim Terlalu Banyak',
        'email' => 'rate@example.com',
        'subject' => 'Pertanyaan Akademik',
        'message' => 'Mohon informasi terkait pembayaran cicilan UKT.',
    ])->assertStatus(429);
});
