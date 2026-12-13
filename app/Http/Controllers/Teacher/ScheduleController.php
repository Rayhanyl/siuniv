<?php

namespace App\Http\Controllers\Teacher;

use App\Enums\ScheduleDay;
use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\Schedule;
use App\Services\ScheduleService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ScheduleController extends Controller
{
    public function __construct(
        protected ScheduleService $scheduleService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Schedule::class);
        $teacher = $request->user()?->teacher;

        return Inertia::render('Teacher/Schedules/Index', [
            'schedules' => $this->scheduleService->paginateForIndex(
                $request,
                teacherId: $teacher?->id,
            ),
            'filters' => $request->only(['search', 'academic_year_id', 'day_of_week', 'sort', 'direction', 'per_page']),
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'semester', 'is_active']),
            'dayOptions' => ScheduleDay::options(),
        ]);
    }

    public function show(Schedule $schedule): Response
    {
        $this->authorize('view', $schedule);
        $schedule->load([
            'course:id,code,name,credit,semester',
            'classroom:id,name',
            'department:id,name,code',
            'academicYear:id,name,semester',
        ]);

        return Inertia::render('Teacher/Schedules/Show', [
            'schedule' => [
                ...$schedule->toArray(),
                'start_time' => substr((string) $schedule->start_time, 0, 5),
                'end_time' => substr((string) $schedule->end_time, 0, 5),
            ],
            'participants' => $this->scheduleService->getApprovedParticipants($schedule),
        ]);
    }
}
