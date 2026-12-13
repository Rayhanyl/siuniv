<?php

namespace App\Policies;

use App\Enums\GradingScope;
use App\Models\Course;
use App\Models\GradeScale;
use App\Models\GradeWeightConfig;
use App\Models\Schedule;
use App\Models\User;

class GradingConfigPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Operator', 'Teacher']);
    }

    public function manageWeight(User $user, string $scopeType, ?int $departmentId = null, ?int $courseId = null): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        if ($user->hasRole('Operator') && $user->operator) {
            if ($scopeType === GradingScope::DEPARTMENT->value) {
                return (int) $departmentId === (int) $user->operator->department_id;
            }

            if ($scopeType === GradingScope::COURSE->value && $courseId) {
                $course = Course::query()->find($courseId);

                return $course && (int) $course->department_id === (int) $user->operator->department_id;
            }

            return false;
        }

        if ($user->hasRole('Teacher') && $user->teacher && $scopeType === GradingScope::COURSE->value && $courseId) {
            $teacherId = (int) $user->teacher->id;

            return Course::query()->where('id', $courseId)->where('teacher_id', $teacherId)->exists()
                || Schedule::query()->where('course_id', $courseId)->where('teacher_id', $teacherId)->exists();
        }

        return false;
    }

    public function deleteWeight(User $user, GradeWeightConfig $config): bool
    {
        return $this->manageWeight(
            $user,
            $config->scope_type?->value ?? (string) $config->scope_type,
            $config->department_id,
            $config->course_id,
        );
    }

    public function manageScale(User $user, string $scopeType, ?int $departmentId = null): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        if ($user->hasRole('Operator') && $user->operator) {
            return $scopeType === GradingScope::DEPARTMENT->value
                && (int) $departmentId === (int) $user->operator->department_id;
        }

        return false;
    }

    public function deleteDepartmentScale(User $user, int $departmentId): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        return $user->hasRole('Operator')
            && $user->operator
            && (int) $user->operator->department_id === $departmentId;
    }

    public function viewScale(User $user, GradeScale $scale): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        if ($user->hasRole('Operator') && $user->operator) {
            return ($scale->scope_type?->value ?? (string) $scale->scope_type) === GradingScope::GLOBAL->value
                || (int) $scale->department_id === (int) $user->operator->department_id;
        }

        return false;
    }
}
