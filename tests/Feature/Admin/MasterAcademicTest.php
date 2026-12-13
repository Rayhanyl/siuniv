<?php

use App\Enums\AcademicYearSemester;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Course;
use App\Models\Department;
use App\Models\Faculty;
use App\Models\FeeGroup;
use App\Models\FeeSetting;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('non-admin users cannot access admin-only master data endpoints', function () {
    $this->seed(DatabaseSeeder::class);

    $operator = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $student = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();

    $this->actingAs($operator)->get('/admin/faculties')->assertForbidden();
    $this->actingAs($operator)->get('/admin/departments')->assertForbidden();
    $this->actingAs($operator)->get('/admin/academic-years')->assertForbidden();
    $this->actingAs($operator)->get('/admin/fee-groups')->assertForbidden();
    $this->actingAs($student)->get('/admin/fee-settings')->assertForbidden();
});

test('admin can manage faculties and departments with delete guards', function () {
    Storage::fake('public');
    $this->seed(DatabaseSeeder::class);

    $admin = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();

    $this->actingAs($admin)
        ->from('/admin/faculties/create')
        ->post('/admin/faculties', [
            'name' => 'Fakultas Hukum',
            'code' => 'FH',
            'logo' => UploadedFile::fake()->create('bad.svg', 10, 'image/svg+xml'),
        ])
        ->assertSessionHasErrors('logo');

    $this->actingAs($admin)
        ->post('/admin/faculties', [
            'name' => 'Fakultas Hukum',
            'code' => 'FH',
            'description' => 'Fakultas ilmu hukum.',
            'logo' => UploadedFile::fake()->image('fh.png', 200, 200),
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/admin/faculties');

    $fh = Faculty::query()->where('code', 'fh')->firstOrFail();
    Storage::disk('public')->assertExists($fh->logo);

    $this->actingAs($admin)
        ->post('/admin/departments', [
            'faculty_id' => $fh->id,
            'name' => 'Ilmu Hukum',
            'code' => 'IH',
            'degree' => 'S1',
            'accreditation' => 'Unggul',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/admin/departments');

    $ih = Department::query()->where('code', 'ih')->firstOrFail();

    // Delete guard: faculty with department cannot be deleted
    $this->actingAs($admin)
        ->delete("/admin/faculties/{$fh->id}")
        ->assertRedirect('/admin/faculties');

    expect(Faculty::query()->find($fh->id))->not->toBeNull();

    // Delete department then faculty succeeds
    $this->actingAs($admin)
        ->delete("/admin/departments/{$ih->id}")
        ->assertRedirect('/admin/departments');

    $this->actingAs($admin)
        ->delete("/admin/faculties/{$fh->id}")
        ->assertRedirect('/admin/faculties');

    expect(Faculty::query()->find($fh->id))->toBeNull();
});

test('admin can manage academic years with single active guarantee', function () {
    $this->seed(DatabaseSeeder::class);

    $admin = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();
    $initialActive = activeAcademicYear();

    // Cannot deactivate the only active year
    $this->actingAs($admin)
        ->from("/admin/academic-years/{$initialActive->id}/edit")
        ->put("/admin/academic-years/{$initialActive->id}", [
            'name' => $initialActive->name,
            'start_date' => $initialActive->start_date->format('Y-m-d'),
            'end_date' => $initialActive->end_date->format('Y-m-d'),
            'semester' => $initialActive->semester->value,
            'is_active' => false,
            'is_krs_open' => false,
            'is_grade_open' => false,
        ])
        ->assertSessionHasErrors('is_active');

    // Creating a new active year automatically deactivates the previous one
    $this->actingAs($admin)
        ->post('/admin/academic-years', [
            'name' => '2026/2027',
            'start_date' => '2027-02-01',
            'end_date' => '2027-06-30',
            'semester' => AcademicYearSemester::EVEN->value,
            'is_active' => true,
            'is_krs_open' => true,
            'is_grade_open' => false,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/admin/academic-years');

    expect($initialActive->fresh()->is_active)->toBeFalse()
        ->and(AcademicYear::query()->where('is_active', true)->count())->toBe(1);
});

test('admin can manage fee groups and fee settings with validation rules', function () {
    $this->seed(DatabaseSeeder::class);

    $admin = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();
    $department = Department::query()->firstOrFail();
    $activeYear = activeAcademicYear();

    $this->actingAs($admin)
        ->post('/admin/fee-groups', [
            'group' => 8,
            'amount' => 9500000,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/admin/fee-groups');

    $fg = FeeGroup::query()->where('group', 8)->firstOrFail();
    expect($fg->amount)->toBe(9500000);

    // Turning off allow_installment forces max_installments to 1
    $this->actingAs($admin)
        ->post('/admin/fee-settings', [
            'academic_year_id' => $activeYear->id,
            'department_id' => $department->id,
            'allow_installment' => false,
            'max_installments' => 5,
            'min_first_installment_percent' => 100,
            'min_installment_amount' => 0,
        ])
        ->assertSessionHasNoErrors();

    $setting = FeeSetting::query()
        ->where('academic_year_id', $activeYear->id)
        ->where('department_id', $department->id)
        ->firstOrFail();

    expect($setting->max_installments)->toBe(1);

    // Duplicate combination rejected
    $this->actingAs($admin)
        ->from('/admin/fee-settings')
        ->post('/admin/fee-settings', [
            'academic_year_id' => $activeYear->id,
            'department_id' => $department->id,
            'allow_installment' => true,
            'max_installments' => 2,
            'min_first_installment_percent' => 50,
            'min_installment_amount' => 500000,
        ])
        ->assertSessionHasErrors('department_id');
});

test('operator classrooms and courses are strictly scoped to own department (anti-idor)', function () {
    $this->seed(DatabaseSeeder::class);

    $operator = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $operatorDeptId = $operator->operator->department_id;
    $activeYear = activeAcademicYear();

    $otherDept = Department::query()->where('id', '!=', $operatorDeptId)->firstOrFail();

    $otherClassroom = Classroom::query()->create([
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'academic_year_id' => $activeYear->id,
        'name' => 'OTHER-1A',
        'slug' => 'other-1a-test',
    ]);

    $otherCourse = Course::query()->create([
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'code' => 'OTH999',
        'name' => 'Mata Kuliah Prodi Lain',
        'credit' => 3,
        'semester' => 1,
    ]);

    // Operator blocked from modifying/deleting other department records
    $this->actingAs($operator)
        ->put("/operator/classrooms/{$otherClassroom->id}", [
            'academic_year_id' => $activeYear->id,
            'name' => 'HACKED',
        ])
        ->assertForbidden();

    $this->actingAs($operator)
        ->delete("/operator/classrooms/{$otherClassroom->id}")
        ->assertForbidden();

    $this->actingAs($operator)
        ->get("/operator/courses/{$otherCourse->id}/edit")
        ->assertForbidden();

    $this->actingAs($operator)
        ->delete("/operator/courses/{$otherCourse->id}")
        ->assertForbidden();

    // Operator creating course always forced to own department even if other department_id sent
    $this->actingAs($operator)
        ->post('/operator/courses', [
            'faculty_id' => $otherDept->faculty_id,
            'department_id' => $otherDept->id,
            'code' => 'if205',
            'name' => 'Basis Data Lanjut',
            'credit' => 3,
            'semester' => 3,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/operator/courses');

    $created = Course::query()->where('code', 'IF205')->firstOrFail();
    expect($created->department_id)->toBe($operatorDeptId);
});
