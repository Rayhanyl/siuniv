<?php

namespace App\Enums;

enum ArticleCategory: string
{
    case NEWS = 'Berita';
    case ANNOUNCEMENT = 'Pengumuman';
    case ACHIEVEMENT = 'Prestasi';
    case SCHOLARSHIP = 'Beasiswa';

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
