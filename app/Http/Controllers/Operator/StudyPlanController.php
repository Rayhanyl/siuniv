<?php

namespace App\Http\Controllers\Operator;

use App\Enums\StudyPlanStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\ReviewStudyPlanRequest;
use App\Models\AcademicYear;
use App\Models\StudyPlan;
use App\Services\PdfExportService;
use App\Services\StudyPlanService;
use App\Traits\HasAcademicScope;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class StudyPlanController extends Controller
{
    use HasAcademicScope;

    public function __construct(
        protected StudyPlanService $studyPlanService,
        protected PdfExportService $pdfExportService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', StudyPlan::class);
        $operator = $this->currentOperator();

        return Inertia::render('Operator/StudyPlans/Index', [
            'studyPlans' => $this->studyPlanService->paginateForIndex(
                $request,
                $operator?->faculty_id,
                $operator?->department_id,
            ),
            'filters' => $request->only(['search', 'academic_year_id', 'status', 'sort', 'direction', 'per_page']),
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'semester', 'is_active']),
            'statusOptions' => StudyPlanStatus::options(),
            'lockedScope' => $this->lockedScopePayload(),
        ]);
    }

    public function show(StudyPlan $studyPlan): Response
    {
        $this->authorize('view', $studyPlan);

        $studyPlan->load([
            'student.user:id,name,email,avatar',
            'student.department:id,name,code',
            'student.faculty:id,name,code',
            'student.classroom:id,name',
            'academicYear:id,name,semester',
            'reviewer:id,name',
            'schedules' => fn ($q) => $q
                ->with(['course:id,code,name,credit,semester', 'classroom:id,name', 'teacher.user:id,name'])
                ->withCount(['studyPlans as approved_participants_count' => fn ($sp) => $sp->where('status', StudyPlanStatus::APPROVED->value)]),
        ]);

        return Inertia::render('Operator/StudyPlans/Show', [
            'studyPlan' => $studyPlan,
            'lockedScope' => $this->lockedScopePayload(),
        ]);
    }

    public function review(ReviewStudyPlanRequest $request, StudyPlan $studyPlan): RedirectResponse
    {
        $this->authorize('review', $studyPlan);
        $data = $request->validated();

        $this->studyPlanService->review(
            $studyPlan,
            $data['status'],
            $data['notes'] ?? null,
            $request->user(),
        );

        flashMessage(
            $data['status'] === StudyPlanStatus::APPROVED->value
                ? 'KRS mahasiswa berhasil disetujui.'
                : 'KRS mahasiswa ditolak beserta catatan revisi.',
        );

        return redirect()->route('operator.study-plans.show', $studyPlan->id);
    }

    public function card(StudyPlan $studyPlan): HttpResponse
    {
        $this->authorize('downloadCard', $studyPlan);

        return $this->pdfExportService->downloadStudyPlanCard($studyPlan);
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
