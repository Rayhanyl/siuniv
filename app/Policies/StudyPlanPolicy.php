<?php

namespace App\Policies;

use App\Enums\StudyPlanStatus;
use App\Models\StudyPlan;
use App\Models\User;

class StudyPlanPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('Admin')
            || ($user->hasRole('Operator') && $user->operator !== null)
            || ($user->hasRole('Student') && $user->student !== null);
    }

    public function view(User $user, StudyPlan $studyPlan): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        if ($user->hasRole('Operator') && $user->operator) {
            return $studyPlan->student
                && (int) $studyPlan->student->faculty_id === (int) $user->operator->faculty_id
                && (int) $studyPlan->student->department_id === (int) $user->operator->department_id;
        }

        if ($user->hasRole('Student') && $user->student) {
            return (int) $studyPlan->student_id === (int) $user->student->id;
        }

        return false;
    }

    public function submit(User $user): bool
    {
        return $user->hasRole('Student') && $user->student !== null;
    }

    public function review(User $user, StudyPlan $studyPlan): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        return $user->hasRole('Operator')
            && $user->operator
            && $studyPlan->student
            && (int) $studyPlan->student->faculty_id === (int) $user->operator->faculty_id
            && (int) $studyPlan->student->department_id === (int) $user->operator->department_id;
    }

    public function downloadCard(User $user, StudyPlan $studyPlan): bool
    {
        return $studyPlan->status === StudyPlanStatus::APPROVED && $this->view($user, $studyPlan);
    }
}
