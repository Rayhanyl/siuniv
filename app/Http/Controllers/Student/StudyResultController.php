<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Fee;
use App\Models\StudyResult;
use App\Policies\StudyResultPolicy;
use App\Services\PdfExportService;
use App\Services\StudyResultService;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class StudyResultController extends Controller
{
    public function __construct(
        protected StudyResultService $studyResultService,
        protected PdfExportService $pdfExportService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', StudyResult::class);
        $student = $request->user()->student()->with(['department:id,name,code'])->firstOrFail();
        $policy = app(StudyResultPolicy::class);

        $results = StudyResult::query()
            ->with(['academicYear:id,name,semester'])
            ->withCount('grades')
            ->where('student_id', $student->id)
            ->orderByDesc('semester')
            ->orderByDesc('id')
            ->get()
            ->map(function (StudyResult $res) use ($policy, $student) {
                $settled = $policy->isTuitionSettled($res);
                $fee = Fee::query()
                    ->where('student_id', $student->id)
                    ->where('academic_year_id', $res->academic_year_id)
                    ->where('semester', $res->semester)
                    ->first();

                return [
                    'id' => $res->id,
                    'semester' => $res->semester,
                    'academic_year' => $res->academicYear?->only(['id', 'name', 'semester']),
                    'grades_count' => $res->grades_count,
                    'gpa' => $settled ? round((float) $res->gpa, 2) : null,
                    'can_view_khs' => $settled,
                    'fee_id' => $fee?->id,
                    'remaining_amount' => (int) ($fee?->remaining_amount ?? 0),
                ];
            })
            ->values();

        $allSettled = $results->isNotEmpty() && $results->every(fn ($r) => $r['can_view_khs']);
        $cumulative = $this->studyResultService->computeCumulativeGpa($student);

        return Inertia::render('Student/StudyResults/Index', [
            'department' => $student->department?->only(['id', 'name', 'code']),
            'results' => $results,
            'cumulative' => $allSettled ? $cumulative : null,
        ]);
    }

    public function show(StudyResult $studyResult): Response
    {
        $this->authorize('view', $studyResult);

        $studyResult->load([
            'student.user:id,name,email',
            'student.department:id,name,code,degree',
            'student.classroom:id,name',
            'academicYear:id,name,semester',
            'grades' => fn ($q) => $q->with('course:id,code,name,credit')->orderBy('id'),
        ]);

        $cumulative = $this->studyResultService->computeCumulativeGpa($studyResult->student);

        return Inertia::render('Student/StudyResults/Show', [
            'studyResult' => $studyResult,
            'cumulative' => $cumulative,
        ]);
    }

    public function pdf(StudyResult $studyResult): HttpResponse
    {
        $this->authorize('view', $studyResult);
        $cumulative = $this->studyResultService->computeCumulativeGpa($studyResult->student);

        return $this->pdfExportService->downloadStudyResultCard($studyResult, $cumulative);
    }
}
