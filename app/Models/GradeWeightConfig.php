<?php

namespace App\Models;

use App\Enums\GradingScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GradeWeightConfig extends Model
{
    protected $fillable = [
        'scope_type',
        'department_id',
        'course_id',
        'academic_year_id',
        'components',
    ];

    protected function casts(): array
    {
        return [
            'scope_type' => GradingScope::class,
            'components' => 'array',
        ];
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }
}
