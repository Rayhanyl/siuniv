<?php

namespace App\Services;

use App\Enums\StudyPlanStatus;
use App\Models\AcademicYear;
use App\Models\Attendance;
use App\Models\Schedule;
use App\Models\Student;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AttendanceService
{
    /**
     * @return Collection<int, mixed>
     */
    public function getTeacherSchedules(int $teacherId, ?AcademicYear $activeYear): Collection
    {
        return Schedule::query()
            ->with(['course:id,code,name,credit', 'classroom:id,name', 'department:id,name,code', 'academicYear:id,name,semester'])
            ->withCount([
                'studyPlans as approved_participants_count' => fn ($q) => $q->where('status', StudyPlanStatus::APPROVED->value),
                'attendances as attendance_records_count',
            ])
            ->where('teacher_id', $teacherId)
            ->when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id))
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->get()
            ->map(function (Schedule $schedule) {
                $recordedSections = Attendance::query()
                    ->where('schedule_id', $schedule->id)
                    ->distinct()
                    ->count('section');

                return [
                    'id' => $schedule->id,
                    'course_code' => $schedule->course?->code,
                    'course_name' => $schedule->course?->name,
                    'credit' => (int) ($schedule->course?->credit ?? 0),
                    'classroom_name' => $schedule->classroom?->name,
                    'department_name' => $schedule->department?->name,
                    'day_of_week' => $schedule->day_of_week?->value ?? (string) $schedule->day_of_week,
                    'start_time' => substr((string) $schedule->start_time, 0, 5),
                    'end_time' => substr((string) $schedule->end_time, 0, 5),
                    'room' => $schedule->room,
                    'participants_count' => (int) ($schedule->approved_participants_count ?? 0),
                    'recorded_sections' => $recordedSections,
                ];
            })
            ->values();
    }

    /**
     * @return Collection<int, Student>
     */
    public function getApprovedStudents(Schedule $schedule): Collection
    {
        return Student::query()
            ->with(['user:id,name,email,avatar', 'classroom:id,name'])
            ->whereHas('studyPlans', function ($q) use ($schedule) {
                $q->where('status', StudyPlanStatus::APPROVED->value)
                    ->whereHas('schedules', fn ($sq) => $sq->where('schedules.id', $schedule->id));
            })
            ->orderBy('student_number')
            ->get();
    }

    /**
     * @return array<string, mixed>
     */
    public function getScheduleAttendanceSheet(Schedule $schedule, int $section): array
    {
        $students = $this->getApprovedStudents($schedule);

        $existingForSection = Attendance::query()
            ->where('schedule_id', $schedule->id)
            ->where('section', $section)
            ->pluck('status', 'student_id');

        $allCounts = Attendance::query()
            ->where('schedule_id', $schedule->id)
            ->get(['student_id', 'section', 'status']);

        $filledSections = $allCounts->pluck('section')->unique()->sort()->values()->all();
        $totalRecordedSections = count($filledSections);

        $rows = $students->map(function (Student $student) use ($existingForSection, $allCounts, $totalRecordedSections) {
            $studentHistory = $allCounts->where('student_id', $student->id);
            $presentCount = $studentHistory->where('status', true)->count();

            return [
                'student_id' => $student->id,
                'student_number' => $student->student_number,
                'name' => $student->user?->name ?? $student->student_number,
                'classroom_name' => $student->classroom?->name ?? '-',
                'status' => $existingForSection->has($student->id)
                    ? (bool) $existingForSection->get($student->id)
                    : true,
                'recorded_for_section' => $existingForSection->has($student->id),
                'present_count' => $presentCount,
                'total_sections' => $totalRecordedSections,
                'attendance_percentage' => $totalRecordedSections > 0
                    ? round(($presentCount / $totalRecordedSections) * 100, 1)
                    : 0.0,
            ];
        })->values();

        return [
            'rows' => $rows,
            'filled_sections' => $filledSections,
        ];
    }

    /**
     * @param  array<int, array{student_id: int, status: bool}>  $items
     */
    public function saveSectionAttendance(Schedule $schedule, int $section, array $items): void
    {
        $approvedStudentIds = $this->getApprovedStudents($schedule)->pluck('id')->all();
        $approvedSet = array_flip($approvedStudentIds);

        foreach ($items as $item) {
            if (! isset($approvedSet[(int) $item['student_id']])) {
                throw ValidationException::withMessages([
                    'attendances' => 'Terdapat mahasiswa yang belum memiliki KRS disetujui pada jadwal ini.',
                ]);
            }
        }

        DB::transaction(function () use ($schedule, $section, $items) {
            foreach ($items as $item) {
                Attendance::query()->updateOrCreate(
                    [
                        'schedule_id' => $schedule->id,
                        'student_id' => (int) $item['student_id'],
                        'section' => $section,
                    ],
                    [
                        'academic_year_id' => $schedule->academic_year_id,
                        'course_id' => $schedule->course_id,
                        'classroom_id' => $schedule->classroom_id,
                        'status' => (bool) $item['status'],
                    ],
                );
            }
        });
    }

    /**
     * @return Collection<int, mixed>
     */
    public function getStudentAttendanceRecap(Student $student, ?AcademicYear $activeYear): Collection
    {
        if (! $activeYear) {
            return collect();
        }

        $schedules = Schedule::query()
            ->with(['course:id,code,name,credit', 'classroom:id,name', 'teacher.user:id,name'])
            ->where('academic_year_id', $activeYear->id)
            ->whereHas('studyPlans', function ($q) use ($student, $activeYear) {
                $q->where('student_id', $student->id)
                    ->where('academic_year_id', $activeYear->id)
                    ->where('status', StudyPlanStatus::APPROVED->value);
            })
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->get();

        $attendances = Attendance::query()
            ->where('student_id', $student->id)
            ->whereIn('schedule_id', $schedules->pluck('id'))
            ->orderBy('section')
            ->get()
            ->groupBy('schedule_id');

        return $schedules->map(function (Schedule $schedule) use ($attendances) {
            $records = $attendances->get($schedule->id, collect());
            $total = $records->count();
            $present = $records->where('status', true)->count();

            return [
                'schedule_id' => $schedule->id,
                'course_code' => $schedule->course?->code,
                'course_name' => $schedule->course?->name,
                'credit' => (int) ($schedule->course?->credit ?? 0),
                'classroom_name' => $schedule->classroom?->name ?? '-',
                'teacher_name' => $schedule->teacher?->user?->name ?? '-',
                'present_count' => $present,
                'absent_count' => $total - $present,
                'total_sessions' => $total,
                'percentage' => $total > 0 ? round(($present / $total) * 100, 1) : 0.0,
                'sessions' => $records->map(fn (Attendance $att) => [
                    'section' => $att->section,
                    'status' => (bool) $att->status,
                ])->values()->all(),
            ];
        })->values();
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    public function getScheduleExportRows(Schedule $schedule): Collection
    {
        return $this->getScheduleAttendanceSheet($schedule, 1)['rows'];
    }
}
