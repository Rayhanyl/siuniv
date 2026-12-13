<?php

namespace App\Services;

use App\Models\Schedule;
use Illuminate\Validation\ValidationException;

class ScheduleConflictService
{
    /**
     * Cek potensi bentrok 3 arah (kelas, dosen, ruangan) pada tahun akademik dan hari yang sama.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, string>
     */
    public function findConflicts(array $data, ?int $ignoreScheduleId = null): array
    {
        $academicYearId = (int) $data['academic_year_id'];
        $dayOfWeek = (string) $data['day_of_week'];
        $newStart = $this->toMinutes((string) $data['start_time']);
        $newEnd = $this->toMinutes((string) $data['end_time']);
        $classroomId = (int) $data['classroom_id'];
        $teacherId = (int) $data['teacher_id'];
        $roomNormalized = strtolower(trim((string) ($data['room'] ?? '')));

        $candidates = Schedule::query()
            ->with(['course:id,name', 'classroom:id,name', 'teacher.user:id,name'])
            ->where('academic_year_id', $academicYearId)
            ->where('day_of_week', $dayOfWeek)
            ->when($ignoreScheduleId, fn ($q) => $q->where('id', '!=', $ignoreScheduleId))
            ->get();

        $errors = [];

        foreach ($candidates as $existing) {
            $existingStart = $this->toMinutes((string) $existing->start_time);
            $existingEnd = $this->toMinutes((string) $existing->end_time);

            if (! ($existingStart < $newEnd && $existingEnd > $newStart)) {
                continue;
            }

            $timeRange = substr((string) $existing->start_time, 0, 5)
                .'–'
                .substr((string) $existing->end_time, 0, 5);
            $courseName = $existing->course?->name ?? 'jadwal lain';

            if ((int) $existing->classroom_id === $classroomId && ! isset($errors['classroom_id'])) {
                $classroomName = $existing->classroom?->name ?? 'Kelas ini';
                $errors['classroom_id'] = "Bentrok kelas: {$classroomName} sudah digunakan untuk {$courseName} pada hari {$dayOfWeek} pukul {$timeRange}.";
            }

            if ((int) $existing->teacher_id === $teacherId && ! isset($errors['teacher_id'])) {
                $teacherName = $existing->teacher?->user?->name ?? 'Dosen ini';
                $errors['teacher_id'] = "Bentrok dosen: {$teacherName} sedang mengajar {$courseName} pada hari {$dayOfWeek} pukul {$timeRange}.";
            }

            $existingRoom = strtolower(trim((string) ($existing->room ?? '')));
            if (
                $roomNormalized !== ''
                && $roomNormalized !== 'daring'
                && $existingRoom === $roomNormalized
                && ! isset($errors['room'])
            ) {
                $errors['room'] = "Bentrok ruangan: Ruangan {$existing->room} sedang digunakan oleh {$courseName} pada hari {$dayOfWeek} pukul {$timeRange}.";
            }
        }

        return $errors;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function assertNoConflict(array $data, ?int $ignoreScheduleId = null): void
    {
        $conflicts = $this->findConflicts($data, $ignoreScheduleId);

        if ($conflicts !== []) {
            throw ValidationException::withMessages($conflicts);
        }
    }

    protected function toMinutes(string $time): int
    {
        $parts = explode(':', trim($time));
        $hours = (int) ($parts[0] ?? 0);
        $minutes = (int) ($parts[1] ?? 0);

        return ($hours * 60) + $minutes;
    }
}
