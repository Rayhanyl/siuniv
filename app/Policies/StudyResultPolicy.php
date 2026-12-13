<?php

namespace App\Policies;

use App\Enums\FeeInvoiceStatus;
use App\Models\Fee;
use App\Models\StudyResult;
use App\Models\User;

class StudyResultPolicy
{
    public function viewAny(User $user): bool
    {
        return ($user->hasRole('Student') && $user->student !== null)
            || ($user->hasRole('Operator') && $user->operator !== null)
            || $user->hasRole('Admin');
    }

    public function view(User $user, StudyResult $studyResult): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        if ($user->hasRole('Operator') && $user->operator) {
            return $studyResult->student
                && (int) $studyResult->student->faculty_id === (int) $user->operator->faculty_id
                && (int) $studyResult->student->department_id === (int) $user->operator->department_id;
        }

        if ($user->hasRole('Student') && $user->student) {
            if ((int) $studyResult->student_id !== (int) $user->student->id) {
                return false;
            }

            return $this->isTuitionSettled($studyResult);
        }

        return false;
    }

    public function isTuitionSettled(StudyResult $studyResult): bool
    {
        $fee = Fee::query()
            ->where('student_id', $studyResult->student_id)
            ->where('academic_year_id', $studyResult->academic_year_id)
            ->where('semester', $studyResult->semester)
            ->first();

        return $fee !== null
            && (int) $fee->remaining_amount === 0
            && $fee->status === FeeInvoiceStatus::PAID;
    }
}
