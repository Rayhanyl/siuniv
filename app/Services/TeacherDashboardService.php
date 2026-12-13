<?php

namespace App\Services;

use App\Enums\ArticleStatus;
use App\Enums\StudyPlanStatus;
use App\Models\AcademicYear;
use App\Models\Article;
use App\Models\Attendance;
use App\Models\Schedule;
use App\Models\Teachers;
use Illuminate\Support\Collection;

class TeacherDashboardService
{
    public function __construct(
        protected StudyResultService $studyResultService,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function getSummary(?Teachers $teacher, ?AcademicYear $activeYear): array
    {
        if (! $teacher) {
            return ['kpis' => [], 'schedules' => [], 'announcements' => []];
        }

        $schedulesQuery = Schedule::query()
            ->with(['course:id,code,name,credit', 'classroom:id,name'])
            ->withCount([
                'studyPlans as approved_participants_count' => fn ($q) => $q->where('status', StudyPlanStatus::APPROVED->value),
            ])
            ->where('teacher_id', $teacher->id)
            ->when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id));

        $schedules = (clone $schedulesQuery)
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->get();

        $totalStudents = $schedules->sum('approved_participants_count');
        $finalizedClasses = 0;

        $scheduleItems = $schedules->map(function (Schedule $schedule) use (&$finalizedClasses) {
            $isLocked = $this->studyResultService->isScheduleLocked($schedule);
            if ($isLocked) {
                $finalizedClasses++;
            }

            $attendanceSections = Attendance::query()
                ->where('schedule_id', $schedule->id)
                ->distinct()
                ->count('section');

            return [
                'id' => $schedule->id,
                'course_code' => $schedule->course?->code,
                'course_name' => $schedule->course?->name,
                'credit' => (int) ($schedule->course?->credit ?? 0),
                'classroom_name' => $schedule->classroom?->name,
                'day_of_week' => $schedule->day_of_week?->value ?? (string) $schedule->day_of_week,
                'start_time' => substr((string) $schedule->start_time, 0, 5),
                'end_time' => substr((string) $schedule->end_time, 0, 5),
                'room' => $schedule->room,
                'participants_count' => (int) $schedule->approved_participants_count,
                'attendance_sections' => $attendanceSections,
                'is_locked' => $isLocked,
            ];
        })->values();

        $announcements = $this->latestAnnouncements();

        return [
            'kpis' => [
                'teaching_schedules' => $schedules->count(),
                'total_students' => $totalStudents,
                'finalized_classes' => $finalizedClasses,
                'pending_grading_classes' => max(0, $schedules->count() - $finalizedClasses),
                'is_grade_open' => (bool) ($activeYear?->is_grade_open ?? false),
            ],
            'schedules' => $scheduleItems,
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
