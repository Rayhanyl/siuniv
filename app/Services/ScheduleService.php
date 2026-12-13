<?php

namespace App\Services;

use App\Enums\StudyPlanStatus;
use App\Models\AcademicYear;
use App\Models\Schedule;
use App\Models\Student;
use App\Traits\AppliesTableQuery;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ScheduleService
{
    use AppliesTableQuery;

    public function __construct(
        protected ScheduleConflictService $conflictService,
    ) {}

    public function paginateForIndex(
        Request $request,
        ?int $facultyId = null,
        ?int $departmentId = null,
        ?int $teacherId = null,
    ): LengthAwarePaginator {
        $query = Schedule::query()
            ->with([
                'faculty:id,name,code',
                'department:id,name,code',
                'course:id,code,name,credit,semester',
                'teacher.user:id,name',
                'classroom:id,name',
                'academicYear:id,name,semester,is_active',
            ])
            ->withCount([
                'studyPlans as approved_participants_count' => fn ($q) => $q->where('status', StudyPlanStatus::APPROVED->value),
                'grades as locked_grades_count' => fn ($q) => $q->where('is_locked', true),
            ]);

        if ($facultyId) {
            $query->where('faculty_id', $facultyId);
        }

        if ($departmentId) {
            $query->where('department_id', $departmentId);
        } elseif ($request->filled('department_id')) {
            $query->where('department_id', (int) $request->input('department_id'));
        }

        if ($teacherId) {
            $query->where('teacher_id', $teacherId);
        }

        if ($request->filled('academic_year_id')) {
            $query->where('academic_year_id', (int) $request->input('academic_year_id'));
        }

        if ($request->filled('day_of_week')) {
            $query->where('day_of_week', $request->string('day_of_week')->trim()->value());
        }

        $search = trim((string) $request->input('search', ''));
        if ($search !== '') {
            $query->where(function ($sub) use ($search) {
                $sub->where('room', 'like', "%{$search}%")
                    ->orWhereHas('course', fn ($c) => $c
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('code', 'like', "%{$search}%"))
                    ->orWhereHas('classroom', fn ($cl) => $cl->where('name', 'like', "%{$search}%"))
                    ->orWhereHas('teacher.user', fn ($u) => $u->where('name', 'like', "%{$search}%"));
            });
        }

        $this->applyTableQuery(
            $query,
            $request,
            [],
            [
                'id' => 'id',
                'day_of_week' => 'day_of_week',
                'start_time' => 'start_time',
                'room' => 'room',
                'quota' => 'quota',
            ],
            'id',
            'desc',
        );

        return $query->paginate($this->resolvePerPage($request))->withQueryString();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Schedule
    {
        return DB::transaction(function () use ($data) {
            $this->conflictService->assertNoConflict($data);

            return Schedule::query()->create([
                'faculty_id' => $data['faculty_id'],
                'department_id' => $data['department_id'],
                'academic_year_id' => $data['academic_year_id'],
                'course_id' => $data['course_id'],
                'teacher_id' => $data['teacher_id'],
                'classroom_id' => $data['classroom_id'],
                'room' => $data['room'],
                'day_of_week' => $data['day_of_week'],
                'start_time' => $data['start_time'],
                'end_time' => $data['end_time'],
                'quota' => (int) $data['quota'],
            ]);
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Schedule $schedule, array $data): Schedule
    {
        return DB::transaction(function () use ($schedule, $data) {
            $approvedCount = $this->approvedParticipantsCount($schedule);
            if ((int) $data['quota'] < $approvedCount) {
                throw ValidationException::withMessages([
                    'quota' => "Kuota tidak dapat diturunkan di bawah jumlah peserta KRS disetujui saat ini ({$approvedCount} mahasiswa).",
                ]);
            }

            $this->conflictService->assertNoConflict($data, $schedule->id);

            $schedule->update([
                'faculty_id' => $data['faculty_id'],
                'department_id' => $data['department_id'],
                'academic_year_id' => $data['academic_year_id'],
                'course_id' => $data['course_id'],
                'teacher_id' => $data['teacher_id'],
                'classroom_id' => $data['classroom_id'],
                'room' => $data['room'],
                'day_of_week' => $data['day_of_week'],
                'start_time' => $data['start_time'],
                'end_time' => $data['end_time'],
                'quota' => (int) $data['quota'],
            ]);

            return $schedule;
        });
    }

    public function delete(Schedule $schedule): void
    {
        if (
            $schedule->studyPlans()->exists()
            || $schedule->attendances()->exists()
            || $schedule->grades()->exists()
        ) {
            throw ValidationException::withMessages([
                'schedule' => 'Jadwal tidak dapat dihapus karena telah memiliki data KRS, presensi, atau nilai mahasiswa.',
            ]);
        }

        $schedule->delete();
    }

    public function approvedParticipantsCount(Schedule $schedule): int
    {
        return $schedule->studyPlans()
            ->where('status', StudyPlanStatus::APPROVED->value)
            ->count();
    }

    /**
     * @return Collection<int, mixed>
     */
    public function getApprovedParticipants(Schedule $schedule): Collection
    {
        return $schedule->studyPlans()
            ->with(['student.user:id,name,email,avatar', 'student.classroom:id,name'])
            ->where('status', StudyPlanStatus::APPROVED->value)
            ->get()
            ->map(fn ($plan) => $plan->student)
            ->filter()
            ->sortBy('student_number')
            ->values();
    }

    /**
     * @return array<string, mixed>
     */
    public function getStudentSemesterSchedules(Student $student, ?AcademicYear $activeYear): array
    {
        if (! $activeYear) {
            return [
                'schedules' => collect(),
                'enrolled_schedule_ids' => [],
            ];
        }

        $schedules = Schedule::query()
            ->with([
                'course:id,code,name,credit,semester',
                'teacher.user:id,name',
                'classroom:id,name',
            ])
            ->where('academic_year_id', $activeYear->id)
            ->where('department_id', $student->department_id)
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->get();

        $approvedStudyPlan = $student->studyPlans()
            ->with('schedules:id')
            ->where('academic_year_id', $activeYear->id)
            ->where('status', StudyPlanStatus::APPROVED->value)
            ->first();

        return [
            'schedules' => $schedules,
            'enrolled_schedule_ids' => $approvedStudyPlan
                ? $approvedStudyPlan->schedules->pluck('id')->all()
                : [],
        ];
    }
}
