<?php

use App\Enums\StudentStatus;
use App\Http\Resources\UserSingleResource;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Http\Request;

test('seeders populate roles, master academic data, demo users, grading defaults, and cms', function () {
    $this->seed(DatabaseSeeder::class);

    $admin = User::query()->where('email', 'admin@akadema.ac.id')->first();
    $operator = User::query()->where('email', 'operator@akadema.ac.id')->first();
    $teacher = User::query()->where('email', 'dosen@akadema.ac.id')->first();
    $student = User::query()->where('email', 'mahasiswa@akadema.ac.id')->first();

    expect($admin)->not->toBeNull()
        ->and($admin->hasRole('Admin'))->toBeTrue()
        ->and($operator?->hasRole('Operator'))->toBeTrue()
        ->and($operator?->operator)->not->toBeNull()
        ->and($teacher?->hasRole('Teacher'))->toBeTrue()
        ->and($teacher?->teacher)->not->toBeNull()
        ->and($student?->hasRole('Student'))->toBeTrue()
        ->and($student?->student)->not->toBeNull()
        ->and(activeAcademicYear())->not->toBeNull();
});

test('authenticated users are redirected to their role dashboards and blocked from other roles', function () {
    $this->seed(DatabaseSeeder::class);

    $admin = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();
    $operator = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $teacher = User::query()->where('email', 'dosen@akadema.ac.id')->firstOrFail();
    $student = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();

    $this->actingAs($admin)->get('/dashboard')->assertRedirect('/admin/dashboard');
    $this->actingAs($operator)->get('/dashboard')->assertRedirect('/operator/dashboard');
    $this->actingAs($teacher)->get('/dashboard')->assertRedirect('/teacher/dashboard');
    $this->actingAs($student)->get('/dashboard')->assertRedirect('/student/dashboard');

    $this->actingAs($student)->get('/admin/dashboard')->assertForbidden();
    $this->actingAs($teacher)->get('/operator/dashboard')->assertForbidden();
    $this->actingAs($operator)->get('/admin/dashboard')->assertForbidden();
});

test('users with must_change_password are forced to change password before accessing dashboard', function () {
    $this->seed(DatabaseSeeder::class);

    $student = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();
    $student->update(['must_change_password' => true]);

    $this->actingAs($student)
        ->get('/student/dashboard')
        ->assertRedirect('/force-change-password');

    $this->actingAs($student)
        ->put('/force-change-password', [
            'current_password' => 'password',
            'password' => 'new-secure-password',
            'password_confirmation' => 'new-secure-password',
        ])
        ->assertRedirect('/dashboard');

    expect($student->fresh()->must_change_password)->toBeFalse();
});

test('non-active student is automatically logged out by EnsureUserIsActive middleware', function () {
    $this->seed(DatabaseSeeder::class);

    $studentUser = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();
    $studentUser->student->update(['status' => StudentStatus::NON_ACTIVE->value]);

    $response = $this->actingAs($studentUser)->get('/student/dashboard');

    $response->assertRedirect('/login');
    $this->assertGuest();
});

test('UserSingleResource exposes actual student fields rather than student id', function () {
    $this->seed(DatabaseSeeder::class);

    $studentUser = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();
    $payload = (new UserSingleResource($studentUser))->toArray(Request::create('/'));

    $studentPayload = is_callable($payload['student']) ? ($payload['student'])() : $payload['student'];

    expect($studentPayload['student_number'])->toBe('2026010001')
        ->and($studentPayload['batch'])->toBe(2026)
        ->and($studentPayload['semester'])->toBe(1);
});

test('helpers and security headers work as expected', function () {
    $this->seed(DatabaseSeeder::class);

    expect(getLetterGrade(90))->toBe('A')
        ->and(getLetterGrade(84.99))->toBe('B+')
        ->and(getWeightValue('A-'))->toBe(3.75)
        ->and(formatRupiah(1500000))->toBe('Rp 1.500.000')
        ->and(signatureMidtrans('ORD-1', '200', '1500000.00', 'secret'))
        ->toBe(hash('sha512', 'ORD-12001500000.00secret'));

    $studentUser = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();
    $response = $this->actingAs($studentUser)->get('/student/dashboard');

    $response->assertOk()
        ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
        ->assertHeader('X-Content-Type-Options', 'nosniff');

    expect($response->headers->get('Cache-Control'))->toContain('no-store');
});
