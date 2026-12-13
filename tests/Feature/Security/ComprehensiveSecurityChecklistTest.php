<?php

use App\Enums\StudentStatus;
use App\Models\Attendance;
use App\Models\Fee;
use App\Models\FeeGroup;
use App\Models\Schedule;
use App\Models\Student;
use App\Models\StudyPlan;
use App\Models\Teachers;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\DemoActivitySeeder;
use Illuminate\Support\Facades\Log;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
});

test('contact endpoint rate limits above 5 requests in 10 minutes', function () {
    for ($i = 1; $i <= 5; $i++) {
        $this->post(route('public.contact.store'), [
            'name' => "Pengirim {$i}",
            'email' => "pengirim{$i}@example.com",
            'subject' => 'Pertanyaan Akademik',
            'message' => 'Mohon informasi jadwal pendaftaran ulang semester baru.',
            'website' => '',
        ])->assertRedirect();
    }

    $this->post(route('public.contact.store'), [
        'name' => 'Pengirim 6',
        'email' => 'pengirim6@example.com',
        'subject' => 'Pertanyaan Akademik',
        'message' => 'Mohon informasi jadwal pendaftaran ulang semester baru.',
        'website' => '',
    ])->assertStatus(429);
});

test('table queries sanitize non-whitelisted sort parameters and cap per_page at 100', function () {
    $admin = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();

    $response = $this->actingAs($admin)
        ->get(route('admin.students.index', [
            'sort' => 'users.password; DROP TABLE users;--',
            'direction' => 'sideways',
            'per_page' => 99999,
        ]))
        ->assertOk();

    // Assert paginated meta per_page is capped at 100 and SQL did not crash
    $props = $response->original->getData()['page']['props'];
    expect($props['students']['per_page'])->toBe(100);
});

test('authenticated routes include cache-control no-store and security headers', function () {
    $studentUser = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();

    $response = $this->actingAs($studentUser)
        ->get(route('student.dashboard'))
        ->assertOk();

    expect($response->headers->get('X-Frame-Options'))->toBe('SAMEORIGIN');
    expect($response->headers->get('X-Content-Type-Options'))->toBe('nosniff');
    expect(strtolower((string) $response->headers->get('Cache-Control')))->toContain('no-store');
});

test('midtrans finish redirect query spoofing cannot mark tuition paid and operator cannot create privileged roles', function () {
    $operatorUser = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $studentUser = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();
    $student = $studentUser->student;
    $activeYear = activeAcademicYear();
    $feeGroup = FeeGroup::query()->firstOrFail();

    $fee = Fee::query()->create([
        'fee_code' => 'UKT-SPOOF-1',
        'student_id' => $student->id,
        'fee_group_id' => $feeGroup->id,
        'academic_year_id' => $activeYear->id,
        'semester' => $student->semester,
        'total_amount' => 3000000,
        'paid_amount' => 0,
        'remaining_amount' => 3000000,
        'status' => 'Belum Bayar',
    ]);

    // Passing fake Midtrans query parameters on student fee page does nothing to DB
    $this->actingAs($studentUser)
        ->get(route('student.fees.show', [
            'fee' => $fee->id,
            'transaction_status' => 'settlement',
            'status_code' => '200',
            'gross_amount' => '3000000.00',
        ]))
        ->assertOk();

    expect($fee->fresh()->paid_amount)->toBe(0);
    expect($fee->fresh()->status->value)->toBe('Belum Bayar');

    // Passing role='Admin' inside Operator's student creation payload still forces role = 'Student'
    $this->actingAs($operatorUser)
        ->post(route('operator.students.store'), [
            'name' => 'Student Role Force',
            'email' => 'spoof-role@akadema.ac.id',
            'password' => 'Secret123!',
            'student_number' => '2026777001',
            'faculty_id' => $operatorUser->operator->faculty_id,
            'department_id' => $operatorUser->operator->department_id,
            'fee_group_id' => $feeGroup->id,
            'batch' => 2026,
            'semester' => 1,
            'status' => StudentStatus::ACTIVE->value,
            'role' => 'Admin',
        ])
        ->assertRedirect();

    $createdUser = User::query()->where('email', 'spoof-role@akadema.ac.id')->firstOrFail();
    expect($createdUser->hasRole('Admin'))->toBeFalse();
    expect($createdUser->hasRole('Student'))->toBeTrue();
});

test('failed midtrans signature logs security warning and optional DemoActivitySeeder populates realistic academic demo data', function () {
    Log::spy();
    config()->set('midtrans.server_key', 'SB-Mid-server-audit');

    $this->postJson(route('webhooks.midtrans'), [
        'order_id' => 'ORD-BAD-SIG',
        'status_code' => '200',
        'gross_amount' => '100000.00',
        'signature_key' => 'tampered-sig',
        'transaction_status' => 'settlement',
    ])->assertForbidden();

    Log::shouldHaveReceived('warning')->once();

    $this->seed(DemoActivitySeeder::class);

    expect(User::role('Admin')->count())->toBeGreaterThanOrEqual(3);
    expect(\App\Models\Operator::query()->count())->toBeGreaterThanOrEqual(12);
    expect(Teachers::query()->count())->toBe(50);
    expect(Student::query()->count())->toBe(900);
    expect(\App\Models\Course::query()->count())->toBeGreaterThanOrEqual(78);
    expect(Schedule::query()->count())->toBeGreaterThanOrEqual(78);
    expect(StudyPlan::query()->count())->toBeGreaterThanOrEqual(500);
    expect(Fee::query()->count())->toBeGreaterThanOrEqual(700);
    expect(Attendance::query()->count())->toBeGreaterThanOrEqual(200);
    expect(\App\Models\Classroom::query()->whereDoesntHave('students')->count())->toBe(0);
    expect(\App\Models\Classroom::query()->whereDoesntHave('schedules')->count())->toBe(0);
    expect(Teachers::query()->whereDoesntHave('schedules')->count())->toBe(0);
    expect(Schedule::query()->whereDoesntHave('studyPlans')->count())->toBe(0);
});
