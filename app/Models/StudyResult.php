<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StudyResult extends Model
{
    protected $fillable = [
        'study_id',
        'academic_year_id',
        'semester',
        'gpa',
    ];
}
