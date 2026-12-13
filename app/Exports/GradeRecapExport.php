<?php

namespace App\Exports;

use App\Services\CsvExportService;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class GradeRecapExport implements FromCollection, WithHeadings, WithMapping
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
            'Nilai Akhir',
            'Huruf Mutu',
            'Bobot IPK',
            'Keterangan',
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
            (float) ($row['final_score'] ?? 0),
            $row['letter'] ?? 'E',
            (float) ($row['weight_of_value'] ?? 0),
            ($row['is_passing'] ?? false) ? 'Lulus' : 'Tidak Lulus',
        ]);
    }
}
