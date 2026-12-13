<?php

namespace App\Http\Controllers\Operator;

use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\SaveTeacherRequest;
use App\Models\Teachers;
use App\Services\TeacherService;
use App\Traits\HasAcademicScope;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TeacherController extends Controller
{
    use HasAcademicScope;

    public function __construct(
        protected TeacherService $teacherService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Teachers::class);
        $operator = $this->currentOperator();

        return Inertia::render('Operator/Teachers/Index', [
            'teachers' => $this->teacherService->paginateForIndex(
                $request,
                $operator?->faculty_id,
                $operator?->department_id,
            ),
            'filters' => $request->only(['search', 'sort', 'direction', 'per_page']),
            'lockedScope' => $this->lockedScopePayload(),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Teachers::class);

        return Inertia::render('Operator/Teachers/Create', [
            'lockedScope' => $this->lockedScopePayload(),
        ]);
    }

    public function store(SaveTeacherRequest $request): RedirectResponse
    {
        $this->authorize('create', Teachers::class);
        $this->teacherService->create($request->validated(), $request->file('avatar'));

        flashMessage(MessageType::CREATED->message('dosen'));

        return redirect()->route('operator.teachers.index');
    }

    public function edit(Teachers $teacher): Response
    {
        $this->authorize('update', $teacher);
        $teacher->load('user:id,name,email,avatar');

        return Inertia::render('Operator/Teachers/Edit', [
            'teacher' => $teacher,
            'lockedScope' => $this->lockedScopePayload(),
        ]);
    }

    public function update(SaveTeacherRequest $request, Teachers $teacher): RedirectResponse
    {
        $this->authorize('update', $teacher);
        $this->teacherService->update($teacher, $request->validated(), $request->file('avatar'));

        flashMessage(MessageType::UPDATED->message('dosen'));

        return redirect()->route('operator.teachers.index');
    }

    public function destroy(Teachers $teacher): RedirectResponse
    {
        $this->authorize('delete', $teacher);
        $this->teacherService->delete($teacher);

        flashMessage(MessageType::DELETED->message('dosen'));

        return redirect()->route('operator.teachers.index');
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
