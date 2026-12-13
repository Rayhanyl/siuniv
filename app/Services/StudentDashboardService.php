<?php

namespace App\Services;

use App\Enums\ArticleStatus;
use App\Enums\FeeInvoiceStatus;
use App\Enums\StudyPlanStatus;
use App\Models\AcademicYear;
use App\Models\Article;
use App\Models\Fee;
use App\Models\Student;
use App\Models\StudyPlan;
use App\Models\StudyResult;
use Illuminate\Support\Collection;

class StudentDashboardService
{
    public function __construct(
        protected StudyResultService $studyResultService,
        protected StudyPlanService $studyPlanService,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function getSummary(?Student $student, ?AcademicYear $activeYear): array
    {
        if (! $student) {
            return ['kpis' => [], 'announcements' => [], 'schedules' => []];
        }

        $fee = $activeYear
            ? Fee::query()
                ->where('student_id', $student->id)
                ->where('academic_year_id', $activeYear->id)
                ->where('semester', $student->semester)
                ->first()
            : null;

        $studyPlan = $activeYear
            ? StudyPlan::query()
                ->with(['schedules.course:id,code,name,credit', 'schedules.classroom:id,name'])
                ->where('student_id', $student->id)
                ->where('academic_year_id', $activeYear->id)
                ->where('semester', $student->semester)
                ->first()
            : null;

        $takenCredits = $studyPlan
            ? (int) $studyPlan->schedules->sum(fn ($s) => (int) ($s->course?->credit ?? 0))
            : 0;

        $latestResult = StudyResult::query()
            ->where('student_id', $student->id)
            ->orderByDesc('semester')
            ->orderByDesc('id')
            ->first();

        $cumulative = $this->studyResultService->computeCumulativeGpa($student);
        $eligibility = $this->studyPlanService->resolveEligibility($student, $activeYear);

        $announcements = $this->latestAnnouncements();

        return [
            'kpis' => [
                'semester' => (int) $student->semester,
                'fee_id' => $fee?->id,
                'fee_status' => $fee?->status?->value ?? FeeInvoiceStatus::UNPAID->value,
                'fee_remaining' => (int) ($fee?->remaining_amount ?? 0),
                'krs_status' => $studyPlan?->status?->value ?? 'Belum Diajukan',
                'taken_credits' => $takenCredits,
                'can_take_krs' => (bool) ($eligibility['can_take_krs'] ?? false),
                'last_ips' => $latestResult ? round((float) $latestResult->gpa, 2) : 0.0,
                'ipk' => $cumulative['ipk'],
                'total_credits' => $cumulative['total_credits'],
            ],
            'schedules' => $studyPlan && $studyPlan->status === StudyPlanStatus::APPROVED
                ? $studyPlan->schedules->map(fn ($s) => [
                    'id' => $s->id,
                    'course_code' => $s->course?->code,
                    'course_name' => $s->course?->name,
                    'classroom_name' => $s->classroom?->name,
                    'day_of_week' => $s->day_of_week?->value ?? (string) $s->day_of_week,
                    'start_time' => substr((string) $s->start_time, 0, 5),
                    'end_time' => substr((string) $s->end_time, 0, 5),
                    'room' => $s->room,
                ])->values()
                : collect(),
            'announcements' => $announcements,
        ];
    }

    /**
     * @return Collection<int, mixed>
     */
    protected function latestAnnouncements(): Collection
    {
        return Article::query()
            ->where('status', ArticleStatus::PUBLISHED->value)
            ->where('category', 'Pengumuman')
            ->orderByDesc('published_at')
            ->limit(4)
            ->get(['id', 'title', 'slug', 'excerpt', 'published_at']);
    }
}
