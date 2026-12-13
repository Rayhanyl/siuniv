<?php

namespace Database\Seeders;

use App\Enums\AcademicYearSemester;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Course;
use App\Models\Department;
use App\Models\Faculty;
use App\Models\FeeGroup;
use Illuminate\Database\Seeder;

class MasterAcademicSeeder extends Seeder
{
    public function run(): void
    {
        $facultiesData = [
            [
                'code' => 'fti',
                'name' => 'Fakultas Teknik dan Informatika',
                'slug' => 'fakultas-teknik-dan-informatika',
                'description' => 'Menyelenggarakan pendidikan unggulan di bidang teknologi informasi, rekayasa perangkat lunak, kecerdasan buatan, dan sistem komputer.',
            ],
            [
                'code' => 'feb',
                'name' => 'Fakultas Ekonomi dan Bisnis',
                'slug' => 'fakultas-ekonomi-dan-bisnis',
                'description' => 'Mencetak pemimpin bisnis, manajer keuangan, dan analis ekonomi digital yang adaptif terhadap transformasi industri global.',
            ],
            [
                'code' => 'fsk',
                'name' => 'Fakultas Sains dan Komunikasi',
                'slug' => 'fakultas-sains-dan-komunikasi',
                'description' => 'Mengintegrasikan riset sains terapan dan komunikasi strategis digital untuk membangun masyarakat berpengetahuan.',
            ],
        ];

        $faculties = [];
        foreach ($facultiesData as $item) {
            $faculties[$item['code']] = Faculty::updateOrCreate(
                ['code' => $item['code']],
                [
                    'name' => $item['name'],
                    'slug' => $item['slug'],
                    'description' => $item['description'],
                ],
            );
        }

        $faculty = $faculties['fti'];

        $departmentsData = [
            [
                'code' => 'ti',
                'faculty_code' => 'fti',
                'name' => 'Teknik Informatika',
                'slug' => 'teknik-informatika',
                'degree' => 'S1',
                'accreditation' => 'Unggul',
                'description' => 'Program studi sarjana yang berfokus pada kecerdasan buatan, pengembangan perangkat lunak, keamanan siber, dan infrastruktur cloud.',
            ],
            [
                'code' => 'si',
                'faculty_code' => 'fti',
                'name' => 'Sistem Informasi',
                'slug' => 'sistem-informasi',
                'degree' => 'S1',
                'accreditation' => 'Unggul',
                'description' => 'Memadukan rekayasa sistem informasi perusahaan, analitika data bisnis, dan tata kelola teknologi informasi modern.',
            ],
            [
                'code' => 'mi',
                'faculty_code' => 'fti',
                'name' => 'Manajemen Informatika',
                'slug' => 'manajemen-informatika',
                'degree' => 'D3',
                'accreditation' => 'Baik Sekali',
                'description' => 'Program vokasi berorientasi praktik untuk pengembangan aplikasi web, mobile, dan administrasi basis data industri.',
            ],
            [
                'code' => 'mnj',
                'faculty_code' => 'feb',
                'name' => 'Manajemen Bisnis Digital',
                'slug' => 'manajemen-bisnis-digital',
                'degree' => 'S1',
                'accreditation' => 'Unggul',
                'description' => 'Menyiapkan lulusan kompeten dalam strategi pemasaran digital, kewirausahaan teknologi, dan manajemen operasional.',
            ],
            [
                'code' => 'akt',
                'faculty_code' => 'feb',
                'name' => 'Akuntansi',
                'slug' => 'akuntansi',
                'degree' => 'S1',
                'accreditation' => 'Baik Sekali',
                'description' => 'Fokus pada akuntansi keuangan modern, audit forensik, perpajakan digital, dan sistem informasi akuntansi.',
            ],
            [
                'code' => 'ikm',
                'faculty_code' => 'fsk',
                'name' => 'Ilmu Komunikasi',
                'slug' => 'ilmu-komunikasi',
                'degree' => 'S1',
                'accreditation' => 'Baik Sekali',
                'description' => 'Mengembangkan keahlian komunikasi korporat, jurnalisme multimedia, dan manajemen media kreatif berbasis riset.',
            ],
        ];

        $departments = [];
        foreach ($departmentsData as $dept) {
            $parentFaculty = $faculties[$dept['faculty_code']];
            $departments[$dept['code']] = Department::updateOrCreate(
                ['code' => $dept['code']],
                [
                    'faculty_id' => $parentFaculty->id,
                    'name' => $dept['name'],
                    'slug' => $dept['slug'],
                    'degree' => $dept['degree'],
                    'accreditation' => $dept['accreditation'],
                    'description' => $dept['description'],
                ],
            );
        }

        $department = $departments['ti'];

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

        $sampleCourses = [
            ['code' => 'TI101', 'dept' => 'ti', 'name' => 'Algoritma dan Pemrograman', 'credit' => 4, 'semester' => 1],
            ['code' => 'TI102', 'dept' => 'ti', 'name' => 'Matematika Diskrit', 'credit' => 3, 'semester' => 1],
            ['code' => 'TI201', 'dept' => 'ti', 'name' => 'Struktur Data dan Kompleksitas', 'credit' => 4, 'semester' => 2],
            ['code' => 'TI301', 'dept' => 'ti', 'name' => 'Rekayasa Perangkat Lunak', 'credit' => 3, 'semester' => 3],
            ['code' => 'TI401', 'dept' => 'ti', 'name' => 'Kecerdasan Buatan Terapan', 'credit' => 3, 'semester' => 4],
            ['code' => 'SI101', 'dept' => 'si', 'name' => 'Pengantar Sistem Informasi Enterprise', 'credit' => 3, 'semester' => 1],
            ['code' => 'SI201', 'dept' => 'si', 'name' => 'Basis Data dan Pemodelan Data', 'credit' => 4, 'semester' => 2],
            ['code' => 'MI101', 'dept' => 'mi', 'name' => 'Pemrograman Web Praktis', 'credit' => 4, 'semester' => 1],
            ['code' => 'MNJ101', 'dept' => 'mnj', 'name' => 'Pengantar Manajemen & Bisnis Digital', 'credit' => 3, 'semester' => 1],
            ['code' => 'AKT101', 'dept' => 'akt', 'name' => 'Pengantar Akuntansi Keuangan', 'credit' => 3, 'semester' => 1],
            ['code' => 'IKM101', 'dept' => 'ikm', 'name' => 'Teori Komunikasi & Media Baru', 'credit' => 3, 'semester' => 1],
        ];

        foreach ($sampleCourses as $course) {
            $deptModel = $departments[$course['dept']];
            Course::updateOrCreate(
                ['code' => $course['code']],
                [
                    'faculty_id' => $deptModel->faculty_id,
                    'department_id' => $deptModel->id,
                    'academic_year_id' => $academicYear->id,
                    'name' => $course['name'],
                    'credit' => $course['credit'],
                    'semester' => $course['semester'],
                ],
            );
        }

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
