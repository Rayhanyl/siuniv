<?php

namespace App\Traits;

use App\Models\Operator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

trait HasAcademicScope
{
    protected function currentOperator(): ?Operator
    {
        return auth()->user()?->operator;
    }

    protected function scopeToOperatorDepartment(Builder $query, string $facultyColumn = 'faculty_id', string $departmentColumn = 'department_id'): Builder
    {
        $operator = $this->currentOperator();

        if (! $operator) {
            return $query->whereRaw('1 = 0');
        }

        return $query
            ->where($facultyColumn, $operator->faculty_id)
            ->where($departmentColumn, $operator->department_id);
    }

    protected function belongsToOperatorScope(Model $model): bool
    {
        $operator = $this->currentOperator();

        if (! $operator) {
            return false;
        }

        return (int) $model->faculty_id === (int) $operator->faculty_id
            && (int) $model->department_id === (int) $operator->department_id;
    }
}
