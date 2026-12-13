<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FeeSetting extends Model
{
    protected $fillable = [
        'academic_year_id',
        'department_id',
        'allow_installment',
        'max_installments',
        'min_first_installment_percent',
        'min_installment_amount',
    ];

    protected function casts(): array
    {
        return [
            'allow_installment' => 'boolean',
            'max_installments' => 'integer',
            'min_first_installment_percent' => 'integer',
            'min_installment_amount' => 'integer',
        ];
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }
}
