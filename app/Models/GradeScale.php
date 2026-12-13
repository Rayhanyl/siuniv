<?php

namespace App\Models;

use App\Enums\GradingScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GradeScale extends Model
{
    protected $fillable = [
        'scope_type',
        'department_id',
        'letter',
        'min_score',
        'max_score',
        'weight_of_value',
        'is_passing',
    ];

    protected function casts(): array
    {
        return [
            'scope_type' => GradingScope::class,
            'min_score' => 'float',
            'max_score' => 'float',
            'weight_of_value' => 'float',
            'is_passing' => 'boolean',
        ];
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }
}
