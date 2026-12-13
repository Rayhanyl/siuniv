<?php

namespace App\Http\Controllers\Operator;

use App\Enums\MessageType;
use App\Enums\ScheduleDay;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\SaveScheduleRequest;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Course;
use App\Models\Schedule;
use App\Models\Teachers;
use App\Services\ScheduleService;
use App\Traits\HasAcademicScope;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ScheduleController extends Controller
{
    use HasAcademicScope;

    public function __construct(
        protected ScheduleService $scheduleService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Schedule::class);
        $operator = $this->currentOperator();

        return Inertia::render('Operator/Schedules/Index', [
            'schedules' => $this->scheduleService->paginateForIndex(
                $request,
                $operator?->faculty_id,
                $operator?->department_id,
            ),
            'filters' => $request->only(['search', 'academic_year_id', 'day_of_week', 'sort', 'direction', 'per_page']),
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'semester', 'is_active']),
            'dayOptions' => ScheduleDay::options(),
            'lockedScope' => $this->lockedScopePayload(),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Schedule::class);

        return Inertia::render('Operator/Schedules/Create', $this->formOptions());
    }

    public function store(SaveScheduleRequest $request): RedirectResponse
    {
        $this->authorize('create', Schedule::class);
        $this->scheduleService->create($request->validated());

        flashMessage(MessageType::CREATED->message('jadwal kuliah'));

        return redirect()->route('operator.schedules.index');
    }

    public function edit(Schedule $schedule): Response
    {
        $this->authorize('update', $schedule);

        return Inertia::render('Operator/Schedules/Edit', [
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

        return redirect()->route('operator.schedules.index');
    }

    public function destroy(Schedule $schedule): RedirectResponse
    {
        $this->authorize('delete', $schedule);
        $this->scheduleService->delete($schedule);

        flashMessage(MessageType::DELETED->message('jadwal kuliah'));

        return redirect()->route('operator.schedules.index');
    }

    /**
     * @return array<string, mixed>
     */
    protected function formOptions(): array
    {
        $operator = $this->currentOperator();

        return [
            'lockedScope' => $this->lockedScopePayload(),
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'semester', 'is_active']),
            'courses' => Course::query()
                ->when($operator, fn ($q) => $q->where('department_id', $operator->department_id))
                ->orderBy('code')
                ->get(['id', 'department_id', 'code', 'name', 'credit', 'semester']),
            'classrooms' => Classroom::query()
                ->when($operator, fn ($q) => $q->where('department_id', $operator->department_id))
                ->orderBy('name')
                ->get(['id', 'department_id', 'academic_year_id', 'name']),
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

    /**
     * @return array<string, mixed>
     */
    protected function lockedScopePayload(): array
    {
        $operator = $this->currentOperator();

        return [
            'faculty_id' => $operator?->faculty_id,
            'department_id' => $operator?->department_id,
            'faculty_name' => $operator?->faculty?->name,
            'department_name' => $operator?->department?->name,
        ];
    }
}
