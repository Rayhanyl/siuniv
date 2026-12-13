<?php

use App\Enums\ArticleStatus;
use App\Enums\FeeInvoiceStatus;
use App\Enums\FeeStatus;
use App\Enums\GradingScope;
use App\Enums\ScheduleDay;
use App\Enums\StudyPlanStatus;
use App\Exports\GradeRecapExport;
use App\Models\Article;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\Course;
use App\Models\Department;
use App\Models\Fee;
use App\Models\FeeGroup;
use App\Models\Grade;
use App\Models\GradeWeightConfig;
use App\Models\Schedule;
use App\Models\StudyPlan;
use App\Models\StudyResult;
use App\Models\Teachers;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
});

test('teacher calculates weighted grades with attendance integration, locks on finalize, and respects unlock audit', function () {
    $teacherUser = User::query()->where('email', 'dosen@akadema.ac.id')->firstOrFail();
    $teacher = $teacherUser->teacher;
    $operatorUser = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $studentUser = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();
    $student = $studentUser->student;
    $activeYear = activeAcademicYear();
    $classroom = Classroom::query()->where('department_id', $teacher->department_id)->firstOrFail();

    $otherTeacherUser = User::factory()->create(['email' => 'dosen-luar-nilai@akadema.ac.id']);
    $otherTeacherUser->assignRole('Teacher');
    Teachers::query()->create([
        'user_id' => $otherTeacherUser->id,
        'faculty_id' => $teacher->faculty_id,
        'department_id' => $teacher->department_id,
        'teacher_number' => '0455667788',
    ]);

    $course = Course::query()->create([
        'faculty_id' => $teacher->faculty_id,
        'department_id' => $teacher->department_id,
        'teacher_id' => $teacher->id,
        'academic_year_id' => $activeYear->id,
        'code' => 'GRD-101',
        'name' => 'Rekayasa Perangkat Lunak',
        'credit' => 3,
        'semester' => 1,
    ]);

    $schedule = Schedule::query()->create([
        'faculty_id' => $teacher->faculty_id,
        'department_id' => $teacher->department_id,
        'academic_year_id' => $activeYear->id,
        'course_id' => $course->id,
        'teacher_id' => $teacher->id,
        'classroom_id' => $classroom->id,
        'room' => 'R.501',
        'day_of_week' => ScheduleDay::JUMAT->value,
        'start_time' => '08:00',
        'end_time' => '10:00',
        'quota' => 30,
    ]);

    $plan = StudyPlan::query()->create([
        'student_id' => $student->id,
        'academic_year_id' => $activeYear->id,
        'semester' => 1,
        'status' => StudyPlanStatus::APPROVED->value,
    ]);
    $plan->schedules()->attach($schedule->id);

    // 2 sessions attendance: 1 present, 1 absent -> 50% Presensi
    Attendance::query()->create([
        'academic_year_id' => $activeYear->id,
        'schedule_id' => $schedule->id,
        'course_id' => $course->id,
        'student_id' => $student->id,
        'classroom_id' => $classroom->id,
        'section' => 1,
        'status' => true,
    ]);
    Attendance::query()->create([
        'academic_year_id' => $activeYear->id,
        'schedule_id' => $schedule->id,
        'course_id' => $course->id,
        'student_id' => $student->id,
        'classroom_id' => $classroom->id,
        'section' => 2,
        'status' => false,
    ]);

    // Teacher overrides course weights (Presensi 20%, UTS 40%, UAS 40%)
    $this->actingAs($teacherUser)
        ->post(route('teacher.grading-configs.weights.save'), [
            'scope_type' => GradingScope::COURSE->value,
            'course_id' => $course->id,
            'academic_year_id' => $activeYear->id,
            'components' => [
                ['category' => 'Presensi', 'weight' => 20],
                ['category' => 'UTS', 'weight' => 40],
                ['category' => 'UAS', 'weight' => 40],
            ],
        ])
        ->assertRedirect(route('teacher.grading-configs.index'));

    // Another teacher is forbidden from modifying this course weight or saving grades
    $this->actingAs($otherTeacherUser)
        ->post(route('teacher.grading-configs.weights.save'), [
            'scope_type' => GradingScope::COURSE->value,
            'course_id' => $course->id,
            'components' => [['category' => 'UAS', 'weight' => 100]],
        ])
        ->assertForbidden();

    $this->actingAs($otherTeacherUser)
        ->post(route('teacher.grades.store', $schedule->id), [
            'category' => 'UTS',
            'section' => 1,
            'grades' => [['student_id' => $student->id, 'grade' => 80]],
        ])
        ->assertForbidden();

    // Closed grade period blocks input
    $activeYear->update(['is_grade_open' => false]);
    $this->actingAs($teacherUser)
        ->post(route('teacher.grades.store', $schedule->id), [
            'category' => 'UTS',
            'section' => 1,
            'grades' => [['student_id' => $student->id, 'grade' => 80]],
        ])
        ->assertSessionHasErrors('grade');

    // Open grade period & save UTS = 90, UAS = 100
    // Final score = (0.20 * 50) + (0.40 * 90) + (0.40 * 100) = 10 + 36 + 40 = 86.00 (A-, weight 3.75)
    $activeYear->update(['is_grade_open' => true]);

    $this->actingAs($teacherUser)
        ->post(route('teacher.grades.store', $schedule->id), [
            'category' => 'UTS',
            'section' => 1,
            'grades' => [['student_id' => $student->id, 'grade' => 90]],
        ])
        ->assertRedirect();

    $this->actingAs($teacherUser)
        ->post(route('teacher.grades.store', $schedule->id), [
            'category' => 'UAS',
            'section' => 1,
            'grades' => [['student_id' => $student->id, 'grade' => 100]],
        ])
        ->assertRedirect();

    // Finalize -> locks grades & creates StudyResult
    $this->actingAs($teacherUser)
        ->post(route('teacher.grades.finalize', $schedule->id))
        ->assertRedirect(route('teacher.grades.manage', $schedule->id));

    expect(Grade::query()->where('schedule_id', $schedule->id)->where('is_locked', true)->count())->toBe(2);

    $studyResult = StudyResult::query()->where('student_id', $student->id)->firstOrFail();
    expect($studyResult->gpa)->toBe(3.75);

    // Locked grades cannot be modified by Teacher
    $this->actingAs($teacherUser)
        ->post(route('teacher.grades.store', $schedule->id), [
            'category' => 'UAS',
            'section' => 1,
            'grades' => [['student_id' => $student->id, 'grade' => 50]],
        ])
        ->assertSessionHasErrors('grade');

    // Operator unlocks schedule -> Teacher can edit again
    $this->actingAs($operatorUser)
        ->patch(route('operator.grades.unlock', $schedule->id))
        ->assertRedirect();

    $this->actingAs($teacherUser)
        ->post(route('teacher.grades.store', $schedule->id), [
            'category' => 'UAS',
            'section' => 1,
            'grades' => [['student_id' => $student->id, 'grade' => 95]],
        ])
        ->assertRedirect();

    // CSV formula sanitization & PDF export
    $export = new GradeRecapExport(collect([[
        'student_number' => '@NIM',
        'name' => '+EvilName',
        'classroom_name' => 'TI-1A',
        'final_score' => 86,
        'letter' => 'A-',
        'weight_of_value' => 3.75,
        'is_passing' => true,
    ]]));
    expect($export->map($export->collection()->first())[0])->toBe("'@NIM");
    expect($export->map($export->collection()->first())[1])->toBe("'+EvilName");

    $pdfResponse = $this->actingAs($teacherUser)
        ->get(route('teacher.grades.export', ['schedule' => $schedule->id, 'format' => 'pdf']))
        ->assertOk();
    expect(substr($pdfResponse->getContent(), 0, 4))->toBe('%PDF');
});

test('student KHS access and PDF download are blocked until 100% UKT settlement and dashboards render cleanly', function () {
    $studentUser = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();
    $student = $studentUser->student;
    $teacherUser = User::query()->where('email', 'dosen@akadema.ac.id')->firstOrFail();
    $activeYear = activeAcademicYear();
    $feeGroup = FeeGroup::query()->firstOrFail();

    Article::query()->create([
        'title' => 'Pengumuman Jadwal UAS Semester Ini',
        'slug' => 'pengumuman-uas-terbaru',
        'category' => 'Pengumuman',
        'excerpt' => 'Pelaksanaan UAS dimulai pekan depan.',
        'content' => 'Detail jadwal ujian akhir semester dapat dilihat pada portal masing-masing.',
        'status' => ArticleStatus::PUBLISHED->value,
        'published_at' => now(),
    ]);

    $studyResult = StudyResult::query()->create([
        'student_id' => $student->id,
        'academic_year_id' => $activeYear->id,
        'semester' => $student->semester,
        'gpa' => 3.80,
    ]);

    // Unpaid / partial UKT blocks KHS show & PDF with 403
    $fee = Fee::query()->create([
        'fee_code' => 'UKT-KHS-GATE',
        'student_id' => $student->id,
        'fee_group_id' => $feeGroup->id,
        'academic_year_id' => $activeYear->id,
        'semester' => $student->semester,
        'total_amount' => 3000000,
        'paid_amount' => 1500000,
        'remaining_amount' => 1500000,
        'status' => FeeInvoiceStatus::PARTIAL->value,
    ]);

    $this->actingAs($studentUser)
        ->get(route('student.study-results.show', $studyResult->id))
        ->assertForbidden();

    $this->actingAs($studentUser)
        ->get(route('student.study-results.pdf', $studyResult->id))
        ->assertForbidden();

    // Index still renders safely with locked indicator & remaining balance
    $this->actingAs($studentUser)
        ->get(route('student.study-results.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Student/StudyResults/Index')
            ->where('results.0.can_view_khs', false)
            ->where('results.0.gpa', null)
        );

    // After 100% settlement -> show & PDF succeed
    $fee->update([
        'paid_amount' => 3000000,
        'remaining_amount' => 0,
        'status' => FeeInvoiceStatus::PAID->value,
    ]);

    $this->actingAs($studentUser)
        ->get(route('student.study-results.show', $studyResult->id))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Student/StudyResults/Show')
            ->where('studyResult.gpa', 3.8)
        );

    $pdfResponse = $this->actingAs($studentUser)
        ->get(route('student.study-results.pdf', $studyResult->id))
        ->assertOk();
    expect(substr($pdfResponse->getContent(), 0, 4))->toBe('%PDF');

    // Verify Teacher & Student Dashboards
    $this->actingAs($teacherUser)
        ->get(route('teacher.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Teacher/Dashboard')
            ->where('summary.announcements.0.title', 'Pengumuman Jadwal UAS Semester Ini')
        );

    $this->actingAs($studentUser)
        ->get(route('student.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Student/Dashboard')
            ->where('summary.kpis.fee_status', FeeInvoiceStatus::PAID->value)
            ->where('summary.announcements.0.title', 'Pengumuman Jadwal UAS Semester Ini')
        );
});
