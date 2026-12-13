<?php

namespace App\Http\Controllers\Operator;

use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\SaveClassroomRequest;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Services\ClassroomService;
use App\Traits\HasAcademicScope;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ClassroomController extends Controller
{
    use HasAcademicScope;

    public function __construct(
        protected ClassroomService $classroomService,
    ) {}

    public function index(Request $request): Response
    {
        $operator = $this->currentOperator();

        return Inertia::render('Operator/Classrooms/Index', [
            'classrooms' => $this->classroomService->paginateForIndex(
                $request,
                $operator?->faculty_id,
                $operator?->department_id,
            ),
            'filters' => $request->only(['search', 'academic_year_id', 'sort', 'direction', 'per_page']),
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'semester']),
            'lockedScope' => [
                'faculty_id' => $operator?->faculty_id,
                'department_id' => $operator?->department_id,
                'faculty_name' => $operator?->faculty?->name,
                'department_name' => $operator?->department?->name,
            ],
        ]);
    }

    public function store(SaveClassroomRequest $request): RedirectResponse
    {
        $this->authorize('create', Classroom::class);
        $this->classroomService->create($request->validated());

        flashMessage(MessageType::CREATED->message('kelas'));

        return redirect()->route('operator.classrooms.index');
    }

    public function update(SaveClassroomRequest $request, Classroom $classroom): RedirectResponse
    {
        $this->authorize('update', $classroom);
        $this->classroomService->update($classroom, $request->validated());

        flashMessage(MessageType::UPDATED->message('kelas'));

        return redirect()->route('operator.classrooms.index');
    }

    public function destroy(Classroom $classroom): RedirectResponse
    {
        $this->authorize('delete', $classroom);
        $this->classroomService->delete($classroom);

        flashMessage(MessageType::DELETED->message('kelas'));

        return redirect()->route('operator.classrooms.index');
    }
}
