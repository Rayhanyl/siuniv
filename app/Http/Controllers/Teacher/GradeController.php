<?php

namespace App\Http\Controllers\Teacher;

use App\Exports\GradeRecapExport;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\SaveGradesRequest;
use App\Models\Grade;
use App\Models\Schedule;
use App\Services\PdfExportService;
use App\Services\StudyResultService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class GradeController extends Controller
{
    public function __construct(
        protected StudyResultService $studyResultService,
        protected PdfExportService $pdfExportService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Grade::class);
        $teacher = $request->user()->teacher()->firstOrFail();
        $activeYear = activeAcademicYear();

        return Inertia::render('Teacher/Grades/Index', [
            'activeYear' => $activeYear?->only(['id', 'name', 'semester', 'is_grade_open']),
            'schedules' => $this->studyResultService->getTeacherSchedules($teacher->id, $activeYear),
        ]);
    }

    public function manage(Request $request, Schedule $schedule): Response
    {
        $this->authorize('manageSchedule', [Grade::class, $schedule]);

        $schedule->load([
            'course:id,code,name,credit',
            'classroom:id,name',
            'department:id,name,code',
            'academicYear:id,name,semester,is_grade_open',
        ]);

        $category = $request->filled('category') ? $request->string('category')->trim()->value() : null;
        $section = max(1, min(20, $request->integer('section', 1)));
        $sheet = $this->studyResultService->getScheduleGradingSheet($schedule, $category, $section);

        return Inertia::render('Teacher/Grades/Manage', [
            'schedule' => [
                ...$schedule->toArray(),
                'start_time' => substr((string) $schedule->start_time, 0, 5),
                'end_time' => substr((string) $schedule->end_time, 0, 5),
            ],
            'sheet' => $sheet,
        ]);
    }

    public function store(SaveGradesRequest $request, Schedule $schedule): RedirectResponse
    {
        $this->authorize('manageSchedule', [Grade::class, $schedule]);
        $data = $request->validated();

        $this->studyResultService->saveGrades(
            $schedule,
            $data['category'],
            $data['section'] ?? 1,
            $data['grades'],
        );

        flashMessage("Nilai komponen {$data['category']} berhasil disimpan.");

        return redirect()->route('teacher.grades.manage', [
            'schedule' => $schedule->id,
            'category' => $data['category'],
            'section' => $data['section'] ?? 1,
        ]);
    }

    public function finalize(Schedule $schedule): RedirectResponse
    {
        $this->authorize('manageSchedule', [Grade::class, $schedule]);
        $count = $this->studyResultService->finalizeSchedule($schedule);

        flashMessage("Finalisasi nilai berhasil dikunci untuk {$count} mahasiswa dan disinkronkan ke KHS.");

        return redirect()->route('teacher.grades.manage', $schedule->id);
    }

    public function export(Request $request, Schedule $schedule): HttpResponse|BinaryFileResponse
    {
        $this->authorize('manageSchedule', [Grade::class, $schedule]);
        $sheet = $this->studyResultService->getScheduleGradingSheet($schedule);
        $rows = $sheet['rows'];
        $format = strtolower((string) $request->input('format', 'csv'));

        if ($format === 'pdf') {
            return $this->pdfExportService->downloadGradeRecap($schedule, $rows);
        }

        $ext = $format === 'xlsx' ? 'xlsx' : 'csv';
        $code = preg_replace('/[^A-Za-z0-9\-_]/', '-', $schedule->course?->code ?? (string) $schedule->id);

        return Excel::download(new GradeRecapExport($rows), "rekap-nilai-{$code}.{$ext}");
    }
}
