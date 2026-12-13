import {
    Award,
    BookOpen,
    Building2,
    CalendarCheck2,
    CalendarRange,
    ClipboardCheck,
    CreditCard,
    FileCheck2,
    FileSpreadsheet,
    Globe,
    GraduationCap,
    HelpCircle,
    Layers,
    LayoutDashboard,
    Mail,
    MessageSquareQuote,
    Newspaper,
    School,
    Settings,
    ShieldCheck,
    SlidersHorizontal,
    UserCheck,
    Users,
} from 'lucide-react';

export const NAVIGATION_BY_ROLE = {
    Admin: [
        {
            group: 'Utama',
            items: [
                {
                    label: 'Dasbor Universitas',
                    routeName: 'admin.dashboard',
                    activePattern: 'admin.dashboard',
                    icon: LayoutDashboard,
                },
            ],
        },
        {
            group: 'Master Akademik',
            items: [
                {
                    label: 'Fakultas',
                    routeName: 'admin.faculties.index',
                    activePattern: 'admin.faculties.*',
                    icon: Building2,
                },
                {
                    label: 'Program Studi',
                    routeName: 'admin.departments.index',
                    activePattern: 'admin.departments.*',
                    icon: GraduationCap,
                },
                {
                    label: 'Tahun Akademik',
                    routeName: 'admin.academic-years.index',
                    activePattern: 'admin.academic-years.*',
                    icon: CalendarRange,
                },
                {
                    label: 'Kelas',
                    routeName: 'admin.classrooms.index',
                    activePattern: 'admin.classrooms.*',
                    icon: School,
                },
                {
                    label: 'Mata Kuliah',
                    routeName: 'admin.courses.index',
                    activePattern: 'admin.courses.*',
                    icon: BookOpen,
                },
                {
                    label: 'Jadwal Kuliah',
                    routeName: 'admin.schedules.index',
                    activePattern: 'admin.schedules.*',
                    icon: CalendarCheck2,
                },
            ],
        },
        {
            group: 'Civitas Akademika',
            items: [
                {
                    label: 'Operator Prodi',
                    routeName: 'admin.operators.index',
                    activePattern: 'admin.operators.*',
                    icon: ShieldCheck,
                },
                {
                    label: 'Dosen',
                    routeName: 'admin.teachers.index',
                    activePattern: 'admin.teachers.*',
                    icon: UserCheck,
                },
                {
                    label: 'Mahasiswa',
                    routeName: 'admin.students.index',
                    activePattern: 'admin.students.*',
                    icon: Users,
                },
            ],
        },
        {
            group: 'Keuangan & Akademik',
            items: [
                {
                    label: 'Golongan UKT',
                    routeName: 'admin.fee-groups.index',
                    activePattern: 'admin.fee-groups.*',
                    icon: Layers,
                },
                {
                    label: 'Aturan Cicilan',
                    routeName: 'admin.fee-settings.index',
                    activePattern: 'admin.fee-settings.*',
                    icon: Settings,
                },
                {
                    label: 'Tagihan UKT',
                    routeName: 'admin.fees.index',
                    activePattern: 'admin.fees.*',
                    icon: CreditCard,
                },
                {
                    label: 'Monitoring KRS',
                    routeName: 'admin.study-plans.index',
                    activePattern: 'admin.study-plans.*',
                    icon: FileCheck2,
                },
                {
                    label: 'Konfigurasi Nilai',
                    routeName: 'admin.grading-configs.index',
                    activePattern: 'admin.grading-configs.*',
                    icon: SlidersHorizontal,
                },
            ],
        },
        {
            group: 'CMS Portal Publik',
            items: [
                {
                    label: 'Profil Universitas',
                    routeName: 'admin.cms.university-profile.edit',
                    activePattern: 'admin.cms.university-profile.*',
                    icon: Globe,
                },
                {
                    label: 'Artikel & Berita',
                    routeName: 'admin.cms.articles.index',
                    activePattern: 'admin.cms.articles.*',
                    icon: Newspaper,
                },
                {
                    label: 'Testimoni',
                    routeName: 'admin.cms.testimonials.index',
                    activePattern: 'admin.cms.testimonials.*',
                    icon: MessageSquareQuote,
                },
                {
                    label: 'FAQ',
                    routeName: 'admin.cms.faqs.index',
                    activePattern: 'admin.cms.faqs.*',
                    icon: HelpCircle,
                },
                {
                    label: 'Pesan Kontak',
                    routeName: 'admin.cms.contact-messages.index',
                    activePattern: 'admin.cms.contact-messages.*',
                    icon: Mail,
                },
            ],
        },
    ],
    Operator: [
        {
            group: 'Utama',
            items: [
                {
                    label: 'Dasbor Prodi',
                    routeName: 'operator.dashboard',
                    activePattern: 'operator.dashboard',
                    icon: LayoutDashboard,
                },
            ],
        },
        {
            group: 'Operasional Prodi',
            items: [
                {
                    label: 'Dosen',
                    routeName: 'operator.teachers.index',
                    activePattern: 'operator.teachers.*',
                    icon: UserCheck,
                },
                {
                    label: 'Mahasiswa',
                    routeName: 'operator.students.index',
                    activePattern: 'operator.students.*',
                    icon: Users,
                },
                {
                    label: 'Kelas',
                    routeName: 'operator.classrooms.index',
                    activePattern: 'operator.classrooms.*',
                    icon: School,
                },
                {
                    label: 'Mata Kuliah',
                    routeName: 'operator.courses.index',
                    activePattern: 'operator.courses.*',
                    icon: BookOpen,
                },
                {
                    label: 'Jadwal Kuliah',
                    routeName: 'operator.schedules.index',
                    activePattern: 'operator.schedules.*',
                    icon: CalendarCheck2,
                },
            ],
        },
        {
            group: 'Persetujuan & UKT',
            items: [
                {
                    label: 'Persetujuan KRS',
                    routeName: 'operator.study-plans.index',
                    activePattern: 'operator.study-plans.*',
                    icon: FileCheck2,
                },
                {
                    label: 'Tagihan & Cicilan UKT',
                    routeName: 'operator.fees.index',
                    activePattern: 'operator.fees.*',
                    icon: CreditCard,
                },
                {
                    label: 'Konfigurasi Nilai',
                    routeName: 'operator.grading-configs.index',
                    activePattern: 'operator.grading-configs.*',
                    icon: SlidersHorizontal,
                },
            ],
        },
    ],
    Teacher: [
        {
            group: 'Utama',
            items: [
                {
                    label: 'Dasbor Dosen',
                    routeName: 'teacher.dashboard',
                    activePattern: 'teacher.dashboard',
                    icon: LayoutDashboard,
                },
            ],
        },
        {
            group: 'Perkuliahan',
            items: [
                {
                    label: 'Jadwal Mengajar',
                    routeName: 'teacher.schedules.index',
                    activePattern: 'teacher.schedules.*',
                    icon: CalendarCheck2,
                },
                {
                    label: 'Presensi Kelas',
                    routeName: 'teacher.attendances.index',
                    activePattern: 'teacher.attendances.*',
                    icon: ClipboardCheck,
                },
                {
                    label: 'Input Nilai',
                    routeName: 'teacher.grades.index',
                    activePattern: 'teacher.grades.*',
                    icon: Award,
                },
                {
                    label: 'Bobot Penilaian',
                    routeName: 'teacher.grading-configs.index',
                    activePattern: 'teacher.grading-configs.*',
                    icon: SlidersHorizontal,
                },
            ],
        },
    ],
    Student: [
        {
            group: 'Utama',
            items: [
                {
                    label: 'Dasbor Mahasiswa',
                    routeName: 'student.dashboard',
                    activePattern: 'student.dashboard',
                    icon: LayoutDashboard,
                },
            ],
        },
        {
            group: 'Akademik & UKT',
            items: [
                {
                    label: 'Tagihan & Cicilan UKT',
                    routeName: 'student.fees.index',
                    activePattern: 'student.fees.*',
                    icon: CreditCard,
                },
                {
                    label: 'Pengajuan KRS',
                    routeName: 'student.study-plans.index',
                    activePattern: 'student.study-plans.*',
                    icon: FileCheck2,
                },
                {
                    label: 'Jadwal Kuliah',
                    routeName: 'student.schedules.index',
                    activePattern: 'student.schedules.*',
                    icon: CalendarCheck2,
                },
                {
                    label: 'Rekap Presensi',
                    routeName: 'student.attendances.index',
                    activePattern: 'student.attendances.*',
                    icon: ClipboardCheck,
                },
                {
                    label: 'KHS & Transkrip',
                    routeName: 'student.study-results.index',
                    activePattern: 'student.study-results.*',
                    icon: FileSpreadsheet,
                },
            ],
        },
    ],
};
