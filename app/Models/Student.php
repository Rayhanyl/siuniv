<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Student extends Model
{
    protected $fillable = [
        'student_number',
        'batch',
        'semester',
        'faculty_id',
        'department_id',
        'classroom_id',
        'fee_group_id',
    ];
}
