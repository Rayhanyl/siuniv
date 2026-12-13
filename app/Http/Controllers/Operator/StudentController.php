<?php

namespace App\Http\Controllers\Operator;

use App\Enums\MessageType;
use App\Enums\StudentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\PromoteStudentsRequest;
use App\Http\Requests\Academic\SaveStudentRequest;
use App\Models\Classroom;
use App\Models\FeeGroup;
use App\Models\Student;
use App\Services\StudentPromotionService;
use App\Services\StudentService;
use App\Traits\HasAcademicScope;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentController extends Controller
{
    use HasAcademicScope;

    public function __construct(
        protected StudentService $studentService,
        protected StudentPromotionService $promotionService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Student::class);
        $operator = $this->currentOperator();

        return Inertia::render('Operator/Students/Index', [
            'students' => $this->studentService->paginateForIndex(
                $request,
                $operator?->faculty_id,
                $operator?->department_id,
            ),
            'filters' => $request->only(['search', 'status', 'batch', 'sort', 'direction', 'per_page']),
            'lockedScope' => $this->lockedScopePayload(),
            'classrooms' => Classroom::query()
                ->when($operator, fn ($q) => $q->where('department_id', $operator->department_id))
                ->orderBy('name')
                ->get(['id', 'department_id', 'name']),
            'statusOptions' => StudentStatus::options(),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Student::class);

        return Inertia::render('Operator/Students/Create', $this->formOptions());
    }

    public function store(SaveStudentRequest $request): RedirectResponse
    {
        $this->authorize('create', Student::class);
        $this->studentService->create($request->validated(), $request->file('avatar'));

        flashMessage(MessageType::CREATED->message('mahasiswa'));

        return redirect()->route('operator.students.index');
    }

    public function edit(Student $student): Response
    {
        $this->authorize('update', $student);
        $student->load('user:id,name,email,avatar');

        return Inertia::render('Operator/Students/Edit', [
            'student' => $student,
            ...$this->formOptions(),
        ]);
    }

    public function update(SaveStudentRequest $request, Student $student): RedirectResponse
    {
        $this->authorize('update', $student);
        $this->studentService->update($student, $request->validated(), $request->file('avatar'));

        flashMessage(MessageType::UPDATED->message('mahasiswa'));

        return redirect()->route('operator.students.index');
    }

    public function destroy(Student $student): RedirectResponse
    {
        $this->authorize('delete', $student);
        $this->studentService->delete($student);

        flashMessage(MessageType::DELETED->message('mahasiswa'));

        return redirect()->route('operator.students.index');
    }

    public function previewPromotion(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Student::class);
        $operator = $this->currentOperator();
        $fromSemester = $request->integer('from_semester');
        $batch = $request->filled('batch') ? $request->integer('batch') : null;

        if (! $operator || $fromSemester <= 0) {
            return response()->json(['eligible_count' => 0]);
        }

        return response()->json([
            'eligible_count' => $this->promotionService->countEligible(
                (int) $operator->department_id,
                $fromSemester,
                $batch,
            ),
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

        return redirect()->route('operator.students.index');
    }

    /**
     * @return array<string, mixed>
     */
    protected function formOptions(): array
    {
        $operator = $this->currentOperator();

        return [
            'lockedScope' => $this->lockedScopePayload(),
            'classrooms' => Classroom::query()
                ->when($operator, fn ($q) => $q->where('department_id', $operator->department_id))
                ->orderBy('name')
                ->get(['id', 'department_id', 'name']),
            'feeGroups' => FeeGroup::query()->orderBy('group')->get(['id', 'group', 'amount']),
            'statusOptions' => StudentStatus::options(),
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
