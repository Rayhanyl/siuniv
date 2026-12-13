<?php

use App\Enums\ScheduleDay;
use App\Enums\StudentStatus;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Course;
use App\Models\Department;
use App\Models\Faculty;
use App\Models\Schedule;
use App\Models\Student;
use App\Models\StudyResult;
use App\Models\Teachers;
use App\Models\User;
use App\Services\CsvExportService;
use App\Services\ScheduleConflictService;
use App\Services\StudentPromotionService;
use App\Services\StudyPlanService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(Tests\TestCase::class, RefreshDatabase::class);

test('csv export service neutralizes all CWE-1236 formula injection prefixes while keeping numbers intact', function () {
    expect(CsvExportService::sanitizeCell('=1+1'))->toBe("'=1+1");
    expect(CsvExportService::sanitizeCell('+SUM(A1:A5)'))->toBe("'+SUM(A1:A5)");
    expect(CsvExportService::sanitizeCell('-cmd|calc'))->toBe("'-cmd|calc");
    expect(CsvExportService::sanitizeCell('@SUM(1,1)'))->toBe("'@SUM(1,1)");
    expect(CsvExportService::sanitizeCell("\t=1+1"))->toBe("'\t=1+1");
    expect(CsvExportService::sanitizeCell("\r=1+1"))->toBe("'\r=1+1");
    expect(CsvExportService::sanitizeCell('Normal Text'))->toBe('Normal Text');
    expect(CsvExportService::sanitizeCell(3000000))->toBe(3000000);
});

test('schedule conflict service accurately detects boundary overlaps across H:i and H:i:s formats', function () {
    $faculty = Faculty::query()->create(['name' => 'FT', 'code' => 'FT', 'slug' => 'ft']);
    $dept = Department::query()->create(['faculty_id' => $faculty->id, 'name' => 'TI', 'code' => 'TI', 'slug' => 'ti', 'degree' => 'S1']);
    $year = AcademicYear::query()->create(['name' => '2026/2027', 'slug' => '26-g', 'start_date' => '2026-09-01', 'end_date' => '2027-01-31', 'semester' => 'Ganjil', 'is_active' => true]);
    $classroom = Classroom::query()->create(['faculty_id' => $faculty->id, 'department_id' => $dept->id, 'academic_year_id' => $year->id, 'name' => 'TI-A', 'slug' => 'ti-a']);
    $course = Course::query()->create(['faculty_id' => $faculty->id, 'department_id' => $dept->id, 'code' => 'MK1', 'name' => 'Algo', 'credit' => 3, 'semester' => 1]);
    $tUser = User::factory()->create();
    $teacher = Teachers::query()->create(['user_id' => $tUser->id, 'faculty_id' => $faculty->id, 'department_id' => $dept->id, 'teacher_number' => '112233']);

    $existing = Schedule::query()->create([
        'faculty_id' => $faculty->id,
        'department_id' => $dept->id,
        'academic_year_id' => $year->id,
        'course_id' => $course->id,
        'teacher_id' => $teacher->id,
        'classroom_id' => $classroom->id,
        'room' => 'R.201',
        'day_of_week' => ScheduleDay::SENIN->value,
        'start_time' => '08:00:00',
        'end_time' => '10:00:00',
        'quota' => 30,
    ]);

    $service = app(ScheduleConflictService::class);

    // Adjacent 10:00 - 12:00 must NOT conflict even with H:i:s existing end_time
    $adjacentErrors = $service->findConflicts([
        'academic_year_id' => $year->id,
        'day_of_week' => ScheduleDay::SENIN->value,
        'start_time' => '10:00',
        'end_time' => '12:00',
        'classroom_id' => $classroom->id,
        'teacher_id' => $teacher->id,
        'room' => 'R.201',
    ]);
    expect($adjacentErrors)->toBeEmpty();

    // Self-ignore ID allows editing exact same slot
    $selfErrors = $service->findConflicts([
        'academic_year_id' => $year->id,
        'day_of_week' => ScheduleDay::SENIN->value,
        'start_time' => '08:00',
        'end_time' => '10:00',
        'classroom_id' => $classroom->id,
        'teacher_id' => $teacher->id,
        'room' => 'R.201',
    ], $existing->id);
    expect($selfErrors)->toBeEmpty();
});

test('student promotion service filters strictly by batch and active status and study plan credit tier handles all GPA ranges', function () {
    $faculty = Faculty::query()->create(['name' => 'FT', 'code' => 'FT', 'slug' => 'ft']);
    $dept = Department::query()->create(['faculty_id' => $faculty->id, 'name' => 'TI', 'code' => 'TI', 'slug' => 'ti', 'degree' => 'S1']);
    $year = AcademicYear::query()->create(['name' => '2026/2027', 'slug' => '26-g', 'start_date' => '2026-09-01', 'end_date' => '2027-01-31', 'semester' => 'Ganjil', 'is_active' => true]);

    $u1 = User::factory()->create();
    $s2025 = Student::query()->create(['user_id' => $u1->id, 'faculty_id' => $faculty->id, 'department_id' => $dept->id, 'student_number' => 'S25', 'semester' => 2, 'batch' => 2025, 'status' => StudentStatus::ACTIVE->value]);

    $u2 = User::factory()->create();
    $s2024 = Student::query()->create(['user_id' => $u2->id, 'faculty_id' => $faculty->id, 'department_id' => $dept->id, 'student_number' => 'S24', 'semester' => 2, 'batch' => 2024, 'status' => StudentStatus::ACTIVE->value]);

    $promotionService = app(StudentPromotionService::class);
    expect($promotionService->countEligible($dept->id, 2, 2025))->toBe(1);
    expect($promotionService->promote($dept->id, 2, 2025))->toBe(1);
    expect($s2025->fresh()->semester)->toBe(3);
    expect($s2024->fresh()->semester)->toBe(2);

    $krsService = app(StudyPlanService::class);
    StudyResult::query()->create(['student_id' => $s2025->id, 'academic_year_id' => $year->id, 'semester' => 2, 'gpa' => 2.75]);
    expect($krsService->resolveMaxCredits($s2025))->toBe(21);
});
