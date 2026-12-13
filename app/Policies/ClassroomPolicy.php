<?php

namespace App\Policies;

use App\Models\Classroom;
use App\Models\User;

class ClassroomPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Operator']);
    }

    public function view(User $user, Classroom $classroom): bool
    {
        return $this->belongsToAllowedScope($user, $classroom);
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Operator']);
    }

    public function update(User $user, Classroom $classroom): bool
    {
        return $this->belongsToAllowedScope($user, $classroom);
    }

    public function delete(User $user, Classroom $classroom): bool
    {
        return $this->belongsToAllowedScope($user, $classroom);
    }

    protected function belongsToAllowedScope(User $user, Classroom $classroom): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        if ($user->hasRole('Operator') && $user->operator) {
            return (int) $classroom->faculty_id === (int) $user->operator->faculty_id
                && (int) $classroom->department_id === (int) $user->operator->department_id;
        }

        return false;
    }
}
