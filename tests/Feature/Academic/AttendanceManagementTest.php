<?php

use App\Enums\ScheduleDay;
use App\Enums\StudentStatus;
use App\Enums\StudyPlanStatus;
use App\Exports\AttendanceExport;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\Course;
use App\Models\Schedule;
use App\Models\Student;
use App\Models\StudyPlan;
use App\Models\Teachers;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
});

test('teacher can upsert attendance only for own schedule and approved KRS students and export CSV or PDF safely', function () {
    $teacherUser = User::query()->where('email', 'dosen@akadema.ac.id')->firstOrFail();
    $teacher = $teacherUser->teacher;
    $studentUser = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();
    $approvedStudent = $studentUser->student;
    $activeYear = activeAcademicYear();
    $classroom = Classroom::query()->where('department_id', $teacher->department_id)->firstOrFail();

    $otherTeacherUser = User::factory()->create(['email' => 'dosen-lain-presensi@akadema.ac.id']);
    $otherTeacherUser->assignRole('Teacher');
    $otherTeacher = Teachers::query()->create([
        'user_id' => $otherTeacherUser->id,
        'faculty_id' => $teacher->faculty_id,
        'department_id' => $teacher->department_id,
        'teacher_number' => '0499887766',
    ]);

    $course = Course::query()->create([
        'faculty_id' => $teacher->faculty_id,
        'department_id' => $teacher->department_id,
        'teacher_id' => $teacher->id,
        'academic_year_id' => $activeYear->id,
        'code' => 'ATT-101',
        'name' => 'Jaringan Komputer',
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
        'room' => 'Lab 1',
        'day_of_week' => ScheduleDay::SENIN->value,
        'start_time' => '08:00',
        'end_time' => '10:00',
        'quota' => 30,
    ]);

    $plan = StudyPlan::query()->create([
        'student_id' => $approvedStudent->id,
        'academic_year_id' => $activeYear->id,
        'semester' => 1,
        'status' => StudyPlanStatus::APPROVED->value,
    ]);
    $plan->schedules()->attach($schedule->id);

    // Pending (not approved) student in same department
    $pendingUser = User::factory()->create(['email' => 'mhs-pending-att@akadema.ac.id']);
    $pendingUser->assignRole('Student');
    $pendingStudent = Student::query()->create([
        'user_id' => $pendingUser->id,
        'faculty_id' => $teacher->faculty_id,
        'department_id' => $teacher->department_id,
        'fee_group_id' => $approvedStudent->fee_group_id,
        'student_number' => '2026888999',
        'semester' => 1,
        'batch' => 2026,
        'status' => StudentStatus::ACTIVE->value,
    ]);
    $pendingPlan = StudyPlan::query()->create([
        'student_id' => $pendingStudent->id,
        'academic_year_id' => $activeYear->id,
        'semester' => 1,
        'status' => StudyPlanStatus::PENDING->value,
    ]);
    $pendingPlan->schedules()->attach($schedule->id);

    // 1. Another teacher gets 403
    $this->actingAs($otherTeacherUser)
        ->get(route('teacher.attendances.manage', $schedule->id))
        ->assertForbidden();

    $this->actingAs($otherTeacherUser)
        ->post(route('teacher.attendances.store', $schedule->id), [
            'section' => 1,
            'attendances' => [['student_id' => $approvedStudent->id, 'status' => true]],
        ])
        ->assertForbidden();

    // 2. Rejects student without Approved KRS
    $this->actingAs($teacherUser)
        ->post(route('teacher.attendances.store', $schedule->id), [
            'section' => 1,
            'attendances' => [['student_id' => $pendingStudent->id, 'status' => true]],
        ])
        ->assertSessionHasErrors('attendances');

    // 3. Valid save + upsert same section updates status cleanly without duplicates
    $this->actingAs($teacherUser)
        ->post(route('teacher.attendances.store', $schedule->id), [
            'section' => 1,
            'attendances' => [['student_id' => $approvedStudent->id, 'status' => false]],
        ])
        ->assertRedirect(route('teacher.attendances.manage', ['schedule' => $schedule->id, 'section' => 1]));

    $this->actingAs($teacherUser)
        ->post(route('teacher.attendances.store', $schedule->id), [
            'section' => 1,
            'attendances' => [['student_id' => $approvedStudent->id, 'status' => true]],
        ])
        ->assertRedirect();

    expect(Attendance::query()->where('schedule_id', $schedule->id)->count())->toBe(1);
    expect(Attendance::query()->firstOrFail()->status)->toBeTrue();

    // 4. Student sees attendance recap cleanly
    $this->actingAs($studentUser)
        ->get(route('student.attendances.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Student/Attendances/Index')
            ->where('recap.0.present_count', 1)
            ->where('recap.0.percentage', 100)
        );

    // 5. AttendanceExport sanitizes dangerous formula strings & PDF returns %PDF
    $export = new AttendanceExport(collect([[
        'student_number' => '+62001',
        'name' => '=CMD("calc")',
        'classroom_name' => 'TI-1A',
        'present_count' => 1,
        'total_sections' => 1,
        'attendance_percentage' => 100,
    ]]));
    $mapped = $export->map($export->collection()->first());
    expect($mapped[0])->toBe("'+62001");
    expect($mapped[1])->toBe("'=CMD(\"calc\")");

    $this->actingAs($teacherUser)
        ->get(route('teacher.attendances.export', ['schedule' => $schedule->id, 'format' => 'csv']))
        ->assertOk();

    $pdfResponse = $this->actingAs($teacherUser)
        ->get(route('teacher.attendances.export', ['schedule' => $schedule->id, 'format' => 'pdf']))
        ->assertOk();
    expect(substr($pdfResponse->getContent(), 0, 4))->toBe('%PDF');
});
