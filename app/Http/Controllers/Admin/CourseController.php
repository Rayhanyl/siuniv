<?php

namespace App\Http\Controllers\Admin;

use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\SaveCourseRequest;
use App\Models\AcademicYear;
use App\Models\Course;
use App\Models\Department;
use App\Models\Faculty;
use App\Models\Teachers;
use App\Services\CourseService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CourseController extends Controller
{
    public function __construct(
        protected CourseService $courseService,
    ) {}

    public function index(Request $request): Response
    {
        return Inertia::render('Admin/Courses/Index', [
            'courses' => $this->courseService->paginateForIndex($request),
            'filters' => $request->only(['search', 'department_id', 'semester', 'sort', 'direction', 'per_page']),
            'departments' => Department::query()->orderBy('name')->get(['id', 'faculty_id', 'name', 'code']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Courses/Create', $this->formOptions());
    }

    public function store(SaveCourseRequest $request): RedirectResponse
    {
        $this->authorize('create', Course::class);
        $this->courseService->create($request->validated());

        flashMessage(MessageType::CREATED->message('mata kuliah'));

        return redirect()->route('admin.courses.index');
    }

    public function edit(Course $course): Response
    {
        $this->authorize('update', $course);

        return Inertia::render('Admin/Courses/Edit', [
            'course' => $course,
            ...$this->formOptions(),
        ]);
    }

    public function update(SaveCourseRequest $request, Course $course): RedirectResponse
    {
        $this->authorize('update', $course);
        $this->courseService->update($course, $request->validated());

        flashMessage(MessageType::UPDATED->message('mata kuliah'));

        return redirect()->route('admin.courses.index');
    }

    public function destroy(Course $course): RedirectResponse
    {
        $this->authorize('delete', $course);
        $this->courseService->delete($course);

        flashMessage(MessageType::DELETED->message('mata kuliah'));

        return redirect()->route('admin.courses.index');
    }

    /**
     * @return array<string, mixed>
     */
    protected function formOptions(): array
    {
        return [
            'faculties' => Faculty::query()->orderBy('name')->get(['id', 'name', 'code']),
            'departments' => Department::query()->orderBy('name')->get(['id', 'faculty_id', 'name', 'code']),
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'semester']),
            'teachers' => Teachers::query()
                ->with('user:id,name')
                ->get(['id', 'user_id', 'department_id', 'teacher_number'])
                ->map(fn (Teachers $teacher) => [
                    'id' => $teacher->id,
                    'department_id' => $teacher->department_id,
                    'name' => $teacher->user?->name ?? $teacher->teacher_number,
                ]),
        ];
    }
}
