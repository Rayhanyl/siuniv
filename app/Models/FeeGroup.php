<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FeeGroup extends Model
{
    protected $fillable = [
        'group',
        'amount',
    ];

    protected function casts(): array
    {
        return [
            'group' => 'integer',
            'amount' => 'integer',
        ];
    }

    public function students(): HasMany
    {
        return $this->hasMany(Student::class);
    }

    public function fees(): HasMany
    {
        return $this->hasMany(Fee::class);
    }
}
