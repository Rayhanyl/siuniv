<?php

namespace App\Http\Controllers\Admin;

use App\Enums\MessageType;
use App\Enums\StudentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\PromoteStudentsRequest;
use App\Http\Requests\Academic\SaveStudentRequest;
use App\Models\Classroom;
use App\Models\Department;
use App\Models\Faculty;
use App\Models\FeeGroup;
use App\Models\Student;
use App\Services\StudentPromotionService;
use App\Services\StudentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentController extends Controller
{
    public function __construct(
        protected StudentService $studentService,
        protected StudentPromotionService $promotionService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Student::class);

        return Inertia::render('Admin/Students/Index', [
            'students' => $this->studentService->paginateForIndex($request),
            'filters' => $request->only(['search', 'department_id', 'status', 'batch', 'sort', 'direction', 'per_page']),
            'departments' => Department::query()->orderBy('name')->get(['id', 'faculty_id', 'name', 'code']),
            'classrooms' => Classroom::query()->orderBy('name')->get(['id', 'department_id', 'name']),
            'statusOptions' => StudentStatus::options(),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Student::class);

        return Inertia::render('Admin/Students/Create', $this->formOptions());
    }

    public function store(SaveStudentRequest $request): RedirectResponse
    {
        $this->authorize('create', Student::class);
        $this->studentService->create($request->validated(), $request->file('avatar'));

        flashMessage(MessageType::CREATED->message('mahasiswa'));

        return redirect()->route('admin.students.index');
    }

    public function edit(Student $student): Response
    {
        $this->authorize('update', $student);
        $student->load('user:id,name,email,avatar');

        return Inertia::render('Admin/Students/Edit', [
            'student' => $student,
            ...$this->formOptions(),
        ]);
    }

    public function update(SaveStudentRequest $request, Student $student): RedirectResponse
    {
        $this->authorize('update', $student);
        $this->studentService->update($student, $request->validated(), $request->file('avatar'));

        flashMessage(MessageType::UPDATED->message('mahasiswa'));

        return redirect()->route('admin.students.index');
    }

    public function destroy(Student $student): RedirectResponse
    {
        $this->authorize('delete', $student);
        $this->studentService->delete($student);

        flashMessage(MessageType::DELETED->message('mahasiswa'));

        return redirect()->route('admin.students.index');
    }

    public function previewPromotion(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Student::class);

        $departmentId = $request->integer('department_id');
        $fromSemester = $request->integer('from_semester');
        $batch = $request->filled('batch') ? $request->integer('batch') : null;

        if ($departmentId <= 0 || $fromSemester <= 0) {
            return response()->json(['eligible_count' => 0]);
        }

        return response()->json([
            'eligible_count' => $this->promotionService->countEligible($departmentId, $fromSemester, $batch),
        ]);
    }

    public function promote(PromoteStudentsRequest $request): RedirectResponse
    {
        $this->authorize('viewAny', Student::class);
        $data = $request->validated();

        $count = $this->promotionService->promote(
            (int) $data['department_id'],
            (int) $data['from_semester'],
            isset($data['batch']) ? (int) $data['batch'] : null,
            isset($data['target_classroom_id']) ? (int) $data['target_classroom_id'] : null,
        );

        if ($count === 0) {
            flashMessage('Tidak ada mahasiswa aktif yang memenuhi syarat kenaikan semester.', 'warning');
        } else {
            flashMessage("Berhasil menaikkan semester untuk {$count} mahasiswa aktif.");
        }

        return redirect()->route('admin.students.index');
    }

    /**
     * @return array<string, mixed>
     */
    protected function formOptions(): array
    {
        return [
            'faculties' => Faculty::query()->orderBy('name')->get(['id', 'name', 'code']),
            'departments' => Department::query()->orderBy('name')->get(['id', 'faculty_id', 'name', 'code']),
            'classrooms' => Classroom::query()->orderBy('name')->get(['id', 'department_id', 'name']),
            'feeGroups' => FeeGroup::query()->orderBy('group')->get(['id', 'group', 'amount']),
            'statusOptions' => StudentStatus::options(),
        ];
    }
}
