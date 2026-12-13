<?php

namespace App\Enums;

enum StudentStatus: string
{
    case ACTIVE = 'Aktif';
    case LEAVE = 'Cuti';
    case GRADUATED = 'Lulus';
    case NON_ACTIVE = 'Non-Aktif';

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
