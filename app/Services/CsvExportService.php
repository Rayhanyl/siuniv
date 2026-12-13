<?php

namespace App\Services;

class CsvExportService
{
    /**
     * Sanitasi sel CSV/Excel agar terlindung dari Formula Injection (CWE-1236).
     */
    public static function sanitizeCell(mixed $value): string|int|float
    {
        if (is_int($value) || is_float($value)) {
            return $value;
        }

        $string = (string) ($value ?? '');

        if ($string !== '' && preg_match('/^[=+\-@\t\r]/', $string) === 1) {
            return "'" . $string;
        }

        return $string;
    }

    /**
     * @param  array<int, mixed>  $row
     * @return array<int, string|int|float>
     */
    public static function sanitizeRow(array $row): array
    {
        return array_map(fn (mixed $cell) => self::sanitizeCell($cell), $row);
    }
}
