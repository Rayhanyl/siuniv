<?php

namespace App\Policies;

use App\Models\Course;
use App\Models\User;

class CoursePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Operator']);
    }

    public function view(User $user, Course $course): bool
    {
        return $this->belongsToAllowedScope($user, $course);
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Operator']);
    }

    public function update(User $user, Course $course): bool
    {
        return $this->belongsToAllowedScope($user, $course);
    }

    public function delete(User $user, Course $course): bool
    {
        return $this->belongsToAllowedScope($user, $course);
    }

    protected function belongsToAllowedScope(User $user, Course $course): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        if ($user->hasRole('Operator') && $user->operator) {
            return (int) $course->faculty_id === (int) $user->operator->faculty_id
                && (int) $course->department_id === (int) $user->operator->department_id;
        }

        return false;
    }
}
