<?php

namespace App\Policies;

use App\Models\Schedule;
use App\Models\User;

class SchedulePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('Admin')
            || ($user->hasRole('Operator') && $user->operator !== null)
            || ($user->hasRole('Teacher') && $user->teacher !== null)
            || ($user->hasRole('Student') && $user->student !== null);
    }

    public function view(User $user, Schedule $schedule): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        if ($user->hasRole('Operator') && $user->operator) {
            return (int) $schedule->faculty_id === (int) $user->operator->faculty_id
                && (int) $schedule->department_id === (int) $user->operator->department_id;
        }

        if ($user->hasRole('Teacher') && $user->teacher) {
            return (int) $schedule->teacher_id === (int) $user->teacher->id;
        }

        if ($user->hasRole('Student') && $user->student) {
            return (int) $schedule->department_id === (int) $user->student->department_id;
        }

        return false;
    }

    public function create(User $user): bool
    {
        return $user->hasRole('Admin') || ($user->hasRole('Operator') && $user->operator !== null);
    }

    public function update(User $user, Schedule $schedule): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        return $user->hasRole('Operator')
            && $user->operator
            && (int) $schedule->faculty_id === (int) $user->operator->faculty_id
            && (int) $schedule->department_id === (int) $user->operator->department_id;
    }

    public function delete(User $user, Schedule $schedule): bool
    {
        return $this->update($user, $schedule);
    }
}
