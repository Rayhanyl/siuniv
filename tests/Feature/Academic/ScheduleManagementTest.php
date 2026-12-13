<?php

use App\Enums\ScheduleDay;
use App\Enums\StudyPlanStatus;
use App\Models\Classroom;
use App\Models\Course;
use App\Models\Department;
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

test('schedule creation enforces 3-way conflict detection and allows online or adjacent schedules', function () {
    $admin = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();
    $activeYear = activeAcademicYear();
    $department = Department::query()->firstOrFail();
    $otherDept = Department::query()->where('id', '!=', $department->id)->firstOrFail();

    $teacher1 = Teachers::query()->firstOrFail();
    $teacher2User = User::factory()->create(['email' => 'dosen2@akadema.ac.id']);
    $teacher2User->assignRole('Teacher');
    $teacher2 = Teachers::query()->create([
        'user_id' => $teacher2User->id,
        'faculty_id' => $department->faculty_id,
        'department_id' => $department->id,
        'teacher_number' => '0411112222',
    ]);

    $classroom1 = Classroom::query()->firstOrFail();
    $classroom2 = Classroom::query()->create([
        'faculty_id' => $department->faculty_id,
        'department_id' => $department->id,
        'academic_year_id' => $activeYear->id,
        'name' => 'TI-1B',
        'slug' => 'ti-1b-conflict-test',
    ]);
    $classroom3 = Classroom::query()->create([
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'academic_year_id' => $activeYear->id,
        'name' => 'SI-1A',
        'slug' => 'si-1a-conflict-test',
    ]);

    $course1 = Course::query()->create([
        'faculty_id' => $department->faculty_id,
        'department_id' => $department->id,
        'teacher_id' => $teacher1->id,
        'academic_year_id' => $activeYear->id,
        'code' => 'IF-101',
        'name' => 'Pemrograman Dasar',
        'credit' => 3,
        'semester' => 1,
    ]);

    $course2 = Course::query()->create([
        'faculty_id' => $department->faculty_id,
        'department_id' => $department->id,
        'teacher_id' => $teacher2->id,
        'academic_year_id' => $activeYear->id,
        'code' => 'IF-102',
        'name' => 'Matematika Diskrit',
        'credit' => 3,
        'semester' => 1,
    ]);

    // 1. Base schedule: Senin 08:00-10:00, classroom1, teacher1, R.301
    $this->actingAs($admin)
        ->post(route('admin.schedules.store'), [
            'faculty_id' => $department->faculty_id,
            'department_id' => $department->id,
            'academic_year_id' => $activeYear->id,
            'course_id' => $course1->id,
            'teacher_id' => $teacher1->id,
            'classroom_id' => $classroom1->id,
            'room' => 'R.301',
            'day_of_week' => ScheduleDay::SENIN->value,
            'start_time' => '08:00',
            'end_time' => '10:00',
            'quota' => 40,
        ])
        ->assertRedirect(route('admin.schedules.index'));

    $baseSchedule = Schedule::query()->firstOrFail();

    // 2. Classroom conflict (teacher2 + R.302, but same classroom1 at 09:00-11:00)
    $this->actingAs($admin)
        ->post(route('admin.schedules.store'), [
            'faculty_id' => $department->faculty_id,
            'department_id' => $department->id,
            'academic_year_id' => $activeYear->id,
            'course_id' => $course2->id,
            'teacher_id' => $teacher2->id,
            'classroom_id' => $classroom1->id,
            'room' => 'R.302',
            'day_of_week' => ScheduleDay::SENIN->value,
            'start_time' => '09:00',
            'end_time' => '11:00',
            'quota' => 35,
        ])
        ->assertSessionHasErrors('classroom_id');

    // 3. Teacher conflict (classroom2 + Daring, but same teacher1 at 09:00-11:00)
    $this->actingAs($admin)
        ->post(route('admin.schedules.store'), [
            'faculty_id' => $department->faculty_id,
            'department_id' => $department->id,
            'academic_year_id' => $activeYear->id,
            'course_id' => $course2->id,
            'teacher_id' => $teacher1->id,
            'classroom_id' => $classroom2->id,
            'room' => 'Daring',
            'day_of_week' => ScheduleDay::SENIN->value,
            'start_time' => '09:00',
            'end_time' => '11:00',
            'quota' => 35,
        ])
        ->assertSessionHasErrors('teacher_id');

    // 4. Physical room conflict (classroom2 + teacher2, but same room 'r.301' case-insensitive)
    $this->actingAs($admin)
        ->post(route('admin.schedules.store'), [
            'faculty_id' => $department->faculty_id,
            'department_id' => $department->id,
            'academic_year_id' => $activeYear->id,
            'course_id' => $course2->id,
            'teacher_id' => $teacher2->id,
            'classroom_id' => $classroom2->id,
            'room' => 'r.301',
            'day_of_week' => ScheduleDay::SENIN->value,
            'start_time' => '08:30',
            'end_time' => '10:30',
            'quota' => 35,
        ])
        ->assertSessionHasErrors('room');

    // 5. Updating self without changing time does not trigger conflict against self
    $this->actingAs($admin)
        ->put(route('admin.schedules.update', $baseSchedule->id), [
            'faculty_id' => $department->faculty_id,
            'department_id' => $department->id,
            'academic_year_id' => $activeYear->id,
            'course_id' => $course1->id,
            'teacher_id' => $teacher1->id,
            'classroom_id' => $classroom1->id,
            'room' => 'R.301',
            'day_of_week' => ScheduleDay::SENIN->value,
            'start_time' => '08:00',
            'end_time' => '10:00',
            'quota' => 45,
        ])
        ->assertRedirect(route('admin.schedules.index'));

    // 6. Daring exemption: two concurrent classes in Daring (diff class & diff teacher) succeed
    $onlineCourseOther = Course::query()->create([
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'teacher_id' => $teacher2->id,
        'academic_year_id' => $activeYear->id,
        'code' => 'SI-101',
        'name' => 'Pengantar Sistem Informasi',
        'credit' => 2,
        'semester' => 1,
    ]);

    $this->actingAs($admin)
        ->post(route('admin.schedules.store'), [
            'faculty_id' => $department->faculty_id,
            'department_id' => $department->id,
            'academic_year_id' => $activeYear->id,
            'course_id' => $course2->id,
            'teacher_id' => $teacher2->id,
            'classroom_id' => $classroom2->id,
            'room' => 'Daring',
            'day_of_week' => ScheduleDay::SELASA->value,
            'start_time' => '08:00',
            'end_time' => '10:00',
            'quota' => 40,
        ])
        ->assertRedirect(route('admin.schedules.index'));

    $this->actingAs($admin)
        ->post(route('admin.schedules.store'), [
            'faculty_id' => $otherDept->faculty_id,
            'department_id' => $otherDept->id,
            'academic_year_id' => $activeYear->id,
            'course_id' => $onlineCourseOther->id,
            'teacher_id' => $teacher1->id,
            'classroom_id' => $classroom3->id,
            'room' => 'daring',
            'day_of_week' => ScheduleDay::SELASA->value,
            'start_time' => '08:00',
            'end_time' => '10:00',
            'quota' => 40,
        ])
        ->assertRedirect(route('admin.schedules.index'));

    // 7. Adjacent boundary 10:00-12:00 on same classroom/teacher/room succeeds
    $this->actingAs($admin)
        ->post(route('admin.schedules.store'), [
            'faculty_id' => $department->faculty_id,
            'department_id' => $department->id,
            'academic_year_id' => $activeYear->id,
            'course_id' => $course2->id,
            'teacher_id' => $teacher1->id,
            'classroom_id' => $classroom1->id,
            'room' => 'R.301',
            'day_of_week' => ScheduleDay::SENIN->value,
            'start_time' => '10:00',
            'end_time' => '12:00',
            'quota' => 30,
        ])
        ->assertRedirect(route('admin.schedules.index'));
});

test('schedule quota cannot be reduced below approved KRS participants and role scoping works cleanly', function () {
    $operatorUser = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $operator = $operatorUser->operator;
    $teacherUser = User::query()->where('email', 'dosen@akadema.ac.id')->firstOrFail();
    $teacher = $teacherUser->teacher;
    $studentUser = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();
    $student = $studentUser->student;
    $activeYear = activeAcademicYear();
    $otherDept = Department::query()->where('id', '!=', $operator->department_id)->firstOrFail();

    $classroom = Classroom::query()->where('department_id', $operator->department_id)->firstOrFail();
    $course = Course::query()->create([
        'faculty_id' => $operator->faculty_id,
        'department_id' => $operator->department_id,
        'teacher_id' => $teacher->id,
        'academic_year_id' => $activeYear->id,
        'code' => 'IF-201',
        'name' => 'Struktur Data',
        'credit' => 3,
        'semester' => 2,
    ]);

    $schedule = Schedule::query()->create([
        'faculty_id' => $operator->faculty_id,
        'department_id' => $operator->department_id,
        'academic_year_id' => $activeYear->id,
        'course_id' => $course->id,
        'teacher_id' => $teacher->id,
        'classroom_id' => $classroom->id,
        'room' => 'R.401',
        'day_of_week' => ScheduleDay::RABU->value,
        'start_time' => '13:00',
        'end_time' => '15:00',
        'quota' => 10,
    ]);

    // Enroll 2 approved KRS students
    $secondStudentUser = User::factory()->create(['email' => 'mhs2-krs@akadema.ac.id']);
    $secondStudentUser->assignRole('Student');
    $secondStudent = Student::query()->create([
        'user_id' => $secondStudentUser->id,
        'faculty_id' => $operator->faculty_id,
        'department_id' => $operator->department_id,
        'fee_group_id' => $student->fee_group_id,
        'student_number' => '2026000222',
        'semester' => 1,
        'batch' => 2026,
        'status' => 'Aktif',
    ]);

    foreach ([$student, $secondStudent] as $enrolledStudent) {
        $plan = StudyPlan::query()->create([
            'student_id' => $enrolledStudent->id,
            'academic_year_id' => $activeYear->id,
            'status' => StudyPlanStatus::APPROVED->value,
            'semester' => 1,
        ]);
        $plan->schedules()->attach($schedule->id);
    }

    // Attempt to lower quota below 2 fails
    $this->actingAs($operatorUser)
        ->put(route('operator.schedules.update', $schedule->id), [
            'faculty_id' => $otherDept->faculty_id,
            'department_id' => $otherDept->id,
            'academic_year_id' => $activeYear->id,
            'course_id' => $course->id,
            'teacher_id' => $teacher->id,
            'classroom_id' => $classroom->id,
            'room' => 'R.401',
            'day_of_week' => ScheduleDay::RABU->value,
            'start_time' => '13:00',
            'end_time' => '15:00',
            'quota' => 1,
        ])
        ->assertSessionHasErrors('quota');

    // Foreign schedule in another department cannot be touched by Operator or Teacher
    $foreignClassroom = Classroom::query()->create([
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'academic_year_id' => $activeYear->id,
        'name' => 'EXT-1A',
        'slug' => 'ext-1a-test',
    ]);
    $foreignCourse = Course::query()->create([
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'academic_year_id' => $activeYear->id,
        'code' => 'EXT-901',
        'name' => 'Matkul Luar',
        'credit' => 2,
        'semester' => 1,
    ]);
    $otherTeacherUser = User::factory()->create(['email' => 'dosen-luar@akadema.ac.id']);
    $otherTeacherUser->assignRole('Teacher');
    $otherTeacher = Teachers::query()->create([
        'user_id' => $otherTeacherUser->id,
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'teacher_number' => '9900112233',
    ]);
    $foreignSchedule = Schedule::query()->create([
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'academic_year_id' => $activeYear->id,
        'course_id' => $foreignCourse->id,
        'teacher_id' => $otherTeacher->id,
        'classroom_id' => $foreignClassroom->id,
        'room' => 'R.999',
        'day_of_week' => ScheduleDay::KAMIS->value,
        'start_time' => '08:00',
        'end_time' => '10:00',
        'quota' => 30,
    ]);

    $this->actingAs($operatorUser)
        ->get(route('operator.schedules.edit', $foreignSchedule->id))
        ->assertForbidden();

    $this->actingAs($teacherUser)
        ->get(route('teacher.schedules.show', $foreignSchedule->id))
        ->assertForbidden();

    $this->actingAs($teacherUser)
        ->get(route('teacher.schedules.show', $schedule->id))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Teacher/Schedules/Show')
            ->has('participants', 2)
        );

    $this->actingAs($studentUser)
        ->get(route('student.schedules.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Student/Schedules/Index')
            ->has('schedules', 1)
            ->where('enrolledScheduleIds', [$schedule->id])
        );

    // Operator can download attendance & grade recaps for own department schedule, blocked for foreign schedule
    $attPdf = $this->actingAs($operatorUser)
        ->get(route('operator.schedules.recap-attendance', ['schedule' => $schedule->id, 'format' => 'pdf']))
        ->assertOk();
    expect(substr($attPdf->getContent(), 0, 4))->toBe('%PDF');

    $gradeXlsx = $this->actingAs($operatorUser)
        ->get(route('operator.schedules.recap-grades', ['schedule' => $schedule->id, 'format' => 'xlsx']))
        ->assertOk();

    $this->actingAs($operatorUser)
        ->get(route('operator.schedules.recap-attendance', ['schedule' => $foreignSchedule->id, 'format' => 'pdf']))
        ->assertForbidden();

    $this->actingAs($operatorUser)
        ->get(route('operator.schedules.recap-grades', ['schedule' => $foreignSchedule->id, 'format' => 'pdf']))
        ->assertForbidden();
});
