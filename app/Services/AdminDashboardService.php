<?php

namespace App\Services;

use App\Enums\ArticleStatus;
use App\Enums\FeeInvoiceStatus;
use App\Enums\StudentStatus;
use App\Enums\StudyPlanStatus;
use App\Models\AcademicYear;
use App\Models\Article;
use App\Models\Classroom;
use App\Models\ContactMessage;
use App\Models\Course;
use App\Models\Department;
use App\Models\Faculty;
use App\Models\Faq;
use App\Models\Fee;
use App\Models\FeeGroup;
use App\Models\FeeSetting;
use App\Models\GradeScale;
use App\Models\GradeWeightConfig;
use App\Models\Operator;
use App\Models\Schedule;
use App\Models\Student;
use App\Models\StudyPlan;
use App\Models\Teachers;
use App\Models\Testimonial;

class AdminDashboardService
{
    /**
     * @return array<string, mixed>
     */
    public function getSummary(?AcademicYear $activeYear): array
    {
        $activeYearId = $activeYear?->id;

        $totalStudents = Student::query()->count();
        $activeStudents = Student::query()
            ->where('status', StudentStatus::ACTIVE->value)
            ->count();

        $feeBaseQuery = Fee::query()
            ->when($activeYearId, fn ($q) => $q->where('academic_year_id', $activeYearId));

        $totalBilled = (int) (clone $feeBaseQuery)->sum('total_amount');
        $totalCollected = (int) (clone $feeBaseQuery)->sum('paid_amount');
        $totalRemaining = (int) (clone $feeBaseQuery)->sum('remaining_amount');

        $feeStatusCounts = (clone $feeBaseQuery)
            ->selectRaw('status, COUNT(*) as total, COALESCE(SUM(total_amount), 0) as sum_total, COALESCE(SUM(paid_amount), 0) as sum_paid')
            ->groupBy('status')
            ->get()
            ->keyBy(fn ($row) => $row->status?->value ?? $row->status);

        $feeDistribution = collect([
            FeeInvoiceStatus::PAID->value => '#10b981',
            FeeInvoiceStatus::PARTIAL->value => '#d4a037',
            FeeInvoiceStatus::UNPAID->value => '#ef4444',
        ])->map(function (string $color, string $status) use ($feeStatusCounts) {
            $row = $feeStatusCounts->get($status);

            return [
                'name' => $status,
                'count' => (int) ($row->total ?? 0),
                'billed' => (int) ($row->sum_total ?? 0),
                'paid' => (int) ($row->sum_paid ?? 0),
                'fill' => $color,
            ];
        })->values()->all();

        $studyPlanBaseQuery = StudyPlan::query()
            ->when($activeYearId, fn ($q) => $q->where('academic_year_id', $activeYearId));

        $studyPlanCounts = (clone $studyPlanBaseQuery)
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $studyPlanDistribution = collect([
            ['name' => StudyPlanStatus::APPROVED->value, 'label' => 'Disetujui', 'fill' => '#10b981'],
            ['name' => StudyPlanStatus::PENDING->value, 'label' => 'Menunggu', 'fill' => '#d4a037'],
            ['name' => StudyPlanStatus::REJECT->value, 'label' => 'Ditolak', 'fill' => '#ef4444'],
        ])->map(fn (array $item) => [
            'status' => $item['name'],
            'label' => $item['label'],
            'count' => (int) ($studyPlanCounts[$item['name']] ?? 0),
            'fill' => $item['fill'],
        ])->values()->all();

        $facultiesBreakdown = Faculty::query()
            ->withCount([
                'departments',
                'teachers',
                'courses',
                'students as active_students_count' => fn ($q) => $q->where('status', StudentStatus::ACTIVE->value),
            ])
            ->orderBy('name')
            ->get()
            ->map(fn (Faculty $faculty) => [
                'id' => $faculty->id,
                'code' => $faculty->code,
                'name' => $faculty->name,
                'departments_count' => (int) $faculty->departments_count,
                'teachers_count' => (int) $faculty->teachers_count,
                'courses_count' => (int) $faculty->courses_count,
                'active_students_count' => (int) $faculty->active_students_count,
            ])
            ->all();

        $recentMessages = ContactMessage::query()
            ->latest()
            ->limit(5)
            ->get(['id', 'name', 'email', 'subject', 'is_read', 'created_at']);

        $recentArticles = Article::query()
            ->with('author:id,name')
            ->latest('published_at')
            ->latest('id')
            ->limit(4)
            ->get(['id', 'user_id', 'title', 'slug', 'category', 'status', 'published_at']);

        return [
            'kpis' => [
                'faculties' => Faculty::query()->count(),
                'departments' => Department::query()->count(),
                'active_students' => $activeStudents,
                'total_students' => $totalStudents,
                'teachers' => Teachers::query()->count(),
                'operators' => Operator::query()->count(),
                'courses' => Course::query()->count(),
                'classrooms' => Classroom::query()->count(),
                'schedules' => Schedule::query()
                    ->when($activeYearId, fn ($q) => $q->where('academic_year_id', $activeYearId))
                    ->count(),
                'ukt_billed' => $totalBilled,
                'ukt_collected' => $totalCollected,
                'ukt_remaining' => $totalRemaining,
                'ukt_collection_rate' => $totalBilled > 0
                    ? round(($totalCollected / $totalBilled) * 100, 1)
                    : 0.0,
                'study_plans_total' => (int) $studyPlanCounts->sum(),
                'study_plans_pending' => (int) ($studyPlanCounts[StudyPlanStatus::PENDING->value] ?? 0),
                'unread_messages' => ContactMessage::query()->where('is_read', false)->count(),
                'total_messages' => ContactMessage::query()->count(),
            ],
            'charts' => [
                'fee_distribution' => $feeDistribution,
                'study_plan_distribution' => $studyPlanDistribution,
            ],
            'faculties_breakdown' => $facultiesBreakdown,
            'recent_messages' => $recentMessages,
            'recent_articles' => $recentArticles,
            'system_counts' => [
                'academic_years' => AcademicYear::query()->count(),
                'fee_groups' => FeeGroup::query()->count(),
                'fee_settings' => FeeSetting::query()->count(),
                'grade_weights' => GradeWeightConfig::query()->count(),
                'grade_scales' => GradeScale::query()->count(),
                'published_articles' => Article::query()->where('status', ArticleStatus::PUBLISHED->value)->count(),
                'active_testimonials' => Testimonial::query()->where('is_active', true)->count(),
                'active_faqs' => Faq::query()->where('is_active', true)->count(),
            ],
        ];
    }
}
