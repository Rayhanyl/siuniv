<?php

namespace Database\Seeders;

use App\Enums\FeeInvoiceStatus;
use App\Enums\FeeStatus;
use App\Enums\ScheduleDay;
use App\Enums\StudyPlanStatus;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\Course;
use App\Models\Fee;
use App\Models\FeeInstallment;
use App\Models\Schedule;
use App\Models\Student;
use App\Models\StudyPlan;
use App\Models\Teachers;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Seeder opsional untuk simulasi demo lengkap (Mata Kuliah, Jadwal, Tagihan UKT, KRS & Presensi).
 * Jalankan manual: php artisan db:seed --class=DemoActivitySeeder
 */
class DemoActivitySeeder extends Seeder
{
    public function run(): void
    {
        $activeYear = activeAcademicYear();
        $teacher = Teachers::query()->where('teacher_number', '0412088901')->first();
        $student = Student::query()->where('student_number', '20261001')->first()
            ?? Student::query()->first();
        $operatorUser = User::query()->where('email', 'operator@akadema.ac.id')->first();

        if (!$activeYear || !$teacher || !$student) {
            return;
        }

        $classroom = Classroom::query()
            ->where('department_id', $student->department_id)
            ->first();

        if (!$classroom) {
            return;
        }

        $courseSpecs = [
            ['code' => 'TI-101', 'name' => 'Algoritma & Pemrograman', 'credit' => 3, 'semester' => 1, 'day' => ScheduleDay::SENIN->value, 'start' => '08:00', 'end' => '10:30', 'room' => 'Lab Komputer 1'],
            ['code' => 'TI-102', 'name' => 'Matematika Diskrit', 'credit' => 3, 'semester' => 1, 'day' => ScheduleDay::SELASA->value, 'start' => '10:00', 'end' => '12:30', 'room' => 'Gedung A - R.202'],
            ['code' => 'TI-103', 'name' => 'Pengantar Sistem Digital', 'credit' => 2, 'semester' => 1, 'day' => ScheduleDay::RABU->value, 'start' => '13:00', 'end' => '14:40', 'room' => 'Daring'],
        ];

        $scheduleIds = [];

        foreach ($courseSpecs as $spec) {
            $course = Course::query()->updateOrCreate(
                ['code' => $spec['code']],
                [
                    'faculty_id' => $student->faculty_id,
                    'department_id' => $student->department_id,
                    'teacher_id' => $teacher->id,
                    'academic_year_id' => $activeYear->id,
                    'name' => $spec['name'],
                    'credit' => $spec['credit'],
                    'semester' => $spec['semester'],
                ],
            );

            $schedule = Schedule::query()->updateOrCreate(
                [
                    'academic_year_id' => $activeYear->id,
                    'course_id' => $course->id,
                    'classroom_id' => $classroom->id,
                ],
                [
                    'faculty_id' => $student->faculty_id,
                    'department_id' => $student->department_id,
                    'teacher_id' => $teacher->id,
                    'room' => $spec['room'],
                    'day_of_week' => $spec['day'],
                    'start_time' => $spec['start'],
                    'end_time' => $spec['end'],
                    'quota' => 40,
                ],
            );

            $scheduleIds[] = $schedule->id;
        }

        $totalFee = (int) ($student->feeGroup?->amount ?? 3000000);
        $paidAmount = (int) ceil($totalFee * 0.5);

        $fee = Fee::query()->firstOrCreate(
            [
                'student_id' => $student->id,
                'academic_year_id' => $activeYear->id,
                'semester' => $student->semester,
            ],
            [
                'fee_code' => 'UKT-DEMO-' . $student->id . '-S' . $student->semester,
                'fee_group_id' => $student->fee_group_id,
                'total_amount' => $totalFee,
                'paid_amount' => $paidAmount,
                'remaining_amount' => max(0, $totalFee - $paidAmount),
                'status' => $totalFee > $paidAmount ? FeeInvoiceStatus::PARTIAL->value : FeeInvoiceStatus::PAID->value,
            ],
        );

        FeeInstallment::query()->firstOrCreate(
            ['order_id' => 'UKT-DEMO-ORD-' . $fee->id . '-1'],
            [
                'fee_id' => $fee->id,
                'installment_number' => 1,
                'amount' => $paidAmount,
                'status' => FeeStatus::SUCCESS->value,
                'payment_method' => 'manual',
                'paid_at' => now()->subDays(3),
                'verified_by' => $operatorUser?->id,
            ],
        );

        $studyPlan = StudyPlan::query()->firstOrCreate(
            [
                'student_id' => $student->id,
                'academic_year_id' => $activeYear->id,
                'semester' => $student->semester,
            ],
            [
                'status' => StudyPlanStatus::APPROVED->value,
                'reviewed_by' => $operatorUser?->id,
                'reviewed_at' => now()->subDays(2),
            ],
        );

        $studyPlan->schedules()->syncWithoutDetaching($scheduleIds);

        if (!empty($scheduleIds[0])) {
            $firstSchedule = Schedule::query()->find($scheduleIds[0]);
            if ($firstSchedule) {
                Attendance::query()->updateOrCreate(
                    [
                        'schedule_id' => $firstSchedule->id,
                        'student_id' => $student->id,
                        'section' => 1,
                    ],
                    [
                        'academic_year_id' => $activeYear->id,
                        'course_id' => $firstSchedule->course_id,
                        'classroom_id' => $classroom->id,
                        'status' => true,
                    ],
                );
            }
        }
    }
}
