<?php

use App\Enums\FeeInvoiceStatus;
use App\Enums\StudentStatus;
use App\Enums\StudyPlanStatus;
use App\Models\Department;
use App\Models\Fee;
use App\Models\FeeGroup;
use App\Models\Student;
use App\Models\StudyPlan;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('operator dashboard displays department-scoped KPIs and blocks non-operator roles', function () {
    $this->seed(DatabaseSeeder::class);

    $operatorUser = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $adminUser = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();
    $studentUser = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();
    $operator = $operatorUser->operator;

    $activeYear = activeAcademicYear();
    $feeGroup = FeeGroup::query()->firstOrFail();
    $ownStudent = Student::query()
        ->where('department_id', $operator->department_id)
        ->firstOrFail();

    // Create a student & fee in another department to confirm isolation
    $otherDept = Department::query()
        ->where('id', '!=', $operator->department_id)
        ->firstOrFail();

    $otherStudentUser = User::factory()->create(['email' => 'other-prodi@akadema.ac.id']);
    $otherStudentUser->assignRole('Student');
    $otherStudent = Student::query()->create([
        'user_id' => $otherStudentUser->id,
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'fee_group_id' => $feeGroup->id,
        'student_number' => '2026999001',
        'semester' => 1,
        'batch' => 2026,
        'status' => StudentStatus::ACTIVE->value,
    ]);

    Fee::query()->create([
        'fee_code' => 'UKT-OWN-001',
        'student_id' => $ownStudent->id,
        'fee_group_id' => $feeGroup->id,
        'academic_year_id' => $activeYear->id,
        'semester' => 1,
        'total_amount' => 3000000,
        'paid_amount' => 2000000,
        'remaining_amount' => 1000000,
        'status' => FeeInvoiceStatus::PARTIAL->value,
    ]);

    Fee::query()->create([
        'fee_code' => 'UKT-OTHER-001',
        'student_id' => $otherStudent->id,
        'fee_group_id' => $feeGroup->id,
        'academic_year_id' => $activeYear->id,
        'semester' => 1,
        'total_amount' => 5000000,
        'paid_amount' => 5000000,
        'remaining_amount' => 0,
        'status' => FeeInvoiceStatus::PAID->value,
    ]);

    StudyPlan::query()->create([
        'student_id' => $ownStudent->id,
        'academic_year_id' => $activeYear->id,
        'semester' => 1,
        'status' => StudyPlanStatus::PENDING->value,
    ]);

    StudyPlan::query()->create([
        'student_id' => $otherStudent->id,
        'academic_year_id' => $activeYear->id,
        'semester' => 1,
        'status' => StudyPlanStatus::PENDING->value,
    ]);

    $this->actingAs($adminUser)
        ->get(route('operator.dashboard'))
        ->assertForbidden();

    $this->actingAs($studentUser)
        ->get(route('operator.dashboard'))
        ->assertForbidden();

    $this->actingAs($operatorUser)
        ->get(route('operator.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Operator/Dashboard')
            ->where('summary.kpis.total_students', 1)
            ->where('summary.kpis.study_plans_pending', 1)
            ->where('summary.kpis.ukt_collected', 2000000)
            ->where('summary.kpis.ukt_remaining', 1000000)
            ->where('summary.kpis.fees_unpaid_count', 1)
            ->has('summary.pending_study_plans', 1)
            ->has('summary.recent_students', 1)
        );
});
