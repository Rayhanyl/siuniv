<?php

namespace App\Http\Requests\Concerns;

trait HasSafeImageRules
{
    /**
     * @return array<int, string>
     */
    protected function safeImageRules(): array
    {
        return [
            'nullable',
            'file',
            'mimes:jpg,jpeg,png,webp',
            'max:2048',
            'dimensions:max_width=4000,max_height=4000',
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function safeImageMessages(string $field, string $label): array
    {
        return [
            "{$field}.file" => "{$label} harus berupa berkas gambar yang valid.",
            "{$field}.mimes" => "{$label} harus berformat JPG, JPEG, PNG, atau WEBP.",
            "{$field}.max" => "Ukuran {$label} maksimal 2 MB.",
            "{$field}.dimensions" => "Dimensi {$label} maksimal 4000 x 4000 piksel.",
        ];
    }
}
