<?php

namespace App\Http\Controllers\Admin;

use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\SaveClassroomRequest;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Department;
use App\Models\Faculty;
use App\Services\ClassroomService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ClassroomController extends Controller
{
    public function __construct(
        protected ClassroomService $classroomService,
    ) {}

    public function index(Request $request): Response
    {
        return Inertia::render('Admin/Classrooms/Index', [
            'classrooms' => $this->classroomService->paginateForIndex($request),
            'filters' => $request->only(['search', 'department_id', 'academic_year_id', 'sort', 'direction', 'per_page']),
            'faculties' => Faculty::query()->orderBy('name')->get(['id', 'name', 'code']),
            'departments' => Department::query()->orderBy('name')->get(['id', 'faculty_id', 'name', 'code']),
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'semester']),
        ]);
    }

    public function store(SaveClassroomRequest $request): RedirectResponse
    {
        $this->authorize('create', Classroom::class);
        $this->classroomService->create($request->validated());

        flashMessage(MessageType::CREATED->message('kelas'));

        return redirect()->route('admin.classrooms.index');
    }

    public function update(SaveClassroomRequest $request, Classroom $classroom): RedirectResponse
    {
        $this->authorize('update', $classroom);
        $this->classroomService->update($classroom, $request->validated());

        flashMessage(MessageType::UPDATED->message('kelas'));

        return redirect()->route('admin.classrooms.index');
    }

    public function destroy(Classroom $classroom): RedirectResponse
    {
        $this->authorize('delete', $classroom);
        $this->classroomService->delete($classroom);

        flashMessage(MessageType::DELETED->message('kelas'));

        return redirect()->route('admin.classrooms.index');
    }
}
