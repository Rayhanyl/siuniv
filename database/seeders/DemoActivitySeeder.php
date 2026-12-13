<?php

namespace Database\Seeders;

use App\Enums\AcademicYearSemester;
use App\Enums\FeeInvoiceStatus;
use App\Enums\FeeStatus;
use App\Enums\ScheduleDay;
use App\Enums\StudentStatus;
use App\Enums\StudyPlanStatus;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\ContactMessage;
use App\Models\Course;
use App\Models\Department;
use App\Models\FeeGroup;
use App\Models\Operator;
use App\Models\Schedule;
use App\Models\Student;
use App\Models\Teachers;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

/**
 * Seeder data simulasi realistis berskala kampus penuh:
 * - 3 Superadmin (Admin)
 * - 12 Operator Program Studi (2 per prodi di 6 prodi)
 * - 50 Dosen lintas seluruh Program Studi
 * - 900 Mahasiswa lintas 6 Prodi, Angkatan 2022–2026, Semester 1/3/5/7, Status & Golongan UKT
 * - 78 Mata Kuliah (Kurikulum Sem 1–7) dan ~90 Jadwal Kuliah bebas bentrok 3 arah
 * - Tagihan & Cicilan UKT, Pengajuan KRS, Presensi, Nilai Draft, KHS Semester Lalu & Pesan Kontak
 *
 * Jalankan manual: php artisan db:seed --class=DemoActivitySeeder
 */
class DemoActivitySeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function (): void {
            $now = now();
            $hashedPassword = Hash::make('password');

            $roleIds = [
                'Admin' => Role::findByName('Admin', 'web')->id,
                'Operator' => Role::findByName('Operator', 'web')->id,
                'Teacher' => Role::findByName('Teacher', 'web')->id,
                'Student' => Role::findByName('Student', 'web')->id,
            ];

            // 1. Tahun Akademik Sebelumnya & Tahun Akademik Aktif
            $previousYear = AcademicYear::query()->updateOrCreate(
                [
                    'name' => '2025/2026',
                    'semester' => AcademicYearSemester::EVEN->value,
                ],
                [
                    'slug' => '2025-2026-genap',
                    'start_date' => '2026-02-01',
                    'end_date' => '2026-06-30',
                    'is_active' => false,
                    'is_krs_open' => false,
                    'is_grade_open' => false,
                ],
            );

            AcademicYear::query()->where('is_active', true)->update(['is_active' => false]);

            $activeYear = AcademicYear::query()->updateOrCreate(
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

            $departments = Department::query()->orderBy('id')->get()->keyBy(
                fn (Department $department): string => strtolower($department->code),
            );
            $feeGroups = FeeGroup::query()->orderBy('group')->get()->values();

            if ($departments->isEmpty() || $feeGroups->isEmpty()) {
                return;
            }

            // 2. Superadmin (3 Akun)
            $superadminSpecs = [
                ['email' => 'admin@akadema.ac.id', 'name' => 'Administrator AKADEMA'],
                ['email' => 'superadmin@akadema.ac.id', 'name' => 'Prof. Dr. H. Ridwan Kamiluddin, M.Sc.'],
                ['email' => 'biro.akademik@akadema.ac.id', 'name' => 'Ir. Hendra Wijaya, M.T.'],
            ];

            $roleRows = [];
            foreach ($superadminSpecs as $adminSpec) {
                $adminUser = User::query()->updateOrCreate(
                    ['email' => $adminSpec['email']],
                    [
                        'name' => $adminSpec['name'],
                        'password' => $hashedPassword,
                        'email_verified_at' => $now,
                        'must_change_password' => false,
                    ],
                );
                $roleRows[] = [
                    'role_id' => $roleIds['Admin'],
                    'model_type' => User::class,
                    'model_id' => $adminUser->id,
                ];
            }

            // 3. Operator (12 Akun = 2 Operator per Prodi) & Kelas per Prodi
            $classroomsByDept = [];
            $classroomsByDeptLevel = [];
            foreach ($departments as $code => $dept) {
                $upperCode = strtoupper($code);

                $operatorSlots = [
                    [
                        'email' => $code === 'ti' ? 'operator@akadema.ac.id' : "operator.{$code}@akadema.ac.id",
                        'name' => "Operator Akademik {$dept->name}",
                        'nip' => $code === 'ti' ? 'OPR-2026001' : "OPR-2026-{$upperCode}-1",
                    ],
                    [
                        'email' => "operator.{$code}.2@akadema.ac.id",
                        'name' => "Staf Layanan Prodi {$dept->name}",
                        'nip' => "OPR-2026-{$upperCode}-2",
                    ],
                ];

                foreach ($operatorSlots as $opSlot) {
                    $opUser = User::query()->updateOrCreate(
                        ['email' => $opSlot['email']],
                        [
                            'name' => $opSlot['name'],
                            'password' => $hashedPassword,
                            'email_verified_at' => $now,
                            'must_change_password' => false,
                        ],
                    );
                    $roleRows[] = [
                        'role_id' => $roleIds['Operator'],
                        'model_type' => User::class,
                        'model_id' => $opUser->id,
                    ];

                    Operator::query()->updateOrCreate(
                        ['user_id' => $opUser->id],
                        [
                            'faculty_id' => $dept->faculty_id,
                            'department_id' => $dept->id,
                            'employee_number' => $opSlot['nip'],
                        ],
                    );
                }

                $classSpecs = in_array($code, ['ti', 'si'], true)
                    ? [
                        ['name' => "{$upperCode}-1A", 'level' => 1],
                        ['name' => "{$upperCode}-1B", 'level' => 1],
                        ['name' => "{$upperCode}-3A", 'level' => 3],
                        ['name' => "{$upperCode}-3B", 'level' => 3],
                        ['name' => "{$upperCode}-5A", 'level' => 5],
                        ['name' => "{$upperCode}-7A", 'level' => 7],
                    ]
                    : [
                        ['name' => "{$upperCode}-1A", 'level' => 1],
                        ['name' => "{$upperCode}-3A", 'level' => 3],
                        ['name' => "{$upperCode}-5A", 'level' => 5],
                        ['name' => "{$upperCode}-7A", 'level' => 7],
                    ];

                $classroomsByDept[$code] = [];
                $classroomsByDeptLevel[$code] = [];
                foreach ($classSpecs as $classSpec) {
                    $classroom = Classroom::query()->firstOrCreate(
                        [
                            'department_id' => $dept->id,
                            'academic_year_id' => $activeYear->id,
                            'name' => $classSpec['name'],
                        ],
                        [
                            'faculty_id' => $dept->faculty_id,
                            'slug' => strtolower($classSpec['name']).'-2026-2027',
                        ],
                    );
                    $classroomsByDept[$code][] = $classroom;
                    $classroomsByDeptLevel[$code][$classSpec['level']][] = $classroom;
                }
            }

            // 4. 50 Dosen Lintas Seluruh 6 Program Studi
            $lecturerDistribution = [
                'ti' => 14,
                'si' => 10,
                'mi' => 7,
                'mnj' => 8,
                'akt' => 6,
                'ikm' => 5,
            ];

            $lecturerFirstNames = [
                'Budi', 'Rina', 'Hendra', 'Dian', 'Fajar', 'Siti', 'Agus', 'Nadia', 'Rizki', 'Yusuf',
                'Maya', 'Arif', 'Ratna', 'Bambang', 'Clara', 'Teguh', 'Lestari', 'Dimas', 'Intan', 'Galih',
                'Ahmad', 'Dewi', 'Eko', 'Fitria', 'Gunawan', 'Haris', 'Indira', 'Junaedi', 'Kartini', 'Lukman',
                'Melati', 'Nugraha', 'Oktavia', 'Prasetya', 'Qori', 'Rahmat', 'Sari', 'Taufan', 'Utami', 'Wahyu',
                'Yanti', 'Zainal', 'Andi', 'Bella', 'Candra', 'Deswita', 'Fauzi', 'Gita', 'Hafiz', 'Irfan',
            ];
            $lecturerLastNames = [
                'Santoso', 'Kusuma', 'Prasetyo', 'Purnama', 'Nugroho', 'Rahmawati', 'Setiawan', 'Kartika',
                'Maulana', 'Hidayat', 'Anggraini', 'Wicaksono', 'Lestari', 'Wijaya', 'Puspita', 'Santosa',
                'Wulandari', 'Pratama', 'Permata', 'Ramadhan', 'Gunawan', 'Hartono', 'Fauzan', 'Sutrisno',
                'Syahputra', 'Permadi', 'Hakim', 'Kurniawan', 'Maharani', 'Suryadi',
            ];
            $academicTitles = ['Guru Besar', 'Lektor Kepala', 'Lektor', 'Asisten Ahli', 'Tenaga Pengajar'];
            $degreesByDept = [
                'ti' => ['M.Kom.', 'M.T.', 'Ph.D.', 'M.Cs.'],
                'si' => ['M.Kom.', 'M.MSI.', 'M.T.I.'],
                'mi' => ['M.Kom.', 'M.T.', 'M.Cs.'],
                'mnj' => ['M.M.', 'M.B.A.', 'M.Sc.'],
                'akt' => ['M.Ak.', 'M.Si.', 'M.Ak., CPA.'],
                'ikm' => ['M.I.Kom.', 'M.A.', 'M.Si.'],
            ];

            $teacherUserPayloads = [];
            $teacherPlans = [];
            $lecturerSeq = 1;

            foreach ($lecturerDistribution as $deptCode => $quota) {
                $dept = $departments->get($deptCode);
                if (! $dept) {
                    continue;
                }

                $degrees = $degreesByDept[$deptCode];
                for ($i = 0; $i < $quota; $i++) {
                    $nidn = '041208'.str_pad((string) (8900 + $lecturerSeq), 4, '0', STR_PAD_LEFT);

                    if ($lecturerSeq === 1) {
                        $email = 'dosen@akadema.ac.id';
                        $name = 'Dr. Budi Santoso, M.Kom.';
                        $title = 'Lektor Kepala';
                    } else {
                        $fName = $lecturerFirstNames[($lecturerSeq - 1) % count($lecturerFirstNames)];
                        $lName = $lecturerLastNames[(($lecturerSeq * 3) + $i) % count($lecturerLastNames)];
                        $degree = $degrees[$lecturerSeq % count($degrees)];
                        $prefix = $lecturerSeq % 4 === 0 ? 'Dr. ' : '';
                        $name = "{$prefix}{$fName} {$lName}, {$degree}";
                        $emailSlug = strtolower("{$fName}.{$lName}.{$lecturerSeq}");
                        $email = "{$emailSlug}@akadema.ac.id";
                        $title = $academicTitles[$lecturerSeq % count($academicTitles)];
                    }

                    $teacherUserPayloads[] = [
                        'name' => $name,
                        'email' => $email,
                        'password' => $hashedPassword,
                        'email_verified_at' => $now,
                        'must_change_password' => false,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];

                    $teacherPlans[] = [
                        'dept_code' => $deptCode,
                        'faculty_id' => $dept->faculty_id,
                        'department_id' => $dept->id,
                        'email' => $email,
                        'teacher_number' => $nidn,
                        'academic_title' => $title,
                    ];

                    $lecturerSeq++;
                }
            }

            User::query()->upsert(
                $teacherUserPayloads,
                ['email'],
                ['name', 'password', 'email_verified_at', 'must_change_password', 'updated_at'],
            );

            $teacherUserIdsByEmail = User::query()
                ->whereIn('email', array_column($teacherPlans, 'email'))
                ->pluck('id', 'email');

            $teacherUpserts = [];
            foreach ($teacherPlans as $plan) {
                $userId = $teacherUserIdsByEmail->get($plan['email']);
                if (! $userId) {
                    continue;
                }

                $roleRows[] = [
                    'role_id' => $roleIds['Teacher'],
                    'model_type' => User::class,
                    'model_id' => $userId,
                ];

                $teacherUpserts[] = [
                    'user_id' => $userId,
                    'faculty_id' => $plan['faculty_id'],
                    'department_id' => $plan['department_id'],
                    'teacher_number' => $plan['teacher_number'],
                    'academic_title' => $plan['academic_title'],
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }

            Teachers::query()->upsert(
                $teacherUpserts,
                ['teacher_number'],
                ['user_id', 'faculty_id', 'department_id', 'academic_title', 'updated_at'],
            );

            $teacherModelsByNumber = Teachers::query()
                ->whereIn('teacher_number', array_column($teacherUpserts, 'teacher_number'))
                ->get()
                ->keyBy('teacher_number');

            $teachersByDept = [];
            foreach ($teacherPlans as $plan) {
                $teacher = $teacherModelsByNumber->get($plan['teacher_number']);
                if ($teacher) {
                    $teachersByDept[$plan['dept_code']][] = $teacher;
                }
            }

            // 5. 78 Mata Kuliah Realistis (Kurikulum Lengkap Sem 1–8) & Jadwal Kuliah Bebas Bentrok 3 Arah
            $courseCatalog = [
                'ti' => [
                    ['code' => 'TI101', 'name' => 'Algoritma dan Pemrograman', 'credit' => 4, 'semester' => 1],
                    ['code' => 'TI102', 'name' => 'Matematika Diskrit', 'credit' => 3, 'semester' => 1],
                    ['code' => 'TI103', 'name' => 'Organisasi dan Arsitektur Komputer', 'credit' => 3, 'semester' => 1],
                    ['code' => 'TI104', 'name' => 'Logika Informatika dan Himpunan', 'credit' => 3, 'semester' => 1],
                    ['code' => 'TI201', 'name' => 'Struktur Data dan Kompleksitas', 'credit' => 4, 'semester' => 2],
                    ['code' => 'TI202', 'name' => 'Sistem Operasi Modern', 'credit' => 3, 'semester' => 2],
                    ['code' => 'TI301', 'name' => 'Rekayasa Perangkat Lunak', 'credit' => 3, 'semester' => 3],
                    ['code' => 'TI302', 'name' => 'Jaringan Komputer & Cloud', 'credit' => 3, 'semester' => 3],
                    ['code' => 'TI303', 'name' => 'Basis Data Lanjut dan Optimasi Query', 'credit' => 4, 'semester' => 3],
                    ['code' => 'TI401', 'name' => 'Kecerdasan Buatan Terapan', 'credit' => 3, 'semester' => 5],
                    ['code' => 'TI402', 'name' => 'Pemrograman Web Full-Stack', 'credit' => 4, 'semester' => 4],
                    ['code' => 'TI501', 'name' => 'Arsitektur Sistem Terdistribusi', 'credit' => 3, 'semester' => 5],
                    ['code' => 'TI502', 'name' => 'Pembelajaran Mesin & Data Science', 'credit' => 3, 'semester' => 5],
                    ['code' => 'TI503', 'name' => 'Keamanan Siber & Kriptografi', 'credit' => 3, 'semester' => 5],
                    ['code' => 'TI701', 'name' => 'Komputasi Paralel & Big Data', 'credit' => 3, 'semester' => 7],
                    ['code' => 'TI702', 'name' => 'Etika Profesi & Technopreneurship', 'credit' => 2, 'semester' => 7],
                ],
                'si' => [
                    ['code' => 'SI101', 'name' => 'Pengantar Sistem Informasi Enterprise', 'credit' => 3, 'semester' => 1],
                    ['code' => 'SI102', 'name' => 'Proses Bisnis Digital', 'credit' => 3, 'semester' => 1],
                    ['code' => 'SI103', 'name' => 'Dasar Pemrograman Aplikasi Bisnis', 'credit' => 4, 'semester' => 1],
                    ['code' => 'SI201', 'name' => 'Basis Data dan Pemodelan Data', 'credit' => 4, 'semester' => 2],
                    ['code' => 'SI202', 'name' => 'Analisis dan Perancangan Sistem Informasi', 'credit' => 3, 'semester' => 2],
                    ['code' => 'SI301', 'name' => 'Tata Kelola Teknologi Informasi', 'credit' => 3, 'semester' => 3],
                    ['code' => 'SI302', 'name' => 'Pemrograman Web Enterprise', 'credit' => 4, 'semester' => 3],
                    ['code' => 'SI401', 'name' => 'Enterprise Resource Planning (ERP)', 'credit' => 3, 'semester' => 4],
                    ['code' => 'SI501', 'name' => 'Manajemen Proyek Sistem Informasi', 'credit' => 3, 'semester' => 5],
                    ['code' => 'SI502', 'name' => 'Audit & Keamanan Sistem Informasi', 'credit' => 3, 'semester' => 5],
                    ['code' => 'SI601', 'name' => 'Business Intelligence & Analitika Data', 'credit' => 3, 'semester' => 6],
                    ['code' => 'SI602', 'name' => 'Manajemen Layanan TI (ITSM)', 'credit' => 3, 'semester' => 6],
                    ['code' => 'SI701', 'name' => 'E-Business & Strategi Transformasi Digital', 'credit' => 3, 'semester' => 7],
                    ['code' => 'SI702', 'name' => 'Metodologi Penelitian Sistem Informasi', 'credit' => 2, 'semester' => 7],
                ],
                'mi' => [
                    ['code' => 'MI101', 'name' => 'Pemrograman Web Praktis', 'credit' => 4, 'semester' => 1],
                    ['code' => 'MI102', 'name' => 'Desain Antarmuka Pengguna (UI/UX)', 'credit' => 3, 'semester' => 1],
                    ['code' => 'MI103', 'name' => 'Logika Algoritma dan Praktikum', 'credit' => 3, 'semester' => 1],
                    ['code' => 'MI201', 'name' => 'Basis Data Relasional Terapan', 'credit' => 4, 'semester' => 2],
                    ['code' => 'MI202', 'name' => 'Sistem Operasi & Administrasi Server', 'credit' => 3, 'semester' => 2],
                    ['code' => 'MI301', 'name' => 'Pengembangan Aplikasi Mobile', 'credit' => 4, 'semester' => 3],
                    ['code' => 'MI302', 'name' => 'Pemrograman Berorientasi Objek Lanjut', 'credit' => 3, 'semester' => 3],
                    ['code' => 'MI401', 'name' => 'Keamanan Aplikasi Web & API', 'credit' => 3, 'semester' => 4],
                    ['code' => 'MI501', 'name' => 'Integrasi API & DevOps Dasar', 'credit' => 3, 'semester' => 5],
                    ['code' => 'MI502', 'name' => 'Proyek Sistem Informasi Terapan', 'credit' => 4, 'semester' => 5],
                    ['code' => 'MI701', 'name' => 'Kewirausahaan Digital & Freelancing', 'credit' => 2, 'semester' => 7],
                    ['code' => 'MI702', 'name' => 'Komputasi Awan Praktis', 'credit' => 3, 'semester' => 7],
                ],
                'mnj' => [
                    ['code' => 'MNJ101', 'name' => 'Pengantar Manajemen & Bisnis Digital', 'credit' => 3, 'semester' => 1],
                    ['code' => 'MNJ102', 'name' => 'Ekonomi Mikro Terapan', 'credit' => 3, 'semester' => 1],
                    ['code' => 'MNJ103', 'name' => 'Matematika Ekonomi dan Bisnis', 'credit' => 3, 'semester' => 1],
                    ['code' => 'MNJ201', 'name' => 'Ekonomi Makro & Kebijakan Moneter', 'credit' => 3, 'semester' => 2],
                    ['code' => 'MNJ202', 'name' => 'Akuntansi Manajerial', 'credit' => 3, 'semester' => 2],
                    ['code' => 'MNJ301', 'name' => 'Pemasaran Digital & Analitika', 'credit' => 3, 'semester' => 3],
                    ['code' => 'MNJ302', 'name' => 'Statistika Bisnis & Riset Pasar', 'credit' => 3, 'semester' => 3],
                    ['code' => 'MNJ401', 'name' => 'Manajemen Sumber Daya Manusia Modern', 'credit' => 3, 'semester' => 4],
                    ['code' => 'MNJ501', 'name' => 'Manajemen Operasional & Rantai Pasok', 'credit' => 3, 'semester' => 5],
                    ['code' => 'MNJ502', 'name' => 'Manajemen Keuangan Korporasi', 'credit' => 3, 'semester' => 5],
                    ['code' => 'MNJ701', 'name' => 'Strategi Bisnis & Inovasi Model Bisnis', 'credit' => 3, 'semester' => 7],
                    ['code' => 'MNJ702', 'name' => 'Analisis Kelayakan Investasi Bisnis', 'credit' => 3, 'semester' => 7],
                ],
                'akt' => [
                    ['code' => 'AKT101', 'name' => 'Pengantar Akuntansi Keuangan', 'credit' => 3, 'semester' => 1],
                    ['code' => 'AKT102', 'name' => 'Perpajakan Indonesia', 'credit' => 3, 'semester' => 1],
                    ['code' => 'AKT103', 'name' => 'Hukum Bisnis & Etika Profesi Akuntan', 'credit' => 3, 'semester' => 1],
                    ['code' => 'AKT201', 'name' => 'Akuntansi Keuangan Menengah I', 'credit' => 3, 'semester' => 2],
                    ['code' => 'AKT202', 'name' => 'Akuntansi Biaya dan Penganggaran', 'credit' => 3, 'semester' => 2],
                    ['code' => 'AKT301', 'name' => 'Audit Sistem Informasi Akuntansi', 'credit' => 3, 'semester' => 3],
                    ['code' => 'AKT302', 'name' => 'Sistem Informasi Akuntansi Terintegrasi', 'credit' => 3, 'semester' => 3],
                    ['code' => 'AKT401', 'name' => 'Akuntansi Keuangan Menengah II', 'credit' => 3, 'semester' => 4],
                    ['code' => 'AKT501', 'name' => 'Akuntansi Manajemen Strategis', 'credit' => 3, 'semester' => 5],
                    ['code' => 'AKT502', 'name' => 'Akuntansi Sektor Publik & Pemerintahan', 'credit' => 3, 'semester' => 5],
                    ['code' => 'AKT701', 'name' => 'Auditing & Assurance Profesional', 'credit' => 3, 'semester' => 7],
                    ['code' => 'AKT702', 'name' => 'Analisis Laporan Keuangan & Pasar Modal', 'credit' => 3, 'semester' => 7],
                ],
                'ikm' => [
                    ['code' => 'IKM101', 'name' => 'Teori Komunikasi & Media Baru', 'credit' => 3, 'semester' => 1],
                    ['code' => 'IKM102', 'name' => 'Penulisan Jurnalistik Digital', 'credit' => 3, 'semester' => 1],
                    ['code' => 'IKM103', 'name' => 'Pengantar Ilmu Komunikasi Massa', 'credit' => 3, 'semester' => 1],
                    ['code' => 'IKM201', 'name' => 'Komunikasi Antarpribadi dan Organisasi', 'credit' => 3, 'semester' => 2],
                    ['code' => 'IKM202', 'name' => 'Fotografi & Sinematografi Dasar', 'credit' => 3, 'semester' => 2],
                    ['code' => 'IKM301', 'name' => 'Strategi Hubungan Masyarakat (PR)', 'credit' => 3, 'semester' => 3],
                    ['code' => 'IKM302', 'name' => 'Periklanan & Manajemen Merek', 'credit' => 3, 'semester' => 3],
                    ['code' => 'IKM401', 'name' => 'Komunikasi Pemasaran Terpadu', 'credit' => 3, 'semester' => 4],
                    ['code' => 'IKM501', 'name' => 'Produksi Konten Multiplatform', 'credit' => 3, 'semester' => 5],
                    ['code' => 'IKM502', 'name' => 'Hukum dan Etika Media Digital', 'credit' => 3, 'semester' => 5],
                    ['code' => 'IKM701', 'name' => 'Riset Komunikasi & Analisis Opini Publik', 'credit' => 3, 'semester' => 7],
                    ['code' => 'IKM702', 'name' => 'Komunikasi Krisis & Reputasi Korporat', 'credit' => 3, 'semester' => 7],
                ],
            ];

            $days = [
                ScheduleDay::SENIN->value,
                ScheduleDay::SELASA->value,
                ScheduleDay::RABU->value,
                ScheduleDay::KAMIS->value,
                ScheduleDay::JUMAT->value,
                ScheduleDay::SABTU->value,
            ];
            $timeSlots = [
                ['07:30', '09:30'],
                ['09:45', '11:45'],
                ['13:00', '15:00'],
                ['15:15', '17:15'],
                ['18:30', '20:30'],
            ];

            $schedulesByDept = [];
            $schedulesByClassroom = [];
            $schedulesByDeptSemester = [];
            $coursesByDept = [];

            // Pelacak slot terpakai agar jadwal dijamin bebas bentrok 3 arah (dosen, kelas, ruangan)
            $usedTeacherSlot = [];
            $usedClassSlot = [];
            $usedRoomSlot = [];
            $allocateScheduleSlot = static function (int $teacherId, int $classroomId, int $seedOffset, bool $online = false) use (
                $days,
                $timeSlots,
                &$usedTeacherSlot,
                &$usedClassSlot,
                &$usedRoomSlot,
            ): array {
                $totalCombos = count($days) * count($timeSlots);

                for ($attempt = 0; $attempt < $totalCombos * 2; $attempt++) {
                    $idx = ($seedOffset + $attempt) % $totalCombos;
                    $day = $days[intdiv($idx, count($timeSlots))];
                    $slot = $timeSlots[$idx % count($timeSlots)];
                    $slotKey = "{$day}|{$slot[0]}";

                    if (isset($usedTeacherSlot["{$teacherId}|{$slotKey}"]) || isset($usedClassSlot["{$classroomId}|{$slotKey}"])) {
                        continue;
                    }

                    $room = 'Daring';
                    if (! $online) {
                        $building = $attempt % 2 === 0 ? 'Gedung A' : 'Gedung B';
                        $roomNum = 101 + (($seedOffset + $attempt) % 24);
                        $candidateRoom = "{$building} - R.{$roomNum}";

                        while (isset($usedRoomSlot["{$candidateRoom}|{$slotKey}"])) {
                            $roomNum++;
                            $candidateRoom = "{$building} - R.{$roomNum}";
                        }
                        $room = $candidateRoom;
                        $usedRoomSlot["{$room}|{$slotKey}"] = true;
                    }

                    $usedTeacherSlot["{$teacherId}|{$slotKey}"] = true;
                    $usedClassSlot["{$classroomId}|{$slotKey}"] = true;

                    return [$day, $slot[0], $slot[1], $room];
                }

                // Fallback aman dengan slot paling longgar
                return [$days[5], '18:30', '20:30', 'Daring'];
            };

            $slotSeed = 0;
            foreach ($courseCatalog as $deptCode => $courseList) {
                $dept = $departments->get($deptCode);
                $deptTeachers = $teachersByDept[$deptCode] ?? [];
                $deptLevels = $classroomsByDeptLevel[$deptCode] ?? [];

                if (! $dept || $deptTeachers === [] || $deptLevels === []) {
                    continue;
                }

                // Round-robin ketat agar 100% dari 50 dosen memiliki minimal 1 jadwal kuliah
                $teacherCursor = 0;
                $nextDeptTeacher = static function () use ($deptTeachers, &$teacherCursor) {
                    $teacher = $deptTeachers[$teacherCursor % count($deptTeachers)];
                    $teacherCursor++;

                    return $teacher;
                };

                foreach ($courseList as $idx => $cSpec) {
                    $assignedTeacher = $nextDeptTeacher();
                    $course = Course::query()->updateOrCreate(
                        ['code' => $cSpec['code']],
                        [
                            'faculty_id' => $dept->faculty_id,
                            'department_id' => $dept->id,
                            'teacher_id' => $assignedTeacher->id,
                            'academic_year_id' => $activeYear->id,
                            'name' => $cSpec['name'],
                            'credit' => $cSpec['credit'],
                            'semester' => $cSpec['semester'],
                        ],
                    );
                    $coursesByDept[$deptCode][] = $course;

                    $level = match (true) {
                        $cSpec['semester'] >= 7 => 7,
                        $cSpec['semester'] >= 5 => 5,
                        $cSpec['semester'] >= 3 => 3,
                        default => 1,
                    };
                    $levelClassrooms = $deptLevels[$level] ?? ($classroomsByDept[$deptCode] ?? []);
                    $classroom = $levelClassrooms[0];

                    [$day, $startTime, $endTime, $room] = $allocateScheduleSlot(
                        $assignedTeacher->id,
                        $classroom->id,
                        $slotSeed++,
                        $cSpec['semester'] >= 7 && $idx % 2 === 1,
                    );

                    $schedule = Schedule::query()->updateOrCreate(
                        [
                            'academic_year_id' => $activeYear->id,
                            'course_id' => $course->id,
                            'classroom_id' => $classroom->id,
                        ],
                        [
                            'faculty_id' => $dept->faculty_id,
                            'department_id' => $dept->id,
                            'teacher_id' => $assignedTeacher->id,
                            'room' => $room,
                            'day_of_week' => $day,
                            'start_time' => $startTime,
                            'end_time' => $endTime,
                            'quota' => 50,
                        ],
                    );

                    $schedulesByDept[$deptCode][] = $schedule;
                    $schedulesByClassroom[$classroom->id][] = $schedule;
                    $schedulesByDeptSemester[$deptCode][$level][] = $schedule;

                    // Tambah kelas paralel untuk prodi besar (TI & SI) pada kelas B (1B & 3B)
                    if (in_array($deptCode, ['ti', 'si'], true) && count($levelClassrooms) > 1) {
                        $parallelClassroom = $levelClassrooms[1];
                        $parallelTeacher = $nextDeptTeacher();

                        [$pDay, $pStart, $pEnd, $pRoom] = $allocateScheduleSlot(
                            $parallelTeacher->id,
                            $parallelClassroom->id,
                            $slotSeed++,
                            false,
                        );

                        $parallelSchedule = Schedule::query()->updateOrCreate(
                            [
                                'academic_year_id' => $activeYear->id,
                                'course_id' => $course->id,
                                'classroom_id' => $parallelClassroom->id,
                            ],
                            [
                                'faculty_id' => $dept->faculty_id,
                                'department_id' => $dept->id,
                                'teacher_id' => $parallelTeacher->id,
                                'room' => $pRoom,
                                'day_of_week' => $pDay,
                                'start_time' => $pStart,
                                'end_time' => $pEnd,
                                'quota' => 50,
                            ],
                        );

                        $schedulesByDept[$deptCode][] = $parallelSchedule;
                        $schedulesByClassroom[$parallelClassroom->id][] = $parallelSchedule;
                        $schedulesByDeptSemester[$deptCode][$level][] = $parallelSchedule;
                    }
                }
            }

            // 6. 900 Mahasiswa Realistis Lintas 6 Prodi (Bulk Upsert agar Cepat & Idempoten)
            $firstNames = [
                'Aditya', 'Aisyah', 'Bagus', 'Bunga', 'Cahya', 'Citra', 'Daffa', 'Desi',
                'Eko', 'Elsa', 'Farhan', 'Fitri', 'Gilang', 'Gita', 'Hafizh', 'Hana',
                'Ilham', 'Indah', 'Joko', 'Kartika', 'Luthfi', 'Mawar', 'Naufal', 'Nisa',
                'Oka', 'Putri', 'Rafi', 'Rahma', 'Satria', 'Sinta', 'Taufik', 'Tiara',
                'Umar', 'Vina', 'Wahyu', 'Wulan', 'Yoga', 'Yuni', 'Zaki', 'Zahra',
                'Alif', 'Amalia', 'Bayu', 'Cantika', 'Danang', 'Elisa', 'Fikri', 'Ghina',
            ];
            $lastNames = [
                'Pratama', 'Wijaya', 'Saputra', 'Kusuma', 'Permadi', 'Hidayat', 'Nugroho',
                'Santoso', 'Ramadhan', 'Lestari', 'Puspita', 'Sari', 'Wulandari', 'Utama',
                'Kurniawan', 'Maharani', 'Gunawan', 'Hartono', 'Setiawan', 'Fauzan',
                'Maulana', 'Anggraini', 'Purnomo', 'Hakim', 'Subagio', 'Syahputra', 'Dewi', 'Pangestu',
            ];

            $deptPlan = [
                ['code' => 'ti', 'count' => 240],
                ['code' => 'si', 'count' => 180],
                ['code' => 'mi', 'count' => 120],
                ['code' => 'mnj', 'count' => 140],
                ['code' => 'akt', 'count' => 110],
                ['code' => 'ikm', 'count' => 110],
            ];

            $studentUserPayloads = [];
            $studentPlans = [];
            $seq = 1;

            foreach ($deptPlan as $entry) {
                $deptCode = $entry['code'];
                $dept = $departments->get($deptCode);
                $deptClassrooms = $classroomsByDept[$deptCode] ?? [];
                $deptLevels = $classroomsByDeptLevel[$deptCode] ?? [];
                if (! $dept || $deptClassrooms === [] || $deptLevels === []) {
                    continue;
                }

                $batchByLevel = [1 => 2026, 3 => 2025, 5 => 2024, 7 => 2023];
                $availableLevels = [1, 3, 5, 7];

                for ($k = 0; $k < $entry['count']; $k++) {
                    $nim = (string) (2026010000 + $seq);

                    if ($seq === 1) {
                        $fullName = 'Nadia Putri Pratama';
                        $email = 'mahasiswa@akadema.ac.id';
                        $status = StudentStatus::ACTIVE->value;
                        $batch = 2026;
                        $semester = 1;
                        $classroom = $deptLevels[1][0];
                        $feeGroup = $feeGroups->get(1) ?? $feeGroups->first();
                    } else {
                        $firstName = $firstNames[($seq * 3 + $k) % count($firstNames)];
                        $lastName = $lastNames[($seq * 5 + $k) % count($lastNames)];
                        $fullName = "{$firstName} {$lastName}";
                        $emailSlug = strtolower("{$firstName}.{$lastName}.{$seq}");
                        $email = "{$emailSlug}@student.akadema.ac.id";

                        // Distribusikan status secara merata di SETIAP prodi & kelas (85% Aktif, 5% Cuti, 5% Lulus, 5% Non-Aktif)
                        $modStatus = $k % 20;
                        $status = match (true) {
                            $modStatus <= 16 => StudentStatus::ACTIVE->value,
                            $modStatus === 17 => StudentStatus::LEAVE->value,
                            $modStatus === 18 => StudentStatus::GRADUATED->value,
                            default => StudentStatus::NON_ACTIVE->value,
                        };

                        if ($status === StudentStatus::GRADUATED->value) {
                            $semester = 7;
                            $batch = 2022;
                        } else {
                            $semester = $availableLevels[$k % count($availableLevels)];
                            $batch = $batchByLevel[$semester];
                        }

                        $levelRooms = $deptLevels[$semester] ?? $deptClassrooms;
                        // Bagi mahasiswa semester 1 & 3 di TI/SI merata ke kelas A & B
                        $classroom = $levelRooms[intdiv($k, count($availableLevels)) % count($levelRooms)];
                        $feeGroup = $feeGroups[$seq % $feeGroups->count()];
                    }

                    $studentUserPayloads[] = [
                        'name' => $fullName,
                        'email' => $email,
                        'password' => $hashedPassword,
                        'email_verified_at' => $now,
                        'must_change_password' => false,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];

                    $studentPlans[] = [
                        'seq' => $seq,
                        'dept_code' => $deptCode,
                        'email' => $email,
                        'student_number' => $nim,
                        'faculty_id' => $dept->faculty_id,
                        'department_id' => $dept->id,
                        'classroom_id' => $classroom->id,
                        'fee_group_id' => $feeGroup->id,
                        'fee_amount' => (int) $feeGroup->amount,
                        'semester' => $semester,
                        'batch' => $batch,
                        'status' => $status,
                    ];

                    $seq++;
                }
            }

            foreach (array_chunk($studentUserPayloads, 250) as $chunk) {
                User::query()->upsert(
                    $chunk,
                    ['email'],
                    ['name', 'password', 'email_verified_at', 'must_change_password', 'updated_at'],
                );
            }

            $studentUserIdsByEmail = User::query()
                ->whereIn('email', array_column($studentPlans, 'email'))
                ->pluck('id', 'email');

            $studentUpserts = [];
            foreach ($studentPlans as $plan) {
                $userId = $studentUserIdsByEmail->get($plan['email']);
                if (! $userId) {
                    continue;
                }

                $roleRows[] = [
                    'role_id' => $roleIds['Student'],
                    'model_type' => User::class,
                    'model_id' => $userId,
                ];

                $studentUpserts[] = [
                    'user_id' => $userId,
                    'faculty_id' => $plan['faculty_id'],
                    'department_id' => $plan['department_id'],
                    'classroom_id' => $plan['classroom_id'],
                    'fee_group_id' => $plan['fee_group_id'],
                    'student_number' => $plan['student_number'],
                    'semester' => $plan['semester'],
                    'batch' => $plan['batch'],
                    'status' => $plan['status'],
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }

            foreach (array_chunk($roleRows, 500) as $chunk) {
                DB::table('model_has_roles')->insertOrIgnore($chunk);
            }

            foreach (array_chunk($studentUpserts, 250) as $chunk) {
                Student::query()->upsert(
                    $chunk,
                    ['student_number'],
                    ['user_id', 'faculty_id', 'department_id', 'classroom_id', 'fee_group_id', 'semester', 'batch', 'status', 'updated_at'],
                );
            }

            $studentModelsByNim = Student::query()
                ->whereIn('student_number', array_column($studentPlans, 'student_number'))
                ->get()
                ->keyBy('student_number');

            // 7. Tagihan UKT, Cicilan, Pengajuan KRS, Presensi, Nilai Draft & KHS (Bulk Insert Idempoten)
            $operatorTiUserId = User::query()->where('email', 'operator@akadema.ac.id')->value('id');

            $existingFeeKeys = DB::table('fees')
                ->whereIn('academic_year_id', [$activeYear->id, $previousYear->id])
                ->get(['student_id', 'academic_year_id', 'semester'])
                ->mapWithKeys(fn ($row) => ["{$row->student_id}|{$row->academic_year_id}|{$row->semester}" => true]);

            $existingStudyPlanKeys = DB::table('study_plans')
                ->where('academic_year_id', $activeYear->id)
                ->get(['student_id', 'academic_year_id', 'semester'])
                ->mapWithKeys(fn ($row) => ["{$row->student_id}|{$row->academic_year_id}|{$row->semester}" => true]);

            $existingStudyResultKeys = DB::table('study_results')
                ->where('academic_year_id', $previousYear->id)
                ->get(['student_id', 'academic_year_id'])
                ->mapWithKeys(fn ($row) => ["{$row->student_id}|{$row->academic_year_id}" => true]);

            $feeInsertRows = [];
            $studyPlanInsertRows = [];
            $studyResultInsertRows = [];

            $activePlansMeta = [];
            $activeIndex = 0;

            foreach ($studentPlans as $plan) {
                if ($plan['status'] !== StudentStatus::ACTIVE->value) {
                    continue;
                }

                $student = $studentModelsByNim->get($plan['student_number']);
                if (! $student) {
                    continue;
                }

                $activeIndex++;
                $totalAmount = $plan['fee_amount'] ?: 3000000;

                // ~56% Lunas, ~28% Dicicil, ~16% Belum Bayar
                $paidRatioMod = $activeIndex % 25;
                if ($paidRatioMod <= 13) {
                    $paidAmount = $totalAmount;
                    $invoiceStatus = FeeInvoiceStatus::PAID->value;
                } elseif ($paidRatioMod <= 20) {
                    $paidAmount = (int) ceil($totalAmount * 0.5);
                    $invoiceStatus = FeeInvoiceStatus::PARTIAL->value;
                } else {
                    $paidAmount = 0;
                    $invoiceStatus = FeeInvoiceStatus::UNPAID->value;
                }

                // Pastikan demo student #1 selalu Lunas & KRS Approve
                if ($plan['seq'] === 1) {
                    $paidAmount = $totalAmount;
                    $invoiceStatus = FeeInvoiceStatus::PAID->value;
                }

                $activeFeeKey = "{$student->id}|{$activeYear->id}|{$plan['semester']}";
                if (! $existingFeeKeys->has($activeFeeKey)) {
                    $feeInsertRows[] = [
                        'fee_code' => 'UKT-26-'.str_pad((string) $student->id, 4, '0', STR_PAD_LEFT).'-S'.$plan['semester'],
                        'student_id' => $student->id,
                        'fee_group_id' => $plan['fee_group_id'],
                        'academic_year_id' => $activeYear->id,
                        'semester' => $plan['semester'],
                        'total_amount' => $totalAmount,
                        'paid_amount' => $paidAmount,
                        'remaining_amount' => max(0, $totalAmount - $paidAmount),
                        'status' => $invoiceStatus,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }

                $activePlansMeta[$student->id] = [
                    'active_index' => $activeIndex,
                    'seq' => $plan['seq'],
                    'dept_code' => $plan['dept_code'],
                    'classroom_id' => $plan['classroom_id'],
                    'semester' => $plan['semester'],
                    'total_amount' => $totalAmount,
                    'paid_amount' => $paidAmount,
                    'invoice_status' => $invoiceStatus,
                ];

                if ($paidAmount > 0 && ! empty($schedulesByDept[$plan['dept_code']])) {
                    $krsStatus = match (true) {
                        $plan['seq'] === 1 => StudyPlanStatus::APPROVED->value,
                        $activeIndex % 10 <= 6 => StudyPlanStatus::APPROVED->value,
                        $activeIndex % 10 <= 8 => StudyPlanStatus::PENDING->value,
                        default => StudyPlanStatus::REJECT->value,
                    };

                    $activePlansMeta[$student->id]['krs_status'] = $krsStatus;

                    $spKey = "{$student->id}|{$activeYear->id}|{$plan['semester']}";
                    if (! $existingStudyPlanKeys->has($spKey)) {
                        $studyPlanInsertRows[] = [
                            'student_id' => $student->id,
                            'academic_year_id' => $activeYear->id,
                            'semester' => $plan['semester'],
                            'status' => $krsStatus,
                            'notes' => $krsStatus === StudyPlanStatus::REJECT->value
                                ? 'Mohon sesuaikan pilihan jadwal kelas paralel dengan angkatan Anda.'
                                : null,
                            'reviewed_by' => $krsStatus !== StudyPlanStatus::PENDING->value ? $operatorTiUserId : null,
                            'reviewed_at' => $krsStatus !== StudyPlanStatus::PENDING->value ? $now->copy()->subDay() : null,
                            'created_at' => $now,
                            'updated_at' => $now,
                        ];
                    }
                }

                // Tagihan & KHS semester lalu untuk mahasiswa semester >= 3
                $deptCourses = $coursesByDept[$plan['dept_code']] ?? [];
                if ($plan['semester'] >= 3 && count($deptCourses) >= 2) {
                    $pastSemester = $plan['semester'] - 1;
                    $pastFeePaid = $activeIndex % 6 !== 0;
                    $pastFeeKey = "{$student->id}|{$previousYear->id}|{$pastSemester}";

                    if (! $existingFeeKeys->has($pastFeeKey)) {
                        $feeInsertRows[] = [
                            'fee_code' => 'UKT-25-'.str_pad((string) $student->id, 4, '0', STR_PAD_LEFT).'-S'.$pastSemester,
                            'student_id' => $student->id,
                            'fee_group_id' => $plan['fee_group_id'],
                            'academic_year_id' => $previousYear->id,
                            'semester' => $pastSemester,
                            'total_amount' => $totalAmount,
                            'paid_amount' => $pastFeePaid ? $totalAmount : (int) ceil($totalAmount * 0.5),
                            'remaining_amount' => $pastFeePaid ? 0 : (int) floor($totalAmount * 0.5),
                            'status' => $pastFeePaid ? FeeInvoiceStatus::PAID->value : FeeInvoiceStatus::PARTIAL->value,
                            'created_at' => $now,
                            'updated_at' => $now,
                        ];
                    }

                    $srKey = "{$student->id}|{$previousYear->id}";
                    if (! $existingStudyResultKeys->has($srKey)) {
                        $scoreSets = [
                            ['score' => 91.5, 'letter' => 'A', 'weight' => 4.00],
                            ['score' => 86.0, 'letter' => 'A-', 'weight' => 3.75],
                            ['score' => 81.5, 'letter' => 'B+', 'weight' => 3.50],
                        ];
                        $sumCredits = 0;
                        $sumQuality = 0.0;
                        foreach (array_slice($deptCourses, 0, 3) as $cIdx => $pastCourse) {
                            $pick = $scoreSets[($activeIndex + $cIdx) % 3];
                            $sumCredits += (int) $pastCourse->credit;
                            $sumQuality += (int) $pastCourse->credit * $pick['weight'];
                        }

                        $studyResultInsertRows[] = [
                            'student_id' => $student->id,
                            'academic_year_id' => $previousYear->id,
                            'semester' => $pastSemester,
                            'gpa' => $sumCredits > 0 ? round($sumQuality / $sumCredits, 2) : 3.50,
                            'created_at' => $now,
                            'updated_at' => $now,
                        ];
                    }
                }
            }

            foreach (array_chunk($feeInsertRows, 300) as $chunk) {
                DB::table('fees')->insert($chunk);
            }

            // Cicilan UKT untuk tagihan semester aktif
            $activeFees = DB::table('fees')
                ->where('academic_year_id', $activeYear->id)
                ->where('paid_amount', '>', 0)
                ->get(['id', 'student_id', 'total_amount', 'paid_amount', 'status']);

            $installmentRows = [];
            foreach ($activeFees as $feeRow) {
                $meta = $activePlansMeta[$feeRow->student_id] ?? null;
                $idx = $meta['active_index'] ?? $feeRow->id;

                $installmentRows[] = [
                    'fee_id' => $feeRow->id,
                    'installment_number' => 1,
                    'order_id' => "DEMO-ORD-{$feeRow->id}-T1",
                    'amount' => $feeRow->paid_amount,
                    'status' => FeeStatus::SUCCESS->value,
                    'payment_method' => $idx % 3 === 0 ? 'manual' : 'qris',
                    'snap_token' => null,
                    'paid_at' => $now->copy()->subDays(($idx % 12) + 1),
                    'verified_by' => $idx % 3 === 0 ? $operatorTiUserId : null,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];

                if ($feeRow->status === FeeInvoiceStatus::PARTIAL->value && $idx % 3 === 1) {
                    $installmentRows[] = [
                        'fee_id' => $feeRow->id,
                        'installment_number' => 2,
                        'order_id' => "DEMO-ORD-{$feeRow->id}-T2",
                        'amount' => max(1, (int) $feeRow->total_amount - (int) $feeRow->paid_amount),
                        'status' => FeeStatus::PENDING->value,
                        'payment_method' => 'midtrans',
                        'snap_token' => null,
                        'paid_at' => null,
                        'verified_by' => null,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }
            }

            foreach (array_chunk($installmentRows, 300) as $chunk) {
                DB::table('fee_installments')->insertOrIgnore($chunk);
            }

            // Pivot Jadwal KRS + Presensi + Nilai Draft
            foreach (array_chunk($studyPlanInsertRows, 300) as $chunk) {
                DB::table('study_plans')->insert($chunk);
            }

            $activeStudyPlans = DB::table('study_plans')
                ->where('academic_year_id', $activeYear->id)
                ->get(['id', 'student_id', 'status']);

            $existingPivotKeys = DB::table('study_plan_schedule')
                ->whereIn('study_plan_id', $activeStudyPlans->pluck('id')->all())
                ->get(['study_plan_id', 'schedule_id'])
                ->mapWithKeys(fn ($row) => ["{$row->study_plan_id}|{$row->schedule_id}" => true]);

            $existingAttendanceKeys = DB::table('attendances')
                ->where('academic_year_id', $activeYear->id)
                ->get(['schedule_id', 'student_id', 'section'])
                ->mapWithKeys(fn ($row) => ["{$row->schedule_id}|{$row->student_id}|{$row->section}" => true]);

            $existingGradeKeys = DB::table('grades')
                ->where('academic_year_id', $activeYear->id)
                ->get(['schedule_id', 'student_id', 'category', 'section'])
                ->mapWithKeys(fn ($row) => ["{$row->schedule_id}|{$row->student_id}|{$row->category}|{$row->section}" => true]);

            $pivotRows = [];
            $attendanceRows = [];
            $gradeRows = [];
            $inClassCounter = [];

            foreach ($activeStudyPlans as $spRow) {
                $meta = $activePlansMeta[$spRow->student_id] ?? null;
                if (! $meta) {
                    continue;
                }

                $deptSchedules = $schedulesByDept[$meta['dept_code']] ?? [];
                if ($deptSchedules === []) {
                    continue;
                }

                // Prioritaskan jadwal kelas mahasiswa sendiri dengan rotasi melingkar agar SEMUA jadwal terisi merata
                $classroomId = $meta['classroom_id'];
                $classSchedules = $schedulesByClassroom[$classroomId] ?? [];
                $inClassIdx = $inClassCounter[$classroomId] ?? 0;
                $inClassCounter[$classroomId] = $inClassIdx + 1;

                $rotatedClassSchedules = [];
                if ($classSchedules !== []) {
                    $cCount = count($classSchedules);
                    for ($offset = 0; $offset < $cCount; $offset++) {
                        $rotatedClassSchedules[] = $classSchedules[($inClassIdx + $offset) % $cCount];
                    }
                }

                $levelSchedules = $schedulesByDeptSemester[$meta['dept_code']][$meta['semester']] ?? [];
                $candidatePool = array_merge($rotatedClassSchedules, $levelSchedules, $deptSchedules);

                $chosenSchedules = [];
                $seenCourseIds = [];
                foreach ($candidatePool as $candidate) {
                    if (isset($seenCourseIds[$candidate->course_id])) {
                        continue;
                    }
                    $chosenSchedules[] = $candidate;
                    $seenCourseIds[$candidate->course_id] = true;

                    if (count($chosenSchedules) >= 4) {
                        break;
                    }
                }

                if ($chosenSchedules === []) {
                    continue;
                }
                foreach ($chosenSchedules as $sch) {
                    $pk = "{$spRow->id}|{$sch->id}";
                    if (! $existingPivotKeys->has($pk)) {
                        $pivotRows[] = [
                            'study_plan_id' => $spRow->id,
                            'schedule_id' => $sch->id,
                        ];
                        $existingPivotKeys->put($pk, true);
                    }
                }

                // Presensi & Nilai Draft untuk semua KRS Approve lintas seluruh 6 Prodi
                if ($spRow->status === StudyPlanStatus::APPROVED->value) {
                    $activeIdx = $meta['active_index'];
                    $attendanceTargets = array_slice($chosenSchedules, 0, min(2, count($chosenSchedules)));

                    foreach ($attendanceTargets as $targetSchedule) {
                        for ($section = 1; $section <= 4; $section++) {
                            $attKey = "{$targetSchedule->id}|{$spRow->student_id}|{$section}";
                            if (! $existingAttendanceKeys->has($attKey)) {
                                $attendanceRows[] = [
                                    'academic_year_id' => $activeYear->id,
                                    'schedule_id' => $targetSchedule->id,
                                    'course_id' => $targetSchedule->course_id,
                                    'student_id' => $spRow->student_id,
                                    'classroom_id' => $targetSchedule->classroom_id,
                                    'section' => $section,
                                    'status' => ($activeIdx + $section) % 8 !== 0,
                                    'created_at' => $now,
                                    'updated_at' => $now,
                                ];
                                $existingAttendanceKeys->put($attKey, true);
                            }
                        }

                        foreach ([
                            ['category' => 'Tugas', 'score' => 75 + (($activeIdx * 3) % 23)],
                            ['category' => 'UTS', 'score' => 72 + (($activeIdx * 5) % 26)],
                        ] as $gSpec) {
                            $gKey = "{$targetSchedule->id}|{$spRow->student_id}|{$gSpec['category']}|1";
                            if (! $existingGradeKeys->has($gKey)) {
                                $gradeRows[] = [
                                    'academic_year_id' => $activeYear->id,
                                    'schedule_id' => $targetSchedule->id,
                                    'course_id' => $targetSchedule->course_id,
                                    'student_id' => $spRow->student_id,
                                    'classroom_id' => $targetSchedule->classroom_id,
                                    'category' => $gSpec['category'],
                                    'section' => 1,
                                    'grade' => $gSpec['score'],
                                    'is_locked' => false,
                                    'created_at' => $now,
                                    'updated_at' => $now,
                                ];
                                $existingGradeKeys->put($gKey, true);
                            }
                        }
                    }
                }
            }

            foreach (array_chunk($pivotRows, 400) as $chunk) {
                DB::table('study_plan_schedule')->insert($chunk);
            }

            // Sesuaikan kuota setiap jadwal agar selalu realistis dan tidak pernah di bawah jumlah peserta KRS Approve
            $approvedCountsBySchedule = DB::table('study_plan_schedule')
                ->join('study_plans', 'study_plans.id', '=', 'study_plan_schedule.study_plan_id')
                ->where('study_plans.academic_year_id', $activeYear->id)
                ->where('study_plans.status', StudyPlanStatus::APPROVED->value)
                ->select('study_plan_schedule.schedule_id', DB::raw('COUNT(*) as total'))
                ->groupBy('study_plan_schedule.schedule_id')
                ->pluck('total', 'schedule_id');

            foreach ($approvedCountsBySchedule as $schId => $approvedTotal) {
                $targetQuota = max(35, (int) (ceil(((int) $approvedTotal + 8) / 5) * 5));
                Schedule::query()->whereKey($schId)->update(['quota' => $targetQuota]);
            }

            foreach (array_chunk($attendanceRows, 400) as $chunk) {
                DB::table('attendances')->insert($chunk);
            }

            foreach (array_chunk($gradeRows, 400) as $chunk) {
                DB::table('grades')->insert($chunk);
            }

            // KHS & Detail Nilai Semester Lalu
            foreach (array_chunk($studyResultInsertRows, 300) as $chunk) {
                DB::table('study_results')->insert($chunk);
            }

            $pastStudyResults = DB::table('study_results')
                ->where('academic_year_id', $previousYear->id)
                ->get(['id', 'student_id']);

            $existingSrgKeys = DB::table('study_result_grades')
                ->whereIn('study_result_id', $pastStudyResults->pluck('id')->all())
                ->get(['study_result_id', 'course_id'])
                ->mapWithKeys(fn ($row) => ["{$row->study_result_id}|{$row->course_id}" => true]);

            $scoreSets = [
                ['score' => 91.5, 'letter' => 'A', 'weight' => 4.00],
                ['score' => 86.0, 'letter' => 'A-', 'weight' => 3.75],
                ['score' => 81.5, 'letter' => 'B+', 'weight' => 3.50],
            ];

            $srgRows = [];
            foreach ($pastStudyResults as $srRow) {
                $meta = $activePlansMeta[$srRow->student_id] ?? null;
                if (! $meta) {
                    continue;
                }
                $deptCourses = array_slice($coursesByDept[$meta['dept_code']] ?? [], 0, 3);
                foreach ($deptCourses as $cIdx => $pastCourse) {
                    $srgKey = "{$srRow->id}|{$pastCourse->id}";
                    if (! $existingSrgKeys->has($srgKey)) {
                        $pick = $scoreSets[($meta['active_index'] + $cIdx) % 3];
                        $srgRows[] = [
                            'study_result_id' => $srRow->id,
                            'course_id' => $pastCourse->id,
                            'grade' => $pick['score'],
                            'letter' => $pick['letter'],
                            'weight_of_value' => $pick['weight'],
                            'created_at' => $now,
                            'updated_at' => $now,
                        ];
                    }
                }
            }

            foreach (array_chunk($srgRows, 400) as $chunk) {
                DB::table('study_result_grades')->insert($chunk);
            }

            // 8. Pesan Kontak Sampel untuk CMS Admin
            $sampleMessages = [
                ['email' => 'calon.maba1@example.com', 'name' => 'Rizky Hermawan', 'subject' => 'Informasi Jalur Prestasi TI 2026', 'message' => 'Selamat pagi, mohon informasi jadwal wawancara dan berkas rapor untuk jalur prestasi Program Studi Teknik Informatika.', 'is_read' => false],
                ['email' => 'ortu.mahasiswa@example.com', 'name' => 'Ibu Endang Susilowati', 'subject' => 'Skema Cicilan UKT Semester Ganjil', 'message' => 'Apakah pembayaran UKT dapat dicicil 3 kali melalui Virtual Account di portal AKADEMA?', 'is_read' => false],
                ['email' => 'mitra.industri@example.com', 'name' => 'PT Solusi Nusantara', 'subject' => 'Penawaran Kerja Sama Magang Industri', 'message' => 'Kami bermaksud menjalin kerja sama program magang mahasiswa semester 6 untuk bidang Full-Stack Web dan Data Analytics.', 'is_read' => true],
                ['email' => 'alumni.2023@example.com', 'name' => 'Surya Pratama', 'subject' => 'Permohonan Legalisir Transkrip', 'message' => 'Mohon panduan pengajuan legalisir ijazah dan transkrip nilai bagi alumni angkatan 2023.', 'is_read' => true],
                ['email' => 'kemahasiswaan.bem@akadema.ac.id', 'name' => 'Pengurus BEM Universitas', 'subject' => 'Koordinasi Jadwal Wisuda & Yudisium', 'message' => 'Mohon konfirmasi tanggal penutupan input nilai akhir untuk persiapan yudisium semester ganjil.', 'is_read' => false],
                ['email' => 'hrd.teknologi@example.com', 'name' => 'Budi Gunawan (Rekrutmen Kampus)', 'subject' => 'Penyelenggaraan Campus Hiring AKADEMA 2026', 'message' => 'Kami ingin mengajukan jadwal presentasi karier bagi mahasiswa tingkat akhir Fakultas Teknologi Informasi.', 'is_read' => true],
            ];

            foreach ($sampleMessages as $msg) {
                ContactMessage::query()->firstOrCreate(
                    ['email' => $msg['email'], 'subject' => $msg['subject']],
                    [
                        'name' => $msg['name'],
                        'message' => $msg['message'],
                        'is_read' => $msg['is_read'],
                    ],
                );
            }
        });

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
