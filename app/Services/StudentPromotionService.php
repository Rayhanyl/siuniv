<?php

namespace App\Services;

use App\Enums\StudentStatus;
use App\Models\Student;
use Illuminate\Support\Facades\DB;

class StudentPromotionService
{
    public function countEligible(
        int $departmentId,
        int $fromSemester,
        ?int $batch = null,
    ): int {
        return Student::query()
            ->where('department_id', $departmentId)
            ->where('status', StudentStatus::ACTIVE->value)
            ->where('semester', $fromSemester)
            ->when($batch, fn ($q) => $q->where('batch', $batch))
            ->count();
    }

    public function promote(
        int $departmentId,
        int $fromSemester,
        ?int $batch = null,
        ?int $targetClassroomId = null,
    ): int {
        return DB::transaction(function () use ($departmentId, $fromSemester, $batch, $targetClassroomId) {
            $query = Student::query()
                ->where('department_id', $departmentId)
                ->where('status', StudentStatus::ACTIVE->value)
                ->where('semester', $fromSemester)
                ->when($batch, fn ($q) => $q->where('batch', $batch));

            $updates = [
                'semester' => $fromSemester + 1,
                'updated_at' => now(),
            ];

            if ($targetClassroomId) {
                $updates['classroom_id'] = $targetClassroomId;
            }

            return $query->update($updates);
        });
    }
}
