<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\SubmitStudyPlanRequest;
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
        $student = $request->user()->student()->with([
            'department:id,name,code',
            'classroom:id,name',
        ])->firstOrFail();

        $activeYear = activeAcademicYear();
        $eligibility = $this->studyPlanService->resolveEligibility($student, $activeYear);
        $maxCredits = $this->studyPlanService->resolveMaxCredits($student);

        $currentPlan = $activeYear
            ? StudyPlan::query()
                ->with([
                    'reviewer:id,name',
                    'schedules' => fn ($q) => $q->with([
                        'course:id,code,name,credit,semester',
                        'classroom:id,name',
                        'teacher.user:id,name',
                    ]),
                ])
                ->where('student_id', $student->id)
                ->where('academic_year_id', $activeYear->id)
                ->where('semester', $student->semester)
                ->first()
            : null;

        $history = StudyPlan::query()
            ->with(['academicYear:id,name,semester', 'schedules.course:id,credit'])
            ->where('student_id', $student->id)
            ->orderByDesc('semester')
            ->orderByDesc('id')
            ->get();

        return Inertia::render('Student/StudyPlans/Index', [
            'student' => $student,
            'activeYear' => $activeYear?->only(['id', 'name', 'semester', 'is_krs_open']),
            'eligibility' => $eligibility,
            'maxCredits' => $maxCredits,
            'currentPlan' => $currentPlan,
            'availableSchedules' => $this->studyPlanService->getAvailableSchedulesForStudent($student, $activeYear),
            'history' => $history,
        ]);
    }

    public function store(SubmitStudyPlanRequest $request): RedirectResponse
    {
        $this->authorize('submit', StudyPlan::class);
        $student = $request->user()->student()->firstOrFail();

        $this->studyPlanService->submit($student, $request->validated('schedule_ids'));

        flashMessage('Pengajuan KRS berhasil dikirim dan menunggu persetujuan Operator Program Studi.');

        return redirect()->route('student.study-plans.index');
    }

    public function card(StudyPlan $studyPlan): HttpResponse
    {
        $this->authorize('downloadCard', $studyPlan);

        return $this->pdfExportService->downloadStudyPlanCard($studyPlan);
    }
}
