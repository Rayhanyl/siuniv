<?php

namespace App\Policies;

use App\Models\Teachers;
use App\Models\User;

class TeacherPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Operator']);
    }

    public function view(User $user, Teachers $teacher): bool
    {
        return $this->belongsToAllowedScope($user, $teacher);
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Operator']);
    }

    public function update(User $user, Teachers $teacher): bool
    {
        return $this->belongsToAllowedScope($user, $teacher);
    }

    public function delete(User $user, Teachers $teacher): bool
    {
        return $this->belongsToAllowedScope($user, $teacher);
    }

    protected function belongsToAllowedScope(User $user, Teachers $teacher): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        if ($user->hasRole('Operator') && $user->operator) {
            return (int) $teacher->faculty_id === (int) $user->operator->faculty_id
                && (int) $teacher->department_id === (int) $user->operator->department_id;
        }

        return false;
    }
}
