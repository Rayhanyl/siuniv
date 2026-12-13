<?php

namespace App\Policies;

use App\Models\Fee;
use App\Models\User;

class FeePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('Admin')
            || ($user->hasRole('Operator') && $user->operator !== null)
            || ($user->hasRole('Student') && $user->student !== null);
    }

    public function view(User $user, Fee $fee): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        if ($user->hasRole('Operator') && $user->operator) {
            return $fee->student
                && (int) $fee->student->faculty_id === (int) $user->operator->faculty_id
                && (int) $fee->student->department_id === (int) $user->operator->department_id;
        }

        if ($user->hasRole('Student') && $user->student) {
            return (int) $fee->student_id === (int) $user->student->id;
        }

        return false;
    }

    public function generate(User $user): bool
    {
        return $user->hasRole('Admin') || ($user->hasRole('Operator') && $user->operator !== null);
    }

    public function verify(User $user, Fee $fee): bool
    {
        if ($user->hasRole('Admin')) {
            return true;
        }

        return $user->hasRole('Operator')
            && $user->operator
            && $fee->student
            && (int) $fee->student->faculty_id === (int) $user->operator->faculty_id
            && (int) $fee->student->department_id === (int) $user->operator->department_id;
    }

    public function pay(User $user, Fee $fee): bool
    {
        return $user->hasRole('Student')
            && $user->student
            && (int) $fee->student_id === (int) $user->student->id;
    }

    public function downloadReceipt(User $user, Fee $fee): bool
    {
        return $this->view($user, $fee);
    }
}
