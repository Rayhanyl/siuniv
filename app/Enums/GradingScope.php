<?php

namespace App\Enums;

enum GradingScope: string
{
    case GLOBAL = 'global';
    case DEPARTMENT = 'department';
    case COURSE = 'course';

    public static function options(): array
    {
        return collect(self::cases())
            ->map(fn ($item) => [
                'value' => $item->value,
                'label' => match ($item) {
                    self::GLOBAL => 'Global Universitas',
                    self::DEPARTMENT => 'Program Studi',
                    self::COURSE => 'Mata Kuliah',
                },
            ])
            ->values()
            ->toArray();
    }
}
