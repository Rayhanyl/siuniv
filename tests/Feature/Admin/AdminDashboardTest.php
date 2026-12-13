<?php

use App\Enums\FeeInvoiceStatus;
use App\Enums\StudyPlanStatus;
use App\Models\ContactMessage;
use App\Models\Fee;
use App\Models\FeeGroup;
use App\Models\Student;
use App\Models\StudyPlan;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('admin dashboard renders summary KPIs, chart distributions, faculty breakdown, and recent activity', function () {
    $this->seed(DatabaseSeeder::class);

    $admin = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();
    $student = Student::query()->firstOrFail();
    $activeYear = activeAcademicYear();
    $feeGroup = FeeGroup::query()->firstOrFail();

    Fee::query()->create([
        'fee_code' => 'UKT-2026-0001',
        'student_id' => $student->id,
        'fee_group_id' => $feeGroup->id,
        'academic_year_id' => $activeYear->id,
        'semester' => 1,
        'total_amount' => 3000000,
        'paid_amount' => 1500000,
        'remaining_amount' => 1500000,
        'status' => FeeInvoiceStatus::PARTIAL->value,
    ]);

    StudyPlan::query()->create([
        'student_id' => $student->id,
        'academic_year_id' => $activeYear->id,
        'status' => StudyPlanStatus::PENDING->value,
        'semester' => 1,
    ]);

    ContactMessage::query()->create([
        'name' => 'Pengunjung Kampus',
        'email' => 'pengunjung@example.com',
        'subject' => 'Pertanyaan Pendaftaran',
        'message' => 'Mohon info jadwal penerimaan mahasiswa baru.',
        'is_read' => false,
    ]);

    $this->actingAs($admin)
        ->get('/admin/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Dashboard')
            ->where('summary.kpis.faculties', 3)
            ->where('summary.kpis.departments', 6)
            ->where('summary.kpis.active_students', 1)
            ->where('summary.kpis.ukt_billed', 3000000)
            ->where('summary.kpis.ukt_collected', 1500000)
            ->where('summary.kpis.ukt_remaining', 1500000)
            ->where('summary.kpis.ukt_collection_rate', 50)
            ->where('summary.kpis.study_plans_total', 1)
            ->where('summary.kpis.study_plans_pending', 1)
            ->where('summary.kpis.unread_messages', 1)
            ->has('summary.charts.fee_distribution', 3)
            ->has('summary.charts.study_plan_distribution', 3)
            ->has('summary.faculties_breakdown', 3)
            ->has('summary.recent_messages', 1)
            ->has('summary.recent_articles', 4)
        );
});

test('non-admin users and guests cannot access admin dashboard', function () {
    $this->seed(DatabaseSeeder::class);

    $this->get('/admin/dashboard')->assertRedirect('/login');

    $operator = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $teacher = User::query()->where('email', 'dosen@akadema.ac.id')->firstOrFail();
    $student = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();

    $this->actingAs($operator)->get('/admin/dashboard')->assertForbidden();
    $this->actingAs($teacher)->get('/admin/dashboard')->assertForbidden();
    $this->actingAs($student)->get('/admin/dashboard')->assertForbidden();
});
