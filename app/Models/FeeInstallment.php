<?php

namespace App\Models;

use App\Enums\FeeStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FeeInstallment extends Model
{
    protected $fillable = [
        'fee_id',
        'installment_number',
        'order_id',
        'amount',
        'status',
        'payment_method',
        'snap_token',
        'paid_at',
        'verified_by',
    ];

    protected $hidden = [
        'snap_token',
    ];

    protected function casts(): array
    {
        return [
            'installment_number' => 'integer',
            'amount' => 'integer',
            'status' => FeeStatus::class,
            'paid_at' => 'datetime',
        ];
    }

    public function fee(): BelongsTo
    {
        return $this->belongsTo(Fee::class);
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}
