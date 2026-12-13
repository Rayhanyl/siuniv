<?php

namespace App\Http\Controllers\Admin;

use App\Enums\StudyPlanStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\ReviewStudyPlanRequest;
use App\Models\AcademicYear;
use App\Models\Department;
use App\Models\StudyPlan;
use App\Services\PdfExportService;
use App\Services\StudyPlanService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class StudyPlanController extends Controller
{
    public function __construct(
        protected StudyPlanService $studyPlanService,
        protected PdfExportService $pdfExportService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', StudyPlan::class);

        return Inertia::render('Admin/StudyPlans/Index', [
            'studyPlans' => $this->studyPlanService->paginateForIndex($request),
            'filters' => $request->only(['search', 'department_id', 'academic_year_id', 'status', 'sort', 'direction', 'per_page']),
            'departments' => Department::query()->orderBy('name')->get(['id', 'name', 'code']),
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'semester', 'is_active']),
            'statusOptions' => StudyPlanStatus::options(),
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

        return Inertia::render('Admin/StudyPlans/Show', [
            'studyPlan' => $studyPlan,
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

        return redirect()->route('admin.study-plans.show', $studyPlan->id);
    }

    public function card(StudyPlan $studyPlan): HttpResponse
    {
        $this->authorize('downloadCard', $studyPlan);

        return $this->pdfExportService->downloadStudyPlanCard($studyPlan);
    }
}
