<?php

namespace App\Services;

use App\Enums\FeeInvoiceStatus;
use App\Enums\FeeStatus;
use App\Enums\StudentStatus;
use App\Enums\StudyPlanStatus;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Course;
use App\Models\Fee;
use App\Models\FeeInstallment;
use App\Models\Operator;
use App\Models\Schedule;
use App\Models\Student;
use App\Models\StudyPlan;
use App\Models\Teachers;

class OperatorDashboardService
{
    /**
     * @return array<string, mixed>
     */
    public function getSummary(?Operator $operator, ?AcademicYear $activeYear): array
    {
        if (! $operator) {
            return ['kpis' => [], 'pending_study_plans' => [], 'recent_students' => []];
        }

        $departmentId = $operator->department_id;
        $activeYearId = $activeYear?->id;

        $totalStudents = Student::query()->where('department_id', $departmentId)->count();
        $activeStudents = Student::query()
            ->where('department_id', $departmentId)
            ->where('status', StudentStatus::ACTIVE->value)
            ->count();

        $teachersCount = Teachers::query()->where('department_id', $departmentId)->count();
        $coursesCount = Course::query()->where('department_id', $departmentId)->count();
        $classroomsCount = Classroom::query()->where('department_id', $departmentId)->count();
        $schedulesCount = Schedule::query()
            ->where('department_id', $departmentId)
            ->when($activeYearId, fn ($q) => $q->where('academic_year_id', $activeYearId))
            ->count();

        $studyPlanQuery = StudyPlan::query()
            ->whereHas('student', fn ($q) => $q->where('department_id', $departmentId))
            ->when($activeYearId, fn ($q) => $q->where('academic_year_id', $activeYearId));

        $studyPlansTotal = (clone $studyPlanQuery)->count();
        $studyPlansPending = (clone $studyPlanQuery)->where('status', StudyPlanStatus::PENDING->value)->count();
        $studyPlansApproved = (clone $studyPlanQuery)->where('status', StudyPlanStatus::APPROVED->value)->count();

        $feeQuery = Fee::query()
            ->whereHas('student', fn ($q) => $q->where('department_id', $departmentId))
            ->when($activeYearId, fn ($q) => $q->where('academic_year_id', $activeYearId));

        $uktCollected = (int) (clone $feeQuery)->sum('paid_amount');
        $uktRemaining = (int) (clone $feeQuery)->sum('remaining_amount');
        $feesUnpaidCount = (clone $feeQuery)
            ->where('status', '!=', FeeInvoiceStatus::PAID->value)
            ->count();

        $pendingInstallmentsCount = FeeInstallment::query()
            ->where('status', FeeStatus::PENDING->value)
            ->whereHas('fee.student', fn ($q) => $q->where('department_id', $departmentId))
            ->count();

        $pendingStudyPlans = (clone $studyPlanQuery)
            ->with(['student.user:id,name', 'student.classroom:id,name'])
            ->where('status', StudyPlanStatus::PENDING->value)
            ->latest()
            ->limit(5)
            ->get(['id', 'student_id', 'semester', 'status', 'created_at']);

        $recentStudents = Student::query()
            ->with(['user:id,name,email', 'classroom:id,name'])
            ->where('department_id', $departmentId)
            ->latest()
            ->limit(5)
            ->get(['id', 'user_id', 'classroom_id', 'student_number', 'semester', 'batch', 'status']);

        return [
            'scope' => [
                'faculty_name' => $operator->faculty?->name,
                'department_name' => $operator->department?->name,
                'department_code' => $operator->department?->code,
            ],
            'kpis' => [
                'total_students' => $totalStudents,
                'active_students' => $activeStudents,
                'teachers' => $teachersCount,
                'courses' => $coursesCount,
                'classrooms' => $classroomsCount,
                'schedules' => $schedulesCount,
                'study_plans_total' => $studyPlansTotal,
                'study_plans_pending' => $studyPlansPending,
                'study_plans_approved' => $studyPlansApproved,
                'ukt_collected' => $uktCollected,
                'ukt_remaining' => $uktRemaining,
                'fees_unpaid_count' => $feesUnpaidCount,
                'pending_installments_count' => $pendingInstallmentsCount,
            ],
            'pending_study_plans' => $pendingStudyPlans,
            'recent_students' => $recentStudents,
        ];
    }
}
