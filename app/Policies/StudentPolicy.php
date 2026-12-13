<?php

namespace App\Policies;

use App\Models\Student;
use App\Models\User;

class StudentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Operator']);
    }

    public function view(User $user, Student $student): bool
    {
        return $this->belongsToAllowedScope($user, $student);
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Operator']);
    }

    public function update(User $user, Student $student): bool
    {
        return $this->belongsToAllowedScope($user, $student);
    }

    public function delete(User $user, Student $student): bool
    {
        return $this->belongsToAllowedScope($user, $student);
    }

    protected function belongsToAllowedScope(User $user, Student $student): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        if ($user->hasRole('Operator') && $user->operator) {
            return (int) $student->faculty_id === (int) $user->operator->faculty_id
                && (int) $student->department_id === (int) $user->operator->department_id;
        }

        return false;
    }
}
