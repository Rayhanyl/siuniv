<?php

namespace App\Policies;

use App\Models\Operator;
use App\Models\User;

class OperatorPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('Admin');
    }

    public function view(User $user, Operator $operator): bool
    {
        return $user->hasRole('Admin');
    }

    public function create(User $user): bool
    {
        return $user->hasRole('Admin');
    }

    public function update(User $user, Operator $operator): bool
    {
        return $user->hasRole('Admin');
    }

    public function delete(User $user, Operator $operator): bool
    {
        return $user->hasRole('Admin') && (int) $operator->user_id !== (int) $user->id;
    }
}
