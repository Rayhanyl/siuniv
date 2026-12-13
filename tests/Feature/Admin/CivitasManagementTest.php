<?php

use App\Enums\StudentStatus;
use App\Models\Classroom;
use App\Models\Course;
use App\Models\Department;
use App\Models\Faculty;
use App\Models\Fee;
use App\Models\FeeGroup;
use App\Models\Operator;
use App\Models\Student;
use App\Models\Teachers;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    $this->seed(DatabaseSeeder::class);
});

test('admin can manage operators with forced role and must_change_password while operator is blocked', function () {
    $admin = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();
    $operatorUser = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $department = Department::query()->firstOrFail();

    $this->actingAs($operatorUser)
        ->get(route('admin.operators.index'))
        ->assertForbidden();

    $this->actingAs($admin)
        ->post(route('admin.operators.store'), [
            'name' => 'Operator Kedua',
            'email' => 'operator2@akadema.ac.id',
            'password' => 'Secret123!',
            'employee_number' => '199001012020011099',
            'faculty_id' => $department->faculty_id,
            'department_id' => $department->id,
        ])
        ->assertRedirect(route('admin.operators.index'));

    $createdUser = User::query()->where('email', 'operator2@akadema.ac.id')->firstOrFail();
    expect($createdUser->hasRole('Operator'))->toBeTrue();
    expect($createdUser->must_change_password)->toBeTrue();

    $createdOperator = Operator::query()->where('user_id', $createdUser->id)->firstOrFail();

    $this->actingAs($admin)
        ->delete(route('admin.operators.destroy', $createdOperator->id))
        ->assertRedirect(route('admin.operators.index'));

    $this->assertDatabaseMissing('operators', ['id' => $createdOperator->id]);
    $this->assertSoftDeleted('users', ['id' => $createdUser->id]);
});

test('svg upload is rejected when creating operator, teacher, or student', function () {
    $admin = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();
    $department = Department::query()->firstOrFail();
    $feeGroup = FeeGroup::query()->firstOrFail();

    $svgFile = UploadedFile::fake()->create('malicious.svg', 10, 'image/svg+xml');

    $this->actingAs($admin)
        ->post(route('admin.operators.store'), [
            'name' => 'Operator SVG',
            'email' => 'op-svg@akadema.ac.id',
            'password' => 'Secret123!',
            'employee_number' => '199101012020011088',
            'faculty_id' => $department->faculty_id,
            'department_id' => $department->id,
            'avatar' => $svgFile,
        ])
        ->assertSessionHasErrors('avatar');

    $this->actingAs($admin)
        ->post(route('admin.students.store'), [
            'name' => 'Student SVG',
            'email' => 'st-svg@akadema.ac.id',
            'password' => 'Secret123!',
            'student_number' => '2026990001',
            'faculty_id' => $department->faculty_id,
            'department_id' => $department->id,
            'fee_group_id' => $feeGroup->id,
            'batch' => 2026,
            'semester' => 1,
            'status' => StudentStatus::ACTIVE->value,
            'avatar' => $svgFile,
        ])
        ->assertSessionHasErrors('avatar');
});

test('operator cannot access or mutate teachers and students outside their department and scope is forced on create', function () {
    $operatorUser = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $operator = $operatorUser->operator;

    $otherDept = Department::query()
        ->where('id', '!=', $operator->department_id)
        ->firstOrFail();
    $feeGroup = FeeGroup::query()->firstOrFail();

    // Create a foreign teacher and foreign student in another department
    $foreignTeacherUser = User::factory()->create(['email' => 'foreign-dosen@akadema.ac.id']);
    $foreignTeacherUser->assignRole('Teacher');
    $foreignTeacher = Teachers::query()->create([
        'user_id' => $foreignTeacherUser->id,
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'teacher_number' => '9988776655',
    ]);

    $foreignStudentUser = User::factory()->create(['email' => 'foreign-mhs@akadema.ac.id']);
    $foreignStudentUser->assignRole('Student');
    $foreignStudent = Student::query()->create([
        'user_id' => $foreignStudentUser->id,
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'fee_group_id' => $feeGroup->id,
        'student_number' => '9920260001',
        'semester' => 1,
        'batch' => 2026,
        'status' => StudentStatus::ACTIVE->value,
    ]);

    // Operator cannot edit/update/delete foreign teacher or student
    $this->actingAs($operatorUser)
        ->get(route('operator.teachers.edit', $foreignTeacher->id))
        ->assertForbidden();

    $this->actingAs($operatorUser)
        ->delete(route('operator.teachers.destroy', $foreignTeacher->id))
        ->assertForbidden();

    $this->actingAs($operatorUser)
        ->get(route('operator.students.edit', $foreignStudent->id))
        ->assertForbidden();

    $this->actingAs($operatorUser)
        ->delete(route('operator.students.destroy', $foreignStudent->id))
        ->assertForbidden();

    // Tampered faculty_id / department_id on create is forced to operator's scope
    $this->actingAs($operatorUser)
        ->post(route('operator.students.store'), [
            'name' => 'Mahasiswa Prodi Sendiri',
            'email' => 'mhs-sendiri@akadema.ac.id',
            'password' => 'Secret123!',
            'student_number' => '2026880001',
            'faculty_id' => $otherDept->faculty_id,
            'department_id' => $otherDept->id,
            'fee_group_id' => $feeGroup->id,
            'batch' => 2026,
            'semester' => 1,
            'status' => StudentStatus::ACTIVE->value,
        ])
        ->assertRedirect(route('operator.students.index'));

    $createdStudent = Student::query()->where('student_number', '2026880001')->firstOrFail();
    expect($createdStudent->department_id)->toBe($operator->department_id);
    expect($createdStudent->user->hasRole('Student'))->toBeTrue();
    expect($createdStudent->user->must_change_password)->toBeTrue();
});

test('delete guards prevent deleting teachers with courses or students with fee records', function () {
    $admin = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();
    $teacher = Teachers::query()->firstOrFail();
    $student = Student::query()->firstOrFail();
    $feeGroup = FeeGroup::query()->firstOrFail();
    $activeYear = activeAcademicYear();

    Course::query()->create([
        'faculty_id' => $teacher->faculty_id,
        'department_id' => $teacher->department_id,
        'teacher_id' => $teacher->id,
        'academic_year_id' => $activeYear->id,
        'code' => 'MK-GUARD-01',
        'name' => 'Algoritma Pemrograman',
        'credit' => 3,
        'semester' => 1,
    ]);

    Fee::query()->create([
        'fee_code' => 'UKT-GUARD-001',
        'student_id' => $student->id,
        'fee_group_id' => $feeGroup->id,
        'academic_year_id' => $activeYear->id,
        'semester' => 1,
        'total_amount' => 3000000,
        'paid_amount' => 0,
        'remaining_amount' => 3000000,
        'status' => 'Belum Bayar',
    ]);

    $this->actingAs($admin)
        ->delete(route('admin.teachers.destroy', $teacher->id))
        ->assertSessionHasErrors('teacher');

    $this->actingAs($admin)
        ->delete(route('admin.students.destroy', $student->id))
        ->assertSessionHasErrors('student');
});

test('bulk student semester promotion updates only active students inside department scope', function () {
    $operatorUser = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $operator = $operatorUser->operator;

    $otherDept = Department::query()
        ->where('id', '!=', $operator->department_id)
        ->firstOrFail();
    $feeGroup = FeeGroup::query()->firstOrFail();

    $targetClassroom = Classroom::query()->create([
        'faculty_id' => $operator->faculty_id,
        'department_id' => $operator->department_id,
        'academic_year_id' => activeAcademicYear()->id,
        'name' => 'TI-2A',
        'slug' => 'ti-2a-test',
    ]);

    $activeStudentUser = User::factory()->create(['email' => 'aktif1@akadema.ac.id']);
    $activeStudentUser->assignRole('Student');
    $activeStudent = Student::query()->create([
        'user_id' => $activeStudentUser->id,
        'faculty_id' => $operator->faculty_id,
        'department_id' => $operator->department_id,
        'fee_group_id' => $feeGroup->id,
        'student_number' => '2025010101',
        'semester' => 1,
        'batch' => 2025,
        'status' => StudentStatus::ACTIVE->value,
    ]);

    $leaveStudentUser = User::factory()->create(['email' => 'cuti1@akadema.ac.id']);
    $leaveStudentUser->assignRole('Student');
    $leaveStudent = Student::query()->create([
        'user_id' => $leaveStudentUser->id,
        'faculty_id' => $operator->faculty_id,
        'department_id' => $operator->department_id,
        'fee_group_id' => $feeGroup->id,
        'student_number' => '2025010102',
        'semester' => 1,
        'batch' => 2025,
        'status' => StudentStatus::LEAVE->value,
    ]);

    $foreignActiveUser = User::factory()->create(['email' => 'foreign-aktif@akadema.ac.id']);
    $foreignActiveUser->assignRole('Student');
    $foreignActive = Student::query()->create([
        'user_id' => $foreignActiveUser->id,
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'fee_group_id' => $feeGroup->id,
        'student_number' => '2025990101',
        'semester' => 1,
        'batch' => 2025,
        'status' => StudentStatus::ACTIVE->value,
    ]);

    // Even if Operator tries passing another department_id, request forces operator's own department
    $this->actingAs($operatorUser)
        ->post(route('operator.students.promote'), [
            'department_id' => $otherDept->id,
            'from_semester' => 1,
            'batch' => 2025,
            'target_classroom_id' => $targetClassroom->id,
        ])
        ->assertRedirect(route('operator.students.index'));

    $activeStudent->refresh();
    $leaveStudent->refresh();
    $foreignActive->refresh();

    expect($activeStudent->semester)->toBe(2);
    expect($activeStudent->classroom_id)->toBe($targetClassroom->id);
    expect($leaveStudent->semester)->toBe(1);
    expect($foreignActive->semester)->toBe(1);
});
