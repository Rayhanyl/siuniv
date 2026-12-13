<?php

namespace App\Services;

use App\Enums\FeeInvoiceStatus;
use App\Enums\FeeStatus;
use App\Enums\StudentStatus;
use App\Enums\StudyPlanStatus;
use App\Models\AcademicYear;
use App\Models\Fee;
use App\Models\Schedule;
use App\Models\Student;
use App\Models\StudyPlan;
use App\Models\StudyResult;
use App\Models\User;
use App\Traits\AppliesTableQuery;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class StudyPlanService
{
    use AppliesTableQuery;

    public function paginateForIndex(
        Request $request,
        ?int $facultyId = null,
        ?int $departmentId = null,
    ): LengthAwarePaginator {
        $query = StudyPlan::query()
            ->with([
                'student.user:id,name,email,avatar',
                'student.department:id,faculty_id,name,code',
                'student.classroom:id,name',
                'academicYear:id,name,semester,is_active',
                'reviewer:id,name',
                'schedules.course:id,code,name,credit',
            ]);

        if ($facultyId) {
            $query->whereHas('student', fn ($q) => $q->where('faculty_id', $facultyId));
        }

        if ($departmentId) {
            $query->whereHas('student', fn ($q) => $q->where('department_id', $departmentId));
        } elseif ($request->filled('department_id')) {
            $deptFilter = (int) $request->input('department_id');
            $query->whereHas('student', fn ($q) => $q->where('department_id', $deptFilter));
        }

        if ($request->filled('academic_year_id')) {
            $query->where('academic_year_id', (int) $request->input('academic_year_id'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->string('status')->trim()->value());
        }

        $search = trim((string) $request->input('search', ''));
        if ($search !== '') {
            $query->whereHas('student', fn ($s) => $s
                ->where('student_number', 'like', "%{$search}%")
                ->orWhereHas('user', fn ($u) => $u
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")));
        }

        $this->applyTableQuery(
            $query,
            $request,
            [],
            [
                'id' => 'id',
                'semester' => 'semester',
                'status' => 'status',
                'created_at' => 'created_at',
                'reviewed_at' => 'reviewed_at',
            ],
            'id',
            'desc',
        );

        return $query->paginate($this->resolvePerPage($request))->withQueryString();
    }

    public function resolveMaxCredits(Student $student): int
    {
        if ((int) $student->semester <= 1) {
            return 24;
        }

        $latestResult = StudyResult::query()
            ->where('student_id', $student->id)
            ->orderByDesc('semester')
            ->orderByDesc('id')
            ->first();

        if (! $latestResult) {
            return 24;
        }

        $gpa = (float) $latestResult->gpa;

        return match (true) {
            $gpa >= 3.00 => 24,
            $gpa >= 2.50 => 21,
            default => 18,
        };
    }

    /**
     * @return array<string, mixed>
     */
    public function resolveEligibility(Student $student, ?AcademicYear $activeYear): array
    {
        $reasons = [];

        $isStudentActive = $student->status === StudentStatus::ACTIVE;
        if (! $isStudentActive) {
            $reasons[] = 'Status akademik mahasiswa bukan Aktif.';
        }

        $hasActiveYear = $activeYear !== null;
        if (! $hasActiveYear) {
            $reasons[] = 'Belum ada tahun akademik aktif.';
        }

        $isKrsOpen = (bool) ($activeYear?->is_krs_open ?? false);
        if ($hasActiveYear && ! $isKrsOpen) {
            $reasons[] = 'Masa pengisian KRS pada tahun akademik aktif sedang ditutup.';
        }

        $fee = $hasActiveYear
            ? Fee::query()
                ->where('student_id', $student->id)
                ->where('academic_year_id', $activeYear->id)
                ->where('semester', $student->semester)
                ->first()
            : null;

        $hasPaidDp = false;
        if ($fee) {
            $hasSuccessInstallment = $fee->installments()
                ->where('status', FeeStatus::SUCCESS->value)
                ->exists();

            $isPaidInvoice = $fee->status === FeeInvoiceStatus::PAID
                || ($fee->status === FeeInvoiceStatus::PARTIAL && (int) $fee->paid_amount > 0);

            $hasPaidDp = $hasSuccessInstallment || $isPaidInvoice;
        }

        if ($hasActiveYear && ! $hasPaidDp) {
            $reasons[] = $fee
                ? 'Minimal pembayaran DP / cicilan ke-1 UKT harus berstatus Sukses terlebih dahulu.'
                : 'Tagihan UKT semester berjalan belum diterbitkan atau belum dibayar.';
        }

        return [
            'can_take_krs' => $isStudentActive && $hasActiveYear && $isKrsOpen && $hasPaidDp,
            'is_student_active' => $isStudentActive,
            'has_active_year' => $hasActiveYear,
            'is_krs_open' => $isKrsOpen,
            'has_paid_dp' => $hasPaidDp,
            'fee_id' => $fee?->id,
            'fee_status' => $fee?->status?->value ?? null,
            'reasons' => $reasons,
        ];
    }

    /**
     * @return Collection<int, mixed>
     */
    public function getAvailableSchedulesForStudent(Student $student, ?AcademicYear $activeYear): Collection
    {
        if (! $activeYear) {
            return collect();
        }

        return Schedule::query()
            ->with([
                'course:id,code,name,credit,semester',
                'teacher.user:id,name',
                'classroom:id,name',
            ])
            ->withCount([
                'studyPlans as approved_participants_count' => fn ($q) => $q->where('status', StudyPlanStatus::APPROVED->value),
            ])
            ->where('academic_year_id', $activeYear->id)
            ->where('department_id', $student->department_id)
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->get()
            ->map(function (Schedule $schedule) use ($student) {
                $approvedCount = (int) ($schedule->approved_participants_count ?? 0);
                $remainingQuota = max(0, (int) $schedule->quota - $approvedCount);

                return [
                    'id' => $schedule->id,
                    'course_id' => $schedule->course_id,
                    'course_code' => $schedule->course?->code,
                    'course_name' => $schedule->course?->name,
                    'credit' => (int) ($schedule->course?->credit ?? 0),
                    'course_semester' => (int) ($schedule->course?->semester ?? 0),
                    'is_recommended' => (int) ($schedule->course?->semester ?? 0) === (int) $student->semester,
                    'teacher_name' => $schedule->teacher?->user?->name ?? '-',
                    'classroom_name' => $schedule->classroom?->name ?? '-',
                    'room' => $schedule->room ?? '-',
                    'day_of_week' => $schedule->day_of_week?->value ?? (string) $schedule->day_of_week,
                    'start_time' => substr((string) $schedule->start_time, 0, 5),
                    'end_time' => substr((string) $schedule->end_time, 0, 5),
                    'quota' => (int) $schedule->quota,
                    'approved_count' => $approvedCount,
                    'remaining_quota' => $remainingQuota,
                ];
            })
            ->values();
    }

    /**
     * @param  array<int, int|string>  $rawScheduleIds
     */
    public function submit(Student $student, array $rawScheduleIds): StudyPlan
    {
        $scheduleIds = array_values(array_unique(array_map('intval', $rawScheduleIds)));

        return DB::transaction(function () use ($student, $scheduleIds) {
            $activeYear = activeAcademicYear();
            $eligibility = $this->resolveEligibility($student, $activeYear);

            if (! $eligibility['can_take_krs']) {
                throw ValidationException::withMessages([
                    'krs' => $eligibility['reasons'][0] ?? 'Anda belum memenuhi syarat pengajuan KRS.',
                ]);
            }

            $existingPlan = StudyPlan::query()
                ->where('student_id', $student->id)
                ->where('academic_year_id', $activeYear->id)
                ->where('semester', $student->semester)
                ->lockForUpdate()
                ->first();

            if ($existingPlan && $existingPlan->status === StudyPlanStatus::APPROVED) {
                throw ValidationException::withMessages([
                    'krs' => 'KRS Anda telah disetujui dan terkunci sehingga tidak dapat diubah lagi.',
                ]);
            }

            $schedules = Schedule::query()
                ->with(['course:id,code,name,credit', 'classroom:id,name'])
                ->whereIn('id', $scheduleIds)
                ->where('academic_year_id', $activeYear->id)
                ->where('department_id', $student->department_id)
                ->lockForUpdate()
                ->get();

            if ($schedules->count() !== count($scheduleIds)) {
                throw ValidationException::withMessages([
                    'schedule_ids' => 'Terdapat jadwal di luar program studi atau tahun akademik aktif Anda.',
                ]);
            }

            // 1. Cek duplikasi mata kuliah
            $uniqueCourseIds = $schedules->pluck('course_id')->unique();
            if ($uniqueCourseIds->count() !== $schedules->count()) {
                throw ValidationException::withMessages([
                    'schedule_ids' => 'Tidak diperbolehkan mengambil dua kelas/jadwal untuk mata kuliah yang sama.',
                ]);
            }

            // 2. Cek batas maksimal SKS
            $maxCredits = $this->resolveMaxCredits($student);
            $totalCredits = (int) $schedules->sum(fn (Schedule $s) => (int) ($s->course?->credit ?? 0));
            if ($totalCredits > $maxCredits) {
                throw ValidationException::withMessages([
                    'schedule_ids' => "Total SKS terpilih ({$totalCredits} SKS) melebihi batas maksimal ({$maxCredits} SKS).",
                ]);
            }

            // 3. Cek bentrok jam pada hari yang sama
            $scheduleList = $schedules->values();
            $count = $scheduleList->count();
            for ($i = 0; $i < $count; $i++) {
                for ($j = $i + 1; $j < $count; $j++) {
                    $a = $scheduleList[$i];
                    $b = $scheduleList[$j];

                    $dayA = $a->day_of_week?->value ?? (string) $a->day_of_week;
                    $dayB = $b->day_of_week?->value ?? (string) $b->day_of_week;

                    if ($dayA !== $dayB) {
                        continue;
                    }

                    $startA = $this->toMinutes((string) $a->start_time);
                    $endA = $this->toMinutes((string) $a->end_time);
                    $startB = $this->toMinutes((string) $b->start_time);
                    $endB = $this->toMinutes((string) $b->end_time);

                    if ($startA < $endB && $endA > $startB) {
                        $nameA = $a->course?->name ?? 'Jadwal A';
                        $nameB = $b->course?->name ?? 'Jadwal B';
                        throw ValidationException::withMessages([
                            'schedule_ids' => "Terjadi bentrok jadwal pada hari {$dayA}: {$nameA} beririsan dengan {$nameB}.",
                        ]);
                    }
                }
            }

            // 4. Cek kuota tiap jadwal
            foreach ($schedules as $schedule) {
                $approvedCount = $schedule->studyPlans()
                    ->where('status', StudyPlanStatus::APPROVED->value)
                    ->count();

                if ($approvedCount >= (int) $schedule->quota) {
                    $courseName = $schedule->course?->name ?? 'Mata Kuliah';
                    $className = $schedule->classroom?->name ?? '-';
                    throw ValidationException::withMessages([
                        'schedule_ids' => "Kuota kelas {$courseName} ({$className}) sudah penuh ({$approvedCount}/{$schedule->quota}).",
                    ]);
                }
            }

            if ($existingPlan) {
                $existingPlan->update([
                    'status' => StudyPlanStatus::PENDING->value,
                    'notes' => null,
                    'reviewed_by' => null,
                    'reviewed_at' => null,
                ]);
                $plan = $existingPlan;
            } else {
                $plan = StudyPlan::query()->create([
                    'student_id' => $student->id,
                    'academic_year_id' => $activeYear->id,
                    'semester' => (int) $student->semester,
                    'status' => StudyPlanStatus::PENDING->value,
                ]);
            }

            $plan->schedules()->sync($scheduleIds);

            return $plan->fresh(['schedules.course']);
        });
    }

    public function review(StudyPlan $studyPlan, string $status, ?string $notes, User $reviewer): StudyPlan
    {
        return DB::transaction(function () use ($studyPlan, $status, $notes, $reviewer) {
            $lockedPlan = StudyPlan::query()
                ->with('schedules:id')
                ->whereKey($studyPlan->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedPlan->status !== StudyPlanStatus::PENDING) {
                throw ValidationException::withMessages([
                    'status' => 'Hanya pengajuan KRS berstatus Pending yang dapat diproses.',
                ]);
            }

            $scheduleIds = $lockedPlan->schedules->pluck('id')->all();

            if ($status === StudyPlanStatus::APPROVED->value && $scheduleIds !== []) {
                $lockedSchedules = Schedule::query()
                    ->with(['course:id,name', 'classroom:id,name'])
                    ->whereIn('id', $scheduleIds)
                    ->lockForUpdate()
                    ->get();

                foreach ($lockedSchedules as $schedule) {
                    $approvedCount = $schedule->studyPlans()
                        ->where('study_plans.id', '!=', $lockedPlan->id)
                        ->where('status', StudyPlanStatus::APPROVED->value)
                        ->count();

                    if ($approvedCount >= (int) $schedule->quota) {
                        $courseName = $schedule->course?->name ?? 'Mata Kuliah';
                        $className = $schedule->classroom?->name ?? '-';
                        throw ValidationException::withMessages([
                            'status' => "Gagal menyetujui: kuota kelas {$courseName} ({$className}) telah penuh ({$approvedCount}/{$schedule->quota}).",
                        ]);
                    }
                }
            }

            $lockedPlan->update([
                'status' => $status,
                'notes' => $status === StudyPlanStatus::APPROVED->value ? null : $notes,
                'reviewed_by' => $reviewer->id,
                'reviewed_at' => now(),
            ]);

            Log::info('Review pengajuan KRS selesai.', [
                'study_plan_id' => $lockedPlan->id,
                'status' => $status,
                'reviewed_by' => $reviewer->id,
            ]);

            return $lockedPlan->fresh();
        });
    }

    protected function toMinutes(string $time): int
    {
        $parts = explode(':', trim($time));

        return ((int) ($parts[0] ?? 0) * 60) + (int) ($parts[1] ?? 0);
    }
}
