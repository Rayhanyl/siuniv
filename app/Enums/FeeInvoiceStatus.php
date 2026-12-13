<?php

namespace App\Enums;

enum FeeInvoiceStatus: string
{
    case UNPAID = 'Belum Bayar';
    case PARTIAL = 'Dicicil';
    case PAID = 'Lunas';

    public static function options(): array
    {
        return collect(self::cases())
            ->map(fn ($item) => [
                'value' => $item->value,
                'label' => $item->value,
            ])
            ->values()
            ->toArray();
    }
}
