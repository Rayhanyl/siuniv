<?php

namespace App\Http\Controllers\Academic;

use App\Exports\AttendanceExport;
use App\Exports\GradeRecapExport;
use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Grade;
use App\Models\Schedule;
use App\Services\AttendanceService;
use App\Services\PdfExportService;
use App\Services\StudyResultService;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ScheduleRecapController extends Controller
{
    public function __construct(
        protected AttendanceService $attendanceService,
        protected StudyResultService $studyResultService,
        protected PdfExportService $pdfExportService,
    ) {}

    public function attendance(Request $request, Schedule $schedule): HttpResponse|BinaryFileResponse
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

    public function grades(Request $request, Schedule $schedule): HttpResponse|BinaryFileResponse
    {
        $this->authorize('exportSchedule', [Grade::class, $schedule]);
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
