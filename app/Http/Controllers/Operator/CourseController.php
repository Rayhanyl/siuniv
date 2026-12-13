<?php

namespace App\Http\Controllers\Operator;

use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\SaveCourseRequest;
use App\Models\AcademicYear;
use App\Models\Course;
use App\Models\Teachers;
use App\Services\CourseService;
use App\Traits\HasAcademicScope;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CourseController extends Controller
{
    use HasAcademicScope;

    public function __construct(
        protected CourseService $courseService,
    ) {}

    public function index(Request $request): Response
    {
        $operator = $this->currentOperator();

        return Inertia::render('Operator/Courses/Index', [
            'courses' => $this->courseService->paginateForIndex(
                $request,
                $operator?->faculty_id,
                $operator?->department_id,
            ),
            'filters' => $request->only(['search', 'semester', 'sort', 'direction', 'per_page']),
            'lockedScope' => $this->lockedScopePayload(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Operator/Courses/Create', $this->formOptions());
    }

    public function store(SaveCourseRequest $request): RedirectResponse
    {
        $this->authorize('create', Course::class);
        $this->courseService->create($request->validated());

        flashMessage(MessageType::CREATED->message('mata kuliah'));

        return redirect()->route('operator.courses.index');
    }

    public function edit(Course $course): Response
    {
        $this->authorize('update', $course);

        return Inertia::render('Operator/Courses/Edit', [
            'course' => $course,
            ...$this->formOptions(),
        ]);
    }

    public function update(SaveCourseRequest $request, Course $course): RedirectResponse
    {
        $this->authorize('update', $course);
        $this->courseService->update($course, $request->validated());

        flashMessage(MessageType::UPDATED->message('mata kuliah'));

        return redirect()->route('operator.courses.index');
    }

    public function destroy(Course $course): RedirectResponse
    {
        $this->authorize('delete', $course);
        $this->courseService->delete($course);

        flashMessage(MessageType::DELETED->message('mata kuliah'));

        return redirect()->route('operator.courses.index');
    }

    /**
     * @return array<string, mixed>
     */
    protected function formOptions(): array
    {
        $operator = $this->currentOperator();

        return [
            'lockedScope' => $this->lockedScopePayload(),
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'semester']),
            'teachers' => Teachers::query()
                ->with('user:id,name')
                ->when($operator, fn ($q) => $q->where('department_id', $operator->department_id))
                ->get(['id', 'user_id', 'department_id', 'teacher_number'])
                ->map(fn (Teachers $teacher) => [
                    'id' => $teacher->id,
                    'department_id' => $teacher->department_id,
                    'name' => $teacher->user?->name ?? $teacher->teacher_number,
                ]),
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
