<?php

use App\Enums\ArticleCategory;
use App\Enums\ArticleStatus;
use App\Enums\FaqCategory;
use App\Models\Article;
use App\Models\ContactMessage;
use App\Models\Faq;
use App\Models\Testimonial;
use App\Models\UniversityProfile;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;

test('non-admin roles cannot access admin cms endpoints', function () {
    $this->seed(DatabaseSeeder::class);

    $operator = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $student = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();

    $this->actingAs($operator)->get('/admin/cms/university-profile')->assertForbidden();
    $this->actingAs($student)->get('/admin/cms/articles')->assertForbidden();
    $this->actingAs($operator)->post('/admin/cms/faqs', [])->assertForbidden();
});

test('admin can update university profile with safe image and maps embed validation', function () {
    Storage::fake('public');
    $this->seed(DatabaseSeeder::class);

    $admin = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();

    Cache::put('university_profile_shared', ['stale' => true], 600);

    // Reject invalid maps embed URL and SVG upload
    $this->actingAs($admin)
        ->from('/admin/cms/university-profile')
        ->patch('/admin/cms/university-profile', [
            'university_name' => 'Universitas AKADEMA',
            'maps_embed_url' => 'https://evil.example.com/maps',
            'logo' => UploadedFile::fake()->create('logo.svg', 10, 'image/svg+xml'),
        ])
        ->assertSessionHasErrors(['maps_embed_url', 'logo']);

    $logo = UploadedFile::fake()->image('logo.png', 200, 200);

    $this->actingAs($admin)
        ->patch('/admin/cms/university-profile', [
            'university_name' => 'Universitas AKADEMA Nusantara',
            'tagline' => 'Unggul dan Berintegritas',
            'maps_embed_url' => 'https://www.google.com/maps/embed?pb=!1m18!1m12',
            'instagram_url' => 'https://instagram.com/akadema',
            'logo' => $logo,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/admin/cms/university-profile');

    $profile = UniversityProfile::query()->first();

    expect($profile->university_name)->toBe('Universitas AKADEMA Nusantara')
        ->and($profile->logo)->not->toBeNull()
        ->and(Cache::has('university_profile_shared'))->toBeFalse();

    Storage::disk('public')->assertExists($profile->logo);
});

test('admin can create, edit, and delete articles with unique slugs and safe thumbnails', function () {
    Storage::fake('public');
    $this->seed(DatabaseSeeder::class);

    $admin = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();

    $thumb1 = UploadedFile::fake()->image('cover1.jpg', 600, 400);

    $this->actingAs($admin)
        ->post('/admin/cms/articles', [
            'title' => 'Berita Akademik Terbaru',
            'category' => ArticleCategory::NEWS->value,
            'excerpt' => 'Ringkasan berita akademik terbaru kampus.',
            'content' => 'Ini adalah konten lengkap berita akademik terbaru minimal dua puluh karakter.',
            'status' => ArticleStatus::PUBLISHED->value,
            'thumbnail' => $thumb1,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/admin/cms/articles');

    $this->actingAs($admin)
        ->post('/admin/cms/articles', [
            'title' => 'Berita Akademik Terbaru',
            'category' => ArticleCategory::ANNOUNCEMENT->value,
            'excerpt' => 'Ringkasan pengumuman kedua dengan judul sama.',
            'content' => 'Ini adalah konten lengkap pengumuman kedua dengan judul yang sama.',
            'status' => ArticleStatus::DRAFT->value,
        ])
        ->assertSessionHasNoErrors();

    $first = Article::query()->where('slug', 'berita-akademik-terbaru')->first();
    $second = Article::query()->where('slug', 'berita-akademik-terbaru-2')->first();

    expect($first)->not->toBeNull()
        ->and($first->published_at)->not->toBeNull()
        ->and($second)->not->toBeNull();

    Storage::disk('public')->assertExists($first->thumbnail);

    $this->actingAs($admin)
        ->put("/admin/cms/articles/{$first->id}", [
            'title' => 'Berita Akademik Diperbarui',
            'category' => ArticleCategory::NEWS->value,
            'excerpt' => 'Ringkasan diperbarui.',
            'content' => 'Konten artikel yang telah diperbarui dengan panjang minimal valid.',
            'status' => ArticleStatus::PUBLISHED->value,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/admin/cms/articles');

    expect($first->fresh()->slug)->toBe('berita-akademik-diperbarui');

    $oldThumb = $first->thumbnail;
    $this->actingAs($admin)
        ->delete("/admin/cms/articles/{$first->id}")
        ->assertRedirect('/admin/cms/articles');

    expect(Article::query()->find($first->id))->toBeNull();
    Storage::disk('public')->assertMissing($oldThumb);
});

test('admin can manage testimonials, faqs, and contact messages safely', function () {
    Storage::fake('public');
    $this->seed(DatabaseSeeder::class);

    $admin = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();

    // Testimonial CRUD
    $this->actingAs($admin)
        ->post('/admin/cms/testimonials', [
            'name' => 'Dimas Pratama',
            'role_or_batch' => 'Alumni 2025',
            'department_name' => 'Teknik Informatika',
            'quote' => 'Sistem AKADEMA sangat membantu mahasiswa memantau perkuliahan.',
            'photo' => UploadedFile::fake()->image('dimas.webp', 300, 300),
            'is_active' => true,
            'sort_order' => 5,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/admin/cms/testimonials');

    $testimonial = Testimonial::query()->where('name', 'Dimas Pratama')->firstOrFail();
    Storage::disk('public')->assertExists($testimonial->photo);

    $this->actingAs($admin)
        ->delete("/admin/cms/testimonials/{$testimonial->id}")
        ->assertRedirect('/admin/cms/testimonials');

    expect(Testimonial::query()->find($testimonial->id))->toBeNull();

    // FAQ CRUD
    $this->actingAs($admin)
        ->post('/admin/cms/faqs', [
            'question' => 'Bagaimana cara mencetak KHS?',
            'answer' => 'KHS dapat dicetak setelah seluruh tagihan UKT semester berjalan lunas.',
            'category' => FaqCategory::UKT->value,
            'is_active' => true,
            'sort_order' => 10,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/admin/cms/faqs');

    $faq = Faq::query()->where('question', 'Bagaimana cara mencetak KHS?')->firstOrFail();

    $this->actingAs($admin)
        ->put("/admin/cms/faqs/{$faq->id}", [
            'question' => 'Bagaimana cara mencetak KHS semester?',
            'answer' => 'KHS tersedia setelah UKT lunas 100%.',
            'category' => FaqCategory::ACADEMIC->value,
            'is_active' => false,
            'sort_order' => 11,
        ])
        ->assertSessionHasNoErrors();

    expect($faq->fresh()->is_active)->toBeFalse();

    // Contact message toggle read & delete + table query safety
    $msg = ContactMessage::query()->create([
        'name' => 'Calon Mahasiswa',
        'email' => 'calon@example.com',
        'subject' => 'Tanya Biaya UKT',
        'message' => 'Mohon informasi rincian golongan UKT terbaru.',
        'is_read' => false,
    ]);

    $this->actingAs($admin)
        ->get('/admin/cms/contact-messages?sort=invalid_column;drop&per_page=9999')
        ->assertOk();

    $this->actingAs($admin)
        ->patch("/admin/cms/contact-messages/{$msg->id}/toggle-read")
        ->assertRedirect('/admin/cms/contact-messages');

    expect($msg->fresh()->is_read)->toBeTrue();

    $this->actingAs($admin)
        ->delete("/admin/cms/contact-messages/{$msg->id}")
        ->assertRedirect('/admin/cms/contact-messages');

    expect(ContactMessage::query()->find($msg->id))->toBeNull();
});
