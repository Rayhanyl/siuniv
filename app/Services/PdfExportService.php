<?php

namespace App\Services;

use App\Models\Fee;
use App\Models\Schedule;
use App\Models\StudyPlan;
use App\Models\StudyResult;
use App\Models\UniversityProfile;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

class PdfExportService
{
    public function downloadFeeReceipt(Fee $fee): Response
    {
        $fee->load([
            'student.user:id,name,email',
            'student.department:id,name,code,degree',
            'student.faculty:id,name,code',
            'feeGroup:id,group,amount',
            'academicYear:id,name,semester',
            'installments' => fn ($q) => $q->with('verifier:id,name')->orderBy('installment_number'),
        ]);

        $profile = UniversityProfile::query()->first();

        $pdf = Pdf::loadView('pdf.receipt', [
            'fee' => $fee,
            'profile' => $profile,
            'printedAt' => now(),
        ])
            ->setPaper('a4', 'portrait')
            ->setOption('isRemoteEnabled', false);

        $safeCode = preg_replace('/[^A-Za-z0-9\-_]/', '-', $fee->fee_code);

        return $pdf->download("Kwitansi-UKT-{$safeCode}.pdf");
    }

    public function downloadStudyPlanCard(StudyPlan $studyPlan): Response
    {
        $studyPlan->load([
            'student.user:id,name,email',
            'student.department:id,name,code,degree',
            'student.faculty:id,name,code',
            'student.classroom:id,name',
            'academicYear:id,name,semester',
            'reviewer:id,name',
            'schedules' => fn ($q) => $q
                ->with(['course:id,code,name,credit,semester', 'classroom:id,name', 'teacher.user:id,name'])
                ->orderBy('day_of_week')
                ->orderBy('start_time'),
        ]);

        $profile = UniversityProfile::query()->first();

        $pdf = Pdf::loadView('pdf.krs', [
            'studyPlan' => $studyPlan,
            'profile' => $profile,
            'printedAt' => now(),
        ])
            ->setPaper('a4', 'portrait')
            ->setOption('isRemoteEnabled', false);

        $nim = preg_replace('/[^A-Za-z0-9\-_]/', '-', $studyPlan->student?->student_number ?? (string) $studyPlan->id);

        return $pdf->download("Kartu-KRS-{$nim}-S{$studyPlan->semester}.pdf");
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $rows
     */
    public function downloadAttendanceRecap(Schedule $schedule, Collection $rows): Response
    {
        $schedule->loadMissing([
            'course:id,code,name,credit',
            'classroom:id,name',
            'department:id,name,code',
            'academicYear:id,name,semester',
            'teacher.user:id,name',
        ]);

        $profile = UniversityProfile::query()->first();

        $pdf = Pdf::loadView('pdf.attendance', [
            'schedule' => $schedule,
            'rows' => $rows,
            'profile' => $profile,
            'printedAt' => now(),
        ])
            ->setPaper('a4', 'portrait')
            ->setOption('isRemoteEnabled', false);

        $code = preg_replace('/[^A-Za-z0-9\-_]/', '-', $schedule->course?->code ?? (string) $schedule->id);

        return $pdf->download("Rekap-Presensi-{$code}.pdf");
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $rows
     */
    public function downloadGradeRecap(Schedule $schedule, Collection $rows): Response
    {
        $schedule->loadMissing([
            'course:id,code,name,credit',
            'classroom:id,name',
            'department:id,name,code',
            'academicYear:id,name,semester',
            'teacher.user:id,name',
        ]);

        $profile = UniversityProfile::query()->first();

        $pdf = Pdf::loadView('pdf.grades', [
            'schedule' => $schedule,
            'rows' => $rows,
            'profile' => $profile,
            'printedAt' => now(),
        ])
            ->setPaper('a4', 'portrait')
            ->setOption('isRemoteEnabled', false);

        $code = preg_replace('/[^A-Za-z0-9\-_]/', '-', $schedule->course?->code ?? (string) $schedule->id);

        return $pdf->download("Rekap-Nilai-{$code}.pdf");
    }

    /**
     * @param  array{ipk: float, total_credits: int}  $cumulative
     */
    public function downloadStudyResultCard(StudyResult $studyResult, array $cumulative): Response
    {
        $studyResult->loadMissing([
            'student.user:id,name,email',
            'student.department:id,name,code,degree',
            'student.faculty:id,name,code',
            'student.classroom:id,name',
            'academicYear:id,name,semester',
            'grades' => fn ($q) => $q->with('course:id,code,name,credit')->orderBy('id'),
        ]);

        $profile = UniversityProfile::query()->first();

        $pdf = Pdf::loadView('pdf.khs', [
            'studyResult' => $studyResult,
            'cumulative' => $cumulative,
            'profile' => $profile,
            'printedAt' => now(),
        ])
            ->setPaper('a4', 'portrait')
            ->setOption('isRemoteEnabled', false);

        $nim = preg_replace('/[^A-Za-z0-9\-_]/', '-', $studyResult->student?->student_number ?? (string) $studyResult->id);

        return $pdf->download("KHS-{$nim}-S{$studyResult->semester}.pdf");
    }
}
