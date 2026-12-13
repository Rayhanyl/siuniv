<?php

namespace App\Enums;

enum FaqCategory: string
{
    case GENERAL = 'Umum';
    case PMB = 'PMB';
    case ACADEMIC = 'Akademik';
    case UKT = 'UKT';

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
