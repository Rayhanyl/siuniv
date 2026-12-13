<?php

use App\Enums\AcademicYearSemester;
use App\Enums\GradingScope;
use App\Models\AcademicYear;
use App\Models\Course;
use App\Models\Department;
use App\Models\Faculty;
use App\Models\GradeScale;
use App\Models\GradeWeightConfig;
use App\Models\Student;
use App\Models\StudyResult;
use App\Models\StudyResultGrade;
use App\Models\User;
use App\Services\GradingConfigResolver;
use App\Services\StudyResultService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(Tests\TestCase::class, RefreshDatabase::class);

test('grading config resolver respects course > department > global hierarchy and rounds 2 decimals before letter mapping', function () {
    $faculty = Faculty::query()->create(['name' => 'FTI', 'code' => 'FTI', 'slug' => 'fti']);
    $deptA = Department::query()->create(['faculty_id' => $faculty->id, 'name' => 'Informatika', 'code' => 'IF', 'slug' => 'if', 'degree' => 'S1']);
    $deptB = Department::query()->create(['faculty_id' => $faculty->id, 'name' => 'Sistem Informasi', 'code' => 'SI', 'slug' => 'si', 'degree' => 'S1']);

    $courseA = Course::query()->create(['faculty_id' => $faculty->id, 'department_id' => $deptA->id, 'code' => 'IF1', 'name' => 'Algo', 'credit' => 3, 'semester' => 1]);
    $courseB = Course::query()->create(['faculty_id' => $faculty->id, 'department_id' => $deptB->id, 'code' => 'SI1', 'name' => 'Bisnis', 'credit' => 3, 'semester' => 1]);

    GradeWeightConfig::query()->create([
        'scope_type' => GradingScope::GLOBAL->value,
        'components' => [['category' => 'UAS', 'weight' => 100]],
    ]);
    GradeWeightConfig::query()->create([
        'scope_type' => GradingScope::DEPARTMENT->value,
        'department_id' => $deptA->id,
        'components' => [['category' => 'UTS', 'weight' => 50], ['category' => 'UAS', 'weight' => 50]],
    ]);
    GradeWeightConfig::query()->create([
        'scope_type' => GradingScope::COURSE->value,
        'course_id' => $courseA->id,
        'components' => [['category' => 'Presensi', 'weight' => 10], ['category' => 'Tugas', 'weight' => 20], ['category' => 'UTS', 'weight' => 30], ['category' => 'UAS', 'weight' => 40]],
    ]);

    $resolver = app(GradingConfigResolver::class);

    // Course override wins for courseA
    $resolvedCourseA = $resolver->resolveWeights($courseA->id, $deptA->id);
    expect($resolvedCourseA)->toHaveCount(4);

    // Department fallback when no course override
    $resolvedDeptB = $resolver->resolveWeights($courseB->id, $deptB->id);
    expect($resolvedDeptB)->toHaveCount(1);
    expect($resolvedDeptB[0]['category'])->toBe('UAS');

    // Boundary 2-decimal precision on scales
    GradeScale::query()->create([
        'scope_type' => GradingScope::GLOBAL->value,
        'letter' => 'A',
        'min_score' => 90.00,
        'max_score' => 100.00,
        'weight_of_value' => 4.00,
        'is_passing' => true,
    ]);
    GradeScale::query()->create([
        'scope_type' => GradingScope::GLOBAL->value,
        'letter' => 'A-',
        'min_score' => 85.00,
        'max_score' => 89.99,
        'weight_of_value' => 3.75,
        'is_passing' => true,
    ]);

    $scales = $resolver->resolveScales($deptA->id);
    expect($resolver->resolveLetterGrade(89.994, $scales)['letter'])->toBe('A-');
    expect($resolver->resolveLetterGrade(89.996, $scales)['letter'])->toBe('A');
});

test('study result service takes best weight_of_value when a course is retaken across semesters', function () {
    $faculty = Faculty::query()->create(['name' => 'FTI', 'code' => 'FTI', 'slug' => 'fti']);
    $dept = Department::query()->create(['faculty_id' => $faculty->id, 'name' => 'Informatika', 'code' => 'IF', 'slug' => 'if', 'degree' => 'S1']);
    $year1 = AcademicYear::query()->create(['name' => '2025/2026', 'slug' => '25-ganjil', 'start_date' => '2025-09-01', 'end_date' => '2026-01-31', 'semester' => AcademicYearSemester::ODD->value, 'is_active' => false]);
    $year2 = AcademicYear::query()->create(['name' => '2025/2026', 'slug' => '25-genap', 'start_date' => '2026-02-01', 'end_date' => '2026-06-30', 'semester' => AcademicYearSemester::EVEN->value, 'is_active' => true]);

    $course1 = Course::query()->create(['faculty_id' => $faculty->id, 'department_id' => $dept->id, 'code' => 'IF101', 'name' => 'Kalkulus', 'credit' => 4, 'semester' => 1]);
    $course2 = Course::query()->create(['faculty_id' => $faculty->id, 'department_id' => $dept->id, 'code' => 'IF102', 'name' => 'Fisika', 'credit' => 2, 'semester' => 1]);

    $user = User::factory()->create();
    $student = Student::query()->create([
        'user_id' => $user->id,
        'faculty_id' => $faculty->id,
        'department_id' => $dept->id,
        'student_number' => '2025001',
        'semester' => 2,
        'batch' => 2025,
        'status' => 'Aktif',
    ]);

    $res1 = StudyResult::query()->create(['student_id' => $student->id, 'academic_year_id' => $year1->id, 'semester' => 1, 'gpa' => 1.67]);
    StudyResultGrade::query()->create(['study_result_id' => $res1->id, 'course_id' => $course1->id, 'letter' => 'D', 'weight_of_value' => 1.00, 'grade' => 52]);
    StudyResultGrade::query()->create(['study_result_id' => $res1->id, 'course_id' => $course2->id, 'letter' => 'B', 'weight_of_value' => 3.00, 'grade' => 76]);

    $res2 = StudyResult::query()->create(['student_id' => $student->id, 'academic_year_id' => $year2->id, 'semester' => 2, 'gpa' => 4.00]);
    // Retook course1 and improved to A (4.00)
    StudyResultGrade::query()->create(['study_result_id' => $res2->id, 'course_id' => $course1->id, 'letter' => 'A', 'weight_of_value' => 4.00, 'grade' => 92]);

    $cumulative = app(StudyResultService::class)->computeCumulativeGpa($student);

    // Best grades: course1 (4 credits * 4.00 = 16) + course2 (2 credits * 3.00 = 6) = 22 / 6 = 3.67
    expect($cumulative['total_credits'])->toBe(6);
    expect($cumulative['ipk'])->toBe(3.67);
});
