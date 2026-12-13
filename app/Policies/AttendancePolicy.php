<?php

namespace App\Policies;

use App\Models\Attendance;
use App\Models\Schedule;
use App\Models\User;

class AttendancePolicy
{
    public function viewAny(User $user): bool
    {
        return ($user->hasRole('Teacher') && $user->teacher !== null)
            || ($user->hasRole('Student') && $user->student !== null)
            || ($user->hasRole('Operator') && $user->operator !== null)
            || $user->hasRole('Admin');
    }

    public function manageSchedule(User $user, Schedule $schedule): bool
    {
        return $user->hasRole('Teacher')
            && $user->teacher
            && (int) $schedule->teacher_id === (int) $user->teacher->id;
    }

    public function exportSchedule(User $user, Schedule $schedule): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        if ($user->hasRole('Operator') && $user->operator) {
            return (int) $schedule->faculty_id === (int) $user->operator->faculty_id
                && (int) $schedule->department_id === (int) $user->operator->department_id;
        }

        return $this->manageSchedule($user, $schedule);
    }

    public function view(User $user, Attendance $attendance): bool
    {
        if ($user->hasRole('Student') && $user->student) {
            return (int) $attendance->student_id === (int) $user->student->id;
        }

        return $attendance->schedule
            ? $this->exportSchedule($user, $attendance->schedule)
            : false;
    }
}
