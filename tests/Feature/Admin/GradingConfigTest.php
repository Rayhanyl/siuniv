<?php

use App\Enums\GradingScope;
use App\Models\Course;
use App\Models\Department;
use App\Models\GradeScale;
use App\Models\GradeWeightConfig;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;

test('admin weight configuration enforces exact 100 percent total', function () {
    $this->seed(DatabaseSeeder::class);

    $admin = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();

    // Reject total != 100%
    $this->actingAs($admin)
        ->from('/admin/grading-configs')
        ->post('/admin/grading-configs/weights', [
            'scope_type' => GradingScope::GLOBAL->value,
            'components' => [
                ['category' => 'Tugas', 'weight' => 40],
                ['category' => 'UAS', 'weight' => 50],
            ],
        ])
        ->assertSessionHasErrors('components');

    // Accept exact 100%
    $this->actingAs($admin)
        ->post('/admin/grading-configs/weights', [
            'scope_type' => GradingScope::GLOBAL->value,
            'components' => [
                ['category' => 'Presensi', 'weight' => 10],
                ['category' => 'Tugas', 'weight' => 20],
                ['category' => 'UTS', 'weight' => 30],
                ['category' => 'UAS', 'weight' => 40],
            ],
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/admin/grading-configs');

    $globalConfig = GradeWeightConfig::query()
        ->where('scope_type', GradingScope::GLOBAL->value)
        ->firstOrFail();

    expect($globalConfig->components)->toHaveCount(4);
});

test('grade scale editor rejects gaps or overlaps and saves continuous 0.00-100.00 ranges', function () {
    $this->seed(DatabaseSeeder::class);

    $admin = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();
    $department = Department::query()->firstOrFail();

    // Reject gap between 59.99 and 61.00
    $this->actingAs($admin)
        ->from('/admin/grading-configs')
        ->post('/admin/grading-configs/scales', [
            'scope_type' => GradingScope::DEPARTMENT->value,
            'department_id' => $department->id,
            'scales' => [
                ['letter' => 'B', 'min_score' => 0.00, 'max_score' => 59.99, 'weight_of_value' => 2.00, 'is_passing' => true],
                ['letter' => 'A', 'min_score' => 61.00, 'max_score' => 100.00, 'weight_of_value' => 4.00, 'is_passing' => true],
            ],
        ])
        ->assertSessionHasErrors('scales');

    // Accept continuous 0.00 - 100.00
    $this->actingAs($admin)
        ->post('/admin/grading-configs/scales', [
            'scope_type' => GradingScope::DEPARTMENT->value,
            'department_id' => $department->id,
            'scales' => [
                ['letter' => 'E', 'min_score' => 0.00, 'max_score' => 54.99, 'weight_of_value' => 0.00, 'is_passing' => false],
                ['letter' => 'C', 'min_score' => 55.00, 'max_score' => 74.99, 'weight_of_value' => 2.50, 'is_passing' => true],
                ['letter' => 'A', 'min_score' => 75.00, 'max_score' => 100.00, 'weight_of_value' => 4.00, 'is_passing' => true],
            ],
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/admin/grading-configs');

    expect(
        GradeScale::query()
            ->where('scope_type', GradingScope::DEPARTMENT->value)
            ->where('department_id', $department->id)
            ->count(),
    )->toBe(3);
});

test('operator can configure own department grading but cannot touch global or other departments', function () {
    $this->seed(DatabaseSeeder::class);

    $operator = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $ownDeptId = $operator->operator->department_id;
    $otherDept = Department::query()->where('id', '!=', $ownDeptId)->firstOrFail();

    $otherCourse = Course::query()->create([
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'code' => 'OTH501',
        'name' => 'Kursus Prodi Lain',
        'credit' => 2,
        'semester' => 1,
    ]);

    // Operator cannot save global weight config
    $this->actingAs($operator)
        ->post('/operator/grading-configs/weights', [
            'scope_type' => GradingScope::GLOBAL->value,
            'components' => [['category' => 'UAS', 'weight' => 100]],
        ])
        ->assertForbidden();

    // Operator cannot save weight config for another prodi's course
    $this->actingAs($operator)
        ->post('/operator/grading-configs/weights', [
            'scope_type' => GradingScope::COURSE->value,
            'course_id' => $otherCourse->id,
            'components' => [['category' => 'UAS', 'weight' => 100]],
        ])
        ->assertForbidden();

    // Operator can save weight config for own department
    $this->actingAs($operator)
        ->post('/operator/grading-configs/weights', [
            'scope_type' => GradingScope::DEPARTMENT->value,
            'department_id' => $ownDeptId,
            'components' => [
                ['category' => 'Tugas', 'weight' => 40],
                ['category' => 'UAS', 'weight' => 60],
            ],
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/operator/grading-configs');
});
