<?php

namespace Database\Seeders;

use App\Enums\AcademicYearSemester;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Department;
use App\Models\Faculty;
use App\Models\FeeGroup;
use Illuminate\Database\Seeder;

class MasterAcademicSeeder extends Seeder
{
    public function run(): void
    {
        $faculty = Faculty::firstOrCreate(
            ['code' => 'fti'],
            [
                'name' => 'Fakultas Teknik dan Informatika',
                'slug' => 'fakultas-teknik-dan-informatika',
                'description' => 'Menyelenggarakan pendidikan unggulan di bidang teknologi informasi, rekayasa perangkat lunak, dan sistem komputer.',
            ],
        );

        $department = Department::firstOrCreate(
            ['code' => 'ti'],
            [
                'faculty_id' => $faculty->id,
                'name' => 'Teknik Informatika',
                'slug' => 'teknik-informatika',
                'degree' => 'S1',
                'accreditation' => 'Unggul',
                'description' => 'Program studi sarjana yang berfokus pada kecerdasan buatan, pengembangan perangkat lunak, dan infrastruktur cloud.',
            ],
        );

        AcademicYear::query()->where('is_active', true)->update(['is_active' => false]);

        $academicYear = AcademicYear::updateOrCreate(
            [
                'name' => '2026/2027',
                'semester' => AcademicYearSemester::ODD->value,
            ],
            [
                'slug' => '2026-2027-ganjil',
                'start_date' => '2026-09-01',
                'end_date' => '2027-01-31',
                'is_active' => true,
                'is_krs_open' => true,
                'is_grade_open' => true,
            ],
        );

        Classroom::firstOrCreate(
            ['slug' => 'ti-1a-2026-2027'],
            [
                'faculty_id' => $faculty->id,
                'department_id' => $department->id,
                'academic_year_id' => $academicYear->id,
                'name' => 'TI-1A',
            ],
        );

        $feeGroups = [
            ['group' => 1, 'amount' => 1500000],
            ['group' => 2, 'amount' => 3000000],
            ['group' => 3, 'amount' => 4500000],
            ['group' => 4, 'amount' => 6000000],
        ];

        foreach ($feeGroups as $item) {
            FeeGroup::updateOrCreate(
                ['group' => $item['group']],
                ['amount' => $item['amount']],
            );
        }
    }
}
