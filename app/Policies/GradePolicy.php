<?php

namespace App\Policies;

use App\Models\Grade;
use App\Models\Schedule;
use App\Models\User;

class GradePolicy
{
    public function viewAny(User $user): bool
    {
        return ($user->hasRole('Teacher') && $user->teacher !== null)
            || ($user->hasRole('Operator') && $user->operator !== null)
            || $user->hasRole('Admin');
    }

    public function manageSchedule(User $user, Schedule $schedule): bool
    {
        return $user->hasRole('Teacher')
            && $user->teacher
            && (int) $schedule->teacher_id === (int) $user->teacher->id;
    }

    public function unlockSchedule(User $user, Schedule $schedule): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        return $user->hasRole('Operator')
            && $user->operator
            && (int) $schedule->faculty_id === (int) $user->operator->faculty_id
            && (int) $schedule->department_id === (int) $user->operator->department_id;
    }

    public function exportSchedule(User $user, Schedule $schedule): bool
    {
        return $this->unlockSchedule($user, $schedule)
            || $this->manageSchedule($user, $schedule);
    }

    public function view(User $user, Grade $grade): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        if ($user->hasRole('Student') && $user->student) {
            return (int) $grade->student_id === (int) $user->student->id;
        }

        return $grade->schedule ? $this->manageSchedule($user, $grade->schedule) : false;
    }
}
