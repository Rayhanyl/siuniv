<?php

namespace App\Http\Controllers\Teacher;

use App\Exports\AttendanceExport;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\SaveAttendanceRequest;
use App\Models\Attendance;
use App\Models\Schedule;
use App\Services\AttendanceService;
use App\Services\PdfExportService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class AttendanceController extends Controller
{
    public function __construct(
        protected AttendanceService $attendanceService,
        protected PdfExportService $pdfExportService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Attendance::class);
        $teacher = $request->user()->teacher()->firstOrFail();
        $activeYear = activeAcademicYear();

        return Inertia::render('Teacher/Attendances/Index', [
            'activeYear' => $activeYear?->only(['id', 'name', 'semester']),
            'schedules' => $this->attendanceService->getTeacherSchedules($teacher->id, $activeYear),
        ]);
    }

    public function manage(Request $request, Schedule $schedule): Response
    {
        $this->authorize('manageSchedule', [Attendance::class, $schedule]);
        $section = max(1, min(32, $request->integer('section', 1)));

        $schedule->load([
            'course:id,code,name,credit',
            'classroom:id,name',
            'department:id,name,code',
            'academicYear:id,name,semester',
        ]);

        $sheet = $this->attendanceService->getScheduleAttendanceSheet($schedule, $section);

        return Inertia::render('Teacher/Attendances/Manage', [
            'schedule' => [
                ...$schedule->toArray(),
                'start_time' => substr((string) $schedule->start_time, 0, 5),
                'end_time' => substr((string) $schedule->end_time, 0, 5),
            ],
            'section' => $section,
            'rows' => $sheet['rows'],
            'filledSections' => $sheet['filled_sections'],
        ]);
    }

    public function store(SaveAttendanceRequest $request, Schedule $schedule): RedirectResponse
    {
        $this->authorize('manageSchedule', [Attendance::class, $schedule]);
        $data = $request->validated();
        $section = (int) $data['section'];

        $this->attendanceService->saveSectionAttendance($schedule, $section, $data['attendances']);

        flashMessage("Presensi pertemuan ke-{$section} berhasil disimpan.");

        return redirect()->route('teacher.attendances.manage', [
            'schedule' => $schedule->id,
            'section' => $section,
        ]);
    }

    public function export(Request $request, Schedule $schedule): HttpResponse|BinaryFileResponse
    {
        $this->authorize('exportSchedule', [Attendance::class, $schedule]);
        $rows = $this->attendanceService->getScheduleExportRows($schedule);
        $format = strtolower((string) $request->input('format', 'csv'));

        if ($format === 'pdf') {
            return $this->pdfExportService->downloadAttendanceRecap($schedule, $rows);
        }

        $ext = $format === 'xlsx' ? 'xlsx' : 'csv';
        $code = preg_replace('/[^A-Za-z0-9\-_]/', '-', $schedule->course?->code ?? (string) $schedule->id);

        return Excel::download(new AttendanceExport($rows), "rekap-presensi-{$code}.{$ext}");
    }
}
