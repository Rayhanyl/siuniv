<?php

use App\Enums\FeeInvoiceStatus;
use App\Enums\FeeStatus;
use App\Enums\ScheduleDay;
use App\Enums\StudentStatus;
use App\Enums\StudyPlanStatus;
use App\Models\Classroom;
use App\Models\Course;
use App\Models\Department;
use App\Models\Fee;
use App\Models\FeeGroup;
use App\Models\FeeInstallment;
use App\Models\Schedule;
use App\Models\Student;
use App\Models\StudyPlan;
use App\Models\StudyResult;
use App\Models\Teachers;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
});

function markStudentDpPaid(Student $student, int $academicYearId): Fee
{
    $feeGroup = $student->feeGroup ?? FeeGroup::query()->firstOrFail();

    $fee = Fee::query()->create([
        'fee_code' => 'UKT-KRS-' . $student->id,
        'student_id' => $student->id,
        'fee_group_id' => $feeGroup->id,
        'academic_year_id' => $academicYearId,
        'semester' => $student->semester,
        'total_amount' => 3000000,
        'paid_amount' => 1500000,
        'remaining_amount' => 1500000,
        'status' => FeeInvoiceStatus::PARTIAL->value,
    ]);

    FeeInstallment::query()->create([
        'fee_id' => $fee->id,
        'installment_number' => 1,
        'order_id' => 'UKT-KRS-ORD-' . $student->id,
        'amount' => 1500000,
        'status' => FeeStatus::SUCCESS->value,
        'payment_method' => 'midtrans',
        'paid_at' => now(),
    ]);

    return $fee;
}

test('krs submission enforces is_krs_open, paid first installment DP, conflict, duplicate course, and dynamic IPS SKS limit', function () {
    $studentUser = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();
    $student = $studentUser->student;
    $teacher = Teachers::query()->firstOrFail();
    $classroom = Classroom::query()->where('department_id', $student->department_id)->firstOrFail();
    $activeYear = activeAcademicYear();
    $otherDept = Department::query()->where('id', '!=', $student->department_id)->firstOrFail();

    $classroomB = Classroom::query()->create([
        'faculty_id' => $student->faculty_id,
        'department_id' => $student->department_id,
        'academic_year_id' => $activeYear->id,
        'name' => 'TI-KRS-B',
        'slug' => 'ti-krs-b',
    ]);

    $course1 = Course::query()->create([
        'faculty_id' => $student->faculty_id,
        'department_id' => $student->department_id,
        'teacher_id' => $teacher->id,
        'academic_year_id' => $activeYear->id,
        'code' => 'KRS-101',
        'name' => 'Basis Data',
        'credit' => 10,
        'semester' => 2,
    ]);

    $course2 = Course::query()->create([
        'faculty_id' => $student->faculty_id,
        'department_id' => $student->department_id,
        'teacher_id' => $teacher->id,
        'academic_year_id' => $activeYear->id,
        'code' => 'KRS-102',
        'name' => 'Sistem Operasi',
        'credit' => 10,
        'semester' => 2,
    ]);

    $schedule1A = Schedule::query()->create([
        'faculty_id' => $student->faculty_id,
        'department_id' => $student->department_id,
        'academic_year_id' => $activeYear->id,
        'course_id' => $course1->id,
        'teacher_id' => $teacher->id,
        'classroom_id' => $classroom->id,
        'room' => 'R.101',
        'day_of_week' => ScheduleDay::SENIN->value,
        'start_time' => '08:00',
        'end_time' => '10:00',
        'quota' => 30,
    ]);

    $schedule1B = Schedule::query()->create([
        'faculty_id' => $student->faculty_id,
        'department_id' => $student->department_id,
        'academic_year_id' => $activeYear->id,
        'course_id' => $course1->id,
        'teacher_id' => $teacher->id,
        'classroom_id' => $classroomB->id,
        'room' => 'R.102',
        'day_of_week' => ScheduleDay::SELASA->value,
        'start_time' => '08:00',
        'end_time' => '10:00',
        'quota' => 30,
    ]);

    $schedule2Overlap = Schedule::query()->create([
        'faculty_id' => $student->faculty_id,
        'department_id' => $student->department_id,
        'academic_year_id' => $activeYear->id,
        'course_id' => $course2->id,
        'teacher_id' => $teacher->id,
        'classroom_id' => $classroomB->id,
        'room' => 'R.103',
        'day_of_week' => ScheduleDay::SENIN->value,
        'start_time' => '09:00',
        'end_time' => '11:00',
        'quota' => 30,
    ]);

    $schedule2Safe = Schedule::query()->create([
        'faculty_id' => $student->faculty_id,
        'department_id' => $student->department_id,
        'academic_year_id' => $activeYear->id,
        'course_id' => $course2->id,
        'teacher_id' => $teacher->id,
        'classroom_id' => $classroomB->id,
        'room' => 'R.104',
        'day_of_week' => ScheduleDay::RABU->value,
        'start_time' => '08:00',
        'end_time' => '10:00',
        'quota' => 30,
    ]);

    // 1. Blocked when DP not paid
    $activeYear->update(['is_krs_open' => true]);
    $this->actingAs($studentUser)
        ->post(route('student.study-plans.store'), ['schedule_ids' => [$schedule1A->id]])
        ->assertSessionHasErrors('krs');

    // Pay DP
    markStudentDpPaid($student, $activeYear->id);

    // 2. Blocked when is_krs_open = false
    $activeYear->update(['is_krs_open' => false]);
    $this->actingAs($studentUser)
        ->post(route('student.study-plans.store'), ['schedule_ids' => [$schedule1A->id]])
        ->assertSessionHasErrors('krs');

    $activeYear->update(['is_krs_open' => true]);

    // 3. Rejects duplicate course_id
    $this->actingAs($studentUser)
        ->post(route('student.study-plans.store'), ['schedule_ids' => [$schedule1A->id, $schedule1B->id]])
        ->assertSessionHasErrors('schedule_ids');

    // 4. Rejects time overlap on Senin
    $this->actingAs($studentUser)
        ->post(route('student.study-plans.store'), ['schedule_ids' => [$schedule1A->id, $schedule2Overlap->id]])
        ->assertSessionHasErrors('schedule_ids');

    // 5. Rejects exceeding dynamic IPS max credit limit (semester 2 + GPA 2.30 -> max 18 SKS, trying 20 SKS)
    $student->update(['semester' => 2]);
    Fee::query()->where('student_id', $student->id)->update(['semester' => 2]);
    StudyResult::query()->create([
        'student_id' => $student->id,
        'academic_year_id' => $activeYear->id,
        'semester' => 1,
        'gpa' => 2.30,
    ]);

    $this->actingAs($studentUser)
        ->post(route('student.study-plans.store'), ['schedule_ids' => [$schedule1A->id, $schedule2Safe->id]])
        ->assertSessionHasErrors('schedule_ids');

    // Raise IPS to 3.40 -> max 24 SKS -> 20 SKS succeeds!
    StudyResult::query()->where('student_id', $student->id)->update(['gpa' => 3.40]);

    $this->actingAs($studentUser)
        ->post(route('student.study-plans.store'), ['schedule_ids' => [$schedule1A->id, $schedule2Safe->id]])
        ->assertRedirect(route('student.study-plans.index'));

    $plan = StudyPlan::query()->where('student_id', $student->id)->firstOrFail();
    expect($plan->status)->toBe(StudyPlanStatus::PENDING);
    expect($plan->schedules()->count())->toBe(2);

    // Also block cross-department schedule ID tampering
    $foreignClassroom = Classroom::query()->create([
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'academic_year_id' => $activeYear->id,
        'name' => 'EXT-1',
        'slug' => 'ext-krs-1',
    ]);
    $foreignCourse = Course::query()->create([
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'academic_year_id' => $activeYear->id,
        'code' => 'EXT-KRS',
        'name' => 'Matkul Asing',
        'credit' => 2,
        'semester' => 1,
    ]);
    $foreignSchedule = Schedule::query()->create([
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'academic_year_id' => $activeYear->id,
        'course_id' => $foreignCourse->id,
        'teacher_id' => $teacher->id,
        'classroom_id' => $foreignClassroom->id,
        'room' => 'R.99',
        'day_of_week' => ScheduleDay::JUMAT->value,
        'start_time' => '08:00',
        'end_time' => '10:00',
        'quota' => 30,
    ]);

    $this->actingAs($studentUser)
        ->post(route('student.study-plans.store'), ['schedule_ids' => [$foreignSchedule->id]])
        ->assertSessionHasErrors('schedule_ids');
});

test('operator review workflow handles reject/resubmit, enforces locked quota cap on approve, blocks cross-department access, and downloads PDF KRS card', function () {
    $operatorUser = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $operator = $operatorUser->operator;
    $studentUser = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();
    $student = $studentUser->student;
    $teacher = Teachers::query()->firstOrFail();
    $activeYear = activeAcademicYear();
    $activeYear->update(['is_krs_open' => true]);

    $otherDept = Department::query()->where('id', '!=', $operator->department_id)->firstOrFail();
    $classroom = Classroom::query()->where('department_id', $operator->department_id)->firstOrFail();

    $course = Course::query()->create([
        'faculty_id' => $operator->faculty_id,
        'department_id' => $operator->department_id,
        'teacher_id' => $teacher->id,
        'academic_year_id' => $activeYear->id,
        'code' => 'QUOTA-101',
        'name' => 'Pemrograman Lanjut',
        'credit' => 3,
        'semester' => 1,
    ]);

    // Quota strictly = 1 seat!
    $tightSchedule = Schedule::query()->create([
        'faculty_id' => $operator->faculty_id,
        'department_id' => $operator->department_id,
        'academic_year_id' => $activeYear->id,
        'course_id' => $course->id,
        'teacher_id' => $teacher->id,
        'classroom_id' => $classroom->id,
        'room' => 'R.202',
        'day_of_week' => ScheduleDay::KAMIS->value,
        'start_time' => '10:00',
        'end_time' => '12:00',
        'quota' => 1,
    ]);

    // Student 1 pays DP & submits
    markStudentDpPaid($student, $activeYear->id);
    $this->actingAs($studentUser)
        ->post(route('student.study-plans.store'), ['schedule_ids' => [$tightSchedule->id]])
        ->assertRedirect(route('student.study-plans.index'));

    $plan1 = StudyPlan::query()->where('student_id', $student->id)->firstOrFail();

    // Reject requires notes
    $this->actingAs($operatorUser)
        ->patch(route('operator.study-plans.review', $plan1->id), [
            'status' => StudyPlanStatus::REJECT->value,
            'notes' => '',
        ])
        ->assertSessionHasErrors('notes');

    // Valid reject saves notes + reviewer
    $this->actingAs($operatorUser)
        ->patch(route('operator.study-plans.review', $plan1->id), [
            'status' => StudyPlanStatus::REJECT->value,
            'notes' => 'Mohon periksa jadwal ulang.',
        ])
        ->assertRedirect(route('operator.study-plans.show', $plan1->id));

    expect($plan1->fresh()->status)->toBe(StudyPlanStatus::REJECT);

    // Cannot download KRS card before Approve
    $this->actingAs($studentUser)
        ->get(route('student.study-plans.card', $plan1->id))
        ->assertForbidden();

    // Student 2 also submits for the same 1-seat schedule while plan1 is Pending
    $student2User = User::factory()->create(['email' => 'mhs-krs2@akadema.ac.id']);
    $student2User->assignRole('Student');
    $student2 = Student::query()->create([
        'user_id' => $student2User->id,
        'faculty_id' => $operator->faculty_id,
        'department_id' => $operator->department_id,
        'fee_group_id' => $student->fee_group_id,
        'student_number' => '2026000555',
        'semester' => 1,
        'batch' => 2026,
        'status' => StudentStatus::ACTIVE->value,
    ]);
    markStudentDpPaid($student2, $activeYear->id);

    $this->actingAs($student2User)
        ->post(route('student.study-plans.store'), ['schedule_ids' => [$tightSchedule->id]])
        ->assertRedirect(route('student.study-plans.index'));

    // Student 1 resubmits
    $this->actingAs($studentUser)
        ->post(route('student.study-plans.store'), ['schedule_ids' => [$tightSchedule->id]])
        ->assertRedirect(route('student.study-plans.index'));

    $plan1->refresh();
    $plan2 = StudyPlan::query()->where('student_id', $student2->id)->firstOrFail();

    // Operator approves plan1 (takes the 1/1 seat)
    $this->actingAs($operatorUser)
        ->patch(route('operator.study-plans.review', $plan1->id), [
            'status' => StudyPlanStatus::APPROVED->value,
        ])
        ->assertRedirect(route('operator.study-plans.show', $plan1->id));

    expect($plan1->fresh()->status)->toBe(StudyPlanStatus::APPROVED);
    expect($plan1->fresh()->reviewed_by)->toBe($operatorUser->id);

    // Student 1 cannot alter Approved KRS anymore
    $this->actingAs($studentUser)
        ->post(route('student.study-plans.store'), ['schedule_ids' => [$tightSchedule->id]])
        ->assertSessionHasErrors('krs');

    // Operator tries approving plan2 -> fails because 1/1 seat is now full!
    $this->actingAs($operatorUser)
        ->patch(route('operator.study-plans.review', $plan2->id), [
            'status' => StudyPlanStatus::APPROVED->value,
        ])
        ->assertSessionHasErrors('status');

    // Student 1 downloads Approved KRS PDF
    $pdfResponse = $this->actingAs($studentUser)
        ->get(route('student.study-plans.card', $plan1->id))
        ->assertOk();
    expect($pdfResponse->headers->get('content-type'))->toContain('application/pdf');
    expect(substr($pdfResponse->getContent(), 0, 4))->toBe('%PDF');

    // Student 2 cannot download Student 1's PDF card (Anti-IDOR)
    $this->actingAs($student2User)
        ->get(route('student.study-plans.card', $plan1->id))
        ->assertForbidden();

    // Foreign department KRS cannot be viewed/reviewed by Operator
    $foreignUser = User::factory()->create(['email' => 'mhs-other-krs@akadema.ac.id']);
    $foreignUser->assignRole('Student');
    $foreignStudent = Student::query()->create([
        'user_id' => $foreignUser->id,
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'fee_group_id' => $student->fee_group_id,
        'student_number' => '2026990555',
        'semester' => 1,
        'batch' => 2026,
        'status' => StudentStatus::ACTIVE->value,
    ]);
    $foreignPlan = StudyPlan::query()->create([
        'student_id' => $foreignStudent->id,
        'academic_year_id' => $activeYear->id,
        'semester' => 1,
        'status' => StudyPlanStatus::PENDING->value,
    ]);

    $this->actingAs($operatorUser)
        ->get(route('operator.study-plans.show', $foreignPlan->id))
        ->assertForbidden();

    $this->actingAs($operatorUser)
        ->patch(route('operator.study-plans.review', $foreignPlan->id), [
            'status' => StudyPlanStatus::APPROVED->value,
        ])
        ->assertForbidden();
});
