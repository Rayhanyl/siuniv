<?php

use App\Models\AcademicYear;

if (!function_exists('flashMessage')) {
    function flashMessage(string $message, string $type = 'success'): void
    {
        session()->flash('message', $message);
        session()->flash('type', $type);
    }
}

if (!function_exists('signatureMidtrans')) {
    function signatureMidtrans(
        string $order_id,
        string $status_code,
        string $gross_amount,
        string $server_key,
    ): string {
        return hash('sha512', $order_id . $status_code . $gross_amount . $server_key);
    }
}

if (!function_exists('activeAcademicYear')) {
    function activeAcademicYear(): ?AcademicYear
    {
        return AcademicYear::query()->where('is_active', true)->first();
    }
}

if (!function_exists('formatRupiah')) {
    function formatRupiah(int|float $amount): string
    {
        return 'Rp ' . number_format((float) $amount, 0, ',', '.');
    }
}

if (!function_exists('getLetterGrade')) {
    function getLetterGrade(float|int $grade): string
    {
        $score = round((float) $grade, 2);

        return match (true) {
            $score >= 90 => 'A',
            $score >= 85 => 'A-',
            $score >= 80 => 'B+',
            $score >= 75 => 'B',
            $score >= 70 => 'B-',
            $score >= 65 => 'C+',
            $score >= 60 => 'C',
            $score >= 55 => 'C-',
            $score >= 50 => 'D',
            default => 'E',
        };
    }
}

if (!function_exists('getWeightValue')) {
    function getWeightValue(string $letter): float
    {
        return match (strtoupper(trim($letter))) {
            'A' => 4.00,
            'A-' => 3.75,
            'B+' => 3.50,
            'B' => 3.00,
            'B-' => 2.75,
            'C+' => 2.50,
            'C' => 2.00,
            'C-' => 1.75,
            'D' => 1.00,
            default => 0.00,
        };
    }
}
