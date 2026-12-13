<?php

namespace App\Http\Controllers\Admin;

use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\SaveTeacherRequest;
use App\Models\Department;
use App\Models\Faculty;
use App\Models\Teachers;
use App\Services\TeacherService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TeacherController extends Controller
{
    public function __construct(
        protected TeacherService $teacherService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Teachers::class);

        return Inertia::render('Admin/Teachers/Index', [
            'teachers' => $this->teacherService->paginateForIndex($request),
            'filters' => $request->only(['search', 'department_id', 'sort', 'direction', 'per_page']),
            'departments' => Department::query()->orderBy('name')->get(['id', 'faculty_id', 'name', 'code']),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Teachers::class);

        return Inertia::render('Admin/Teachers/Create', $this->formOptions());
    }

    public function store(SaveTeacherRequest $request): RedirectResponse
    {
        $this->authorize('create', Teachers::class);
        $this->teacherService->create($request->validated(), $request->file('avatar'));

        flashMessage(MessageType::CREATED->message('dosen'));

        return redirect()->route('admin.teachers.index');
    }

    public function edit(Teachers $teacher): Response
    {
        $this->authorize('update', $teacher);
        $teacher->load('user:id,name,email,avatar');

        return Inertia::render('Admin/Teachers/Edit', [
            'teacher' => $teacher,
            ...$this->formOptions(),
        ]);
    }

    public function update(SaveTeacherRequest $request, Teachers $teacher): RedirectResponse
    {
        $this->authorize('update', $teacher);
        $this->teacherService->update($teacher, $request->validated(), $request->file('avatar'));

        flashMessage(MessageType::UPDATED->message('dosen'));

        return redirect()->route('admin.teachers.index');
    }

    public function destroy(Teachers $teacher): RedirectResponse
    {
        $this->authorize('delete', $teacher);
        $this->teacherService->delete($teacher);

        flashMessage(MessageType::DELETED->message('dosen'));

        return redirect()->route('admin.teachers.index');
    }

    /**
     * @return array<string, mixed>
     */
    protected function formOptions(): array
    {
        return [
            'faculties' => Faculty::query()->orderBy('name')->get(['id', 'name', 'code']),
            'departments' => Department::query()->orderBy('name')->get(['id', 'faculty_id', 'name', 'code']),
        ];
    }
}
