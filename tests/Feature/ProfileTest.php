<?php

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('profile page is displayed with role identity metadata', function () {
    $this->seed(\Database\Seeders\DatabaseSeeder::class);

    $studentUser = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();

    $this->actingAs($studentUser)
        ->get('/profile')
        ->assertOk()
        ->assertInertia(fn (\Inertia\Testing\AssertableInertia $page) => $page
            ->component('Profile/Edit')
            ->where('auth.user.name', 'Nadia Putri Pratama')
            ->where('auth.user.email', 'mahasiswa@akadema.ac.id')
            ->where('auth.user.role_name', 'Student')
            ->where('emailVerified', true)
            ->where('identity.role', 'Student')
            ->where('identity.identifier', '2026010001')
            ->where('identity.faculty', 'Fakultas Teknik dan Informatika')
            ->where('identity.department', 'Teknik Informatika')
        );
});

test('profile information can be updated', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->patch('/profile', [
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/profile');

    $user->refresh();

    $this->assertSame('Test User', $user->name);
    $this->assertSame('test@example.com', $user->email);
    $this->assertNull($user->email_verified_at);
});

test('profile avatar rejects svg uploads and accepts safe raster images', function () {
    Storage::fake('public');

    $user = User::factory()->create();

    $svgFile = UploadedFile::fake()->create('xss.svg', 10, 'image/svg+xml');

    $this->actingAs($user)
        ->from('/profile')
        ->patch('/profile', [
            'name' => $user->name,
            'email' => $user->email,
            'avatar' => $svgFile,
        ])
        ->assertSessionHasErrors('avatar');

    $pngFile = UploadedFile::fake()->image('avatar.png', 200, 200);

    $this->actingAs($user)
        ->patch('/profile', [
            'name' => $user->name,
            'email' => $user->email,
            'avatar' => $pngFile,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/profile');

    $user->refresh();
    expect($user->avatar)->not->toBeNull();
    Storage::disk('public')->assertExists($user->avatar);
});

test('email verification status is unchanged when the email address is unchanged', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->patch('/profile', [
            'name' => 'Test User',
            'email' => $user->email,
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/profile');

    $this->assertNotNull($user->refresh()->email_verified_at);
});

test('self-service account deletion is disabled', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->delete('/profile', [
            'password' => 'password',
        ]);

    $response->assertMethodNotAllowed();
    $this->assertNotNull($user->fresh());
});
