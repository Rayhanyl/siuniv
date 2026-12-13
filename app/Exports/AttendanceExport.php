<?php

namespace App\Exports;

use App\Services\CsvExportService;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class AttendanceExport implements FromCollection, WithHeadings, WithMapping
{
    /**
     * @param  Collection<int, array<string, mixed>>  $rows
     */
    public function __construct(
        protected Collection $rows,
    ) {}

    public function collection(): Collection
    {
        return $this->rows;
    }

    /**
     * @return array<int, string>
     */
    public function headings(): array
    {
        return [
            'NIM',
            'Nama Mahasiswa',
            'Kelas',
            'Total Hadir',
            'Total Pertemuan Tercatat',
            'Persentase Kehadiran (%)',
        ];
    }

    /**
     * @param  mixed  $row
     * @return array<int, string|int|float>
     */
    public function map($row): array
    {
        return CsvExportService::sanitizeRow([
            $row['student_number'] ?? '-',
            $row['name'] ?? '-',
            $row['classroom_name'] ?? '-',
            (int) ($row['present_count'] ?? 0),
            (int) ($row['total_sections'] ?? 0),
            (float) ($row['attendance_percentage'] ?? 0),
        ]);
    }
}
