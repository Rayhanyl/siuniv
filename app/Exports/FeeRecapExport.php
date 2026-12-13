<?php

namespace App\Exports;

use App\Services\CsvExportService;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class FeeRecapExport implements FromCollection, WithHeadings, WithMapping
{
    /**
     * @param  Collection<int, mixed>  $fees
     */
    public function __construct(
        protected Collection $fees,
    ) {}

    public function collection(): Collection
    {
        return $this->fees;
    }

    /**
     * @return array<int, string>
     */
    public function headings(): array
    {
        return [
            'Kode Tagihan',
            'NIM',
            'Nama Mahasiswa',
            'Program Studi',
            'Tahun Akademik',
            'Semester',
            'Golongan UKT',
            'Total Tagihan (Rp)',
            'Sudah Dibayar (Rp)',
            'Sisa Tagihan (Rp)',
            'Status',
        ];
    }

    /**
     * @param  mixed  $fee
     * @return array<int, string|int|float>
     */
    public function map($fee): array
    {
        return CsvExportService::sanitizeRow([
            $fee->fee_code,
            $fee->student?->student_number ?? '-',
            $fee->student?->user?->name ?? '-',
            $fee->student?->department?->name ?? '-',
            trim(($fee->academicYear?->name ?? '-') . ' (' . ($fee->academicYear?->semester?->value ?? '-') . ')'),
            (int) $fee->semester,
            $fee->feeGroup ? 'Gol. ' . $fee->feeGroup->group : '-',
            (int) $fee->total_amount,
            (int) $fee->paid_amount,
            (int) $fee->remaining_amount,
            $fee->status?->value ?? (string) $fee->status,
        ]);
    }
}
