<?php

namespace App\Http\Controllers\Admin;

use App\Enums\MessageType;
use App\Enums\ScheduleDay;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\SaveScheduleRequest;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Course;
use App\Models\Department;
use App\Models\Faculty;
use App\Models\Schedule;
use App\Models\Teachers;
use App\Services\ScheduleService;
use Illuminate\Http\RedirectResponse;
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

        return Inertia::render('Admin/Schedules/Index', [
            'schedules' => $this->scheduleService->paginateForIndex($request),
            'filters' => $request->only(['search', 'department_id', 'academic_year_id', 'day_of_week', 'sort', 'direction', 'per_page']),
            'departments' => Department::query()->orderBy('name')->get(['id', 'faculty_id', 'name', 'code']),
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'semester', 'is_active']),
            'dayOptions' => ScheduleDay::options(),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Schedule::class);

        return Inertia::render('Admin/Schedules/Create', $this->formOptions());
    }

    public function store(SaveScheduleRequest $request): RedirectResponse
    {
        $this->authorize('create', Schedule::class);
        $this->scheduleService->create($request->validated());

        flashMessage(MessageType::CREATED->message('jadwal kuliah'));

        return redirect()->route('admin.schedules.index');
    }

    public function edit(Schedule $schedule): Response
    {
        $this->authorize('update', $schedule);

        return Inertia::render('Admin/Schedules/Edit', [
            'schedule' => [
                ...$schedule->toArray(),
                'start_time' => substr((string) $schedule->start_time, 0, 5),
                'end_time' => substr((string) $schedule->end_time, 0, 5),
                'approved_participants_count' => $this->scheduleService->approvedParticipantsCount($schedule),
            ],
            ...$this->formOptions(),
        ]);
    }

    public function update(SaveScheduleRequest $request, Schedule $schedule): RedirectResponse
    {
        $this->authorize('update', $schedule);
        $this->scheduleService->update($schedule, $request->validated());

        flashMessage(MessageType::UPDATED->message('jadwal kuliah'));

        return redirect()->route('admin.schedules.index');
    }

    public function destroy(Schedule $schedule): RedirectResponse
    {
        $this->authorize('delete', $schedule);
        $this->scheduleService->delete($schedule);

        flashMessage(MessageType::DELETED->message('jadwal kuliah'));

        return redirect()->route('admin.schedules.index');
    }

    /**
     * @return array<string, mixed>
     */
    protected function formOptions(): array
    {
        return [
            'faculties' => Faculty::query()->orderBy('name')->get(['id', 'name', 'code']),
            'departments' => Department::query()->orderBy('name')->get(['id', 'faculty_id', 'name', 'code']),
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'semester', 'is_active']),
            'courses' => Course::query()->orderBy('code')->get(['id', 'department_id', 'code', 'name', 'credit', 'semester']),
            'classrooms' => Classroom::query()->orderBy('name')->get(['id', 'department_id', 'academic_year_id', 'name']),
            'teachers' => Teachers::query()
                ->with('user:id,name')
                ->get(['id', 'user_id', 'department_id', 'teacher_number'])
                ->map(fn (Teachers $teacher) => [
                    'id' => $teacher->id,
                    'department_id' => $teacher->department_id,
                    'name' => $teacher->user?->name ?? $teacher->teacher_number,
                    'teacher_number' => $teacher->teacher_number,
                ]),
            'dayOptions' => ScheduleDay::options(),
        ];
    }
}
