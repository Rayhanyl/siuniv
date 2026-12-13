<?php

namespace Database\Seeders;

use App\Enums\StudentStatus;
use App\Models\Classroom;
use App\Models\Department;
use App\Models\Faculty;
use App\Models\FeeGroup;
use App\Models\Operator;
use App\Models\Student;
use App\Models\Teachers;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoUserSeeder extends Seeder
{
    public function run(): void
    {
        $faculty = Faculty::query()->where('code', 'fti')->firstOrFail();
        $department = Department::query()->where('code', 'ti')->firstOrFail();
        $classroom = Classroom::query()->where('department_id', $department->id)->first();
        $feeGroup = FeeGroup::query()->where('group', 2)->first();

        $admin = User::updateOrCreate(
            ['email' => 'admin@akadema.ac.id'],
            [
                'name' => 'Administrator AKADEMA',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'must_change_password' => false,
            ],
        );
        $admin->syncRoles(['Admin']);

        $operatorUser = User::updateOrCreate(
            ['email' => 'operator@akadema.ac.id'],
            [
                'name' => 'Operator Prodi TI',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'must_change_password' => false,
            ],
        );
        $operatorUser->syncRoles(['Operator']);

        Operator::updateOrCreate(
            ['user_id' => $operatorUser->id],
            [
                'faculty_id' => $faculty->id,
                'department_id' => $department->id,
                'employee_number' => 'OPR-2026001',
            ],
        );

        $teacherUser = User::updateOrCreate(
            ['email' => 'dosen@akadema.ac.id'],
            [
                'name' => 'Dr. Budi Santoso, M.Kom.',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'must_change_password' => false,
            ],
        );
        $teacherUser->syncRoles(['Teacher']);

        Teachers::updateOrCreate(
            ['user_id' => $teacherUser->id],
            [
                'faculty_id' => $faculty->id,
                'department_id' => $department->id,
                'teacher_number' => '0412088901',
                'academic_title' => 'Lektor Kepala',
            ],
        );

        $studentUser = User::updateOrCreate(
            ['email' => 'mahasiswa@akadema.ac.id'],
            [
                'name' => 'Nadia Putri Pratama',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'must_change_password' => false,
            ],
        );
        $studentUser->syncRoles(['Student']);

        Student::updateOrCreate(
            ['user_id' => $studentUser->id],
            [
                'faculty_id' => $faculty->id,
                'department_id' => $department->id,
                'classroom_id' => $classroom?->id,
                'fee_group_id' => $feeGroup?->id,
                'student_number' => '2026010001',
                'semester' => 1,
                'batch' => 2026,
                'status' => StudentStatus::ACTIVE->value,
            ],
        );
    }
}
