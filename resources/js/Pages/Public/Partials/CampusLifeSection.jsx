import { cn } from '@/lib/utils';
import {
    BookOpenCheck,
    Briefcase,
    Cpu,
    GraduationCap,
    Layers,
    Library,
    MonitorSmartphone,
    ShieldCheck,
    UserCheck,
    Users,
    Wifi,
} from 'lucide-react';
import { useState } from 'react';

const FACILITIES = [
    {
        icon: Library,
        title: 'Perpustakaan Digital & E-Journal',
        description:
            'Akses ribuan koleksi buku ilmiah, jurnal terindeks nasional-internasional, dan ruang baca kolaboratif yang nyaman.',
    },
    {
        icon: Cpu,
        title: 'Laboratorium Komputasi & Riset',
        description:
            'Dilengkapi perangkat lunak industri, studio pengembangan aplikasi, jaringan komputer, dan fasilitas riset AI terapan.',
    },
    {
        icon: MonitorSmartphone,
        title: 'Portal AKADEMA Terintegrasi 24/7',
        description:
            'Seluruh layanan akademik mulai dari UKT, pengajuan KRS, jadwal bebas bentrok, presensi, hingga KHS terpusat secara daring.',
    },
    {
        icon: Briefcase,
        title: 'Pusat Karier & Inkubator Industri',
        description:
            'Program magang berdampak bersama 45+ mitra industri, bimbingan persiapan karier, dan inkubasi wirausaha mahasiswa.',
    },
    {
        icon: GraduationCap,
        title: 'Skema Beasiswa & Keringanan UKT',
        description:
            'Beragam jalur beasiswa prestasi akademik, talenta digital, serta kemudahan pembayaran UKT bertahap per termin.',
    },
    {
        icon: Wifi,
        title: 'Lingkungan Kampus Cerdas',
        description:
            'Ruang kuliah multimedia interaktif, auditorium seminar nasional, dan konektivitas nirkabel berkecepatan tinggi di seluruh area.',
    },
];

const ROLES = [
    {
        id: 'student',
        label: 'Mahasiswa',
        icon: Users,
        headline: 'Satu Portal untuk Perjalanan Studi Anda',
        summary:
            'Kemudahan memantau tagihan UKT, membayar lunas atau cicilan, mengajukan KRS secara daring, melihat jadwal kuliah, memeriksa presensi, dan mencetak KHS.',
        capabilities: [
            'Pembayaran UKT lunas atau cicilan bertahap via Midtrans & loket kampus',
            'Pengajuan KRS bebas bentrok jadwal dengan pantauan kuota kelas real-time',
            'Akses rekap presensi pertemuan, IPS per semester, dan IPK kumulatif',
        ],
    },
    {
        id: 'teacher',
        label: 'Dosen Pengampu',
        icon: BookOpenCheck,
        headline: 'Fokus Mengajar dengan Administrasi Ringkas',
        summary:
            'Akses cepat ke daftar jadwal mengajar, daftar peserta kelas dengan KRS disetujui, pencatatan presensi pertemuan, dan penginputan nilai.',
        capabilities: [
            'Atur bobot komponen penilaian mata kuliah secara fleksibel (total 100%)',
            'Isi presensi pertemuan kelas dan ekspor rekap kehadiran mahasiswa',
            'Input nilai draft hingga finalisasi terkunci otomatis ke KHS',
        ],
    },
    {
        id: 'operator',
        label: 'Operator Prodi',
        icon: UserCheck,
        headline: 'Operasional Fakultas & Prodi Lebih Tertib',
        summary:
            'Terfokus pada lingkup fakultas dan program studi masing-masing untuk mengelola civitas, jadwal kuliah tanpa bentrok, serta verifikasi KRS.',
        capabilities: [
            'Review dan persetujuan (Approve/Reject) KRS mahasiswa program studi',
            'Penjadwalan kuliah dengan validasi bentrok ruang, dosen, dan kelas',
            'Verifikasi manual cicilan UKT dan kenaikan semester mahasiswa secara massal',
        ],
    },
    {
        id: 'admin',
        label: 'Admin Pusat',
        icon: ShieldCheck,
        headline: 'Kendali Penuh Ekosistem Universitas',
        summary:
            'Mengelola master data lintas fakultas, tahun akademik aktif, golongan & kebijakan cicilan UKT, skala nilai global, serta publikasi CMS kampus.',
        capabilities: [
            'Aktivasi tahun akademik serta pembukaan masa KRS dan periode input nilai',
            'Manajemen akun Operator Prodi, Dosen, Mahasiswa, dan CMS Portal Publik',
            'Pemantauan statistik civitas, pendapatan UKT, dan pesan kontak masuk',
        ],
    },
];

const LIFECYCLE_STEPS = [
    {
        step: '01',
        title: 'Aktivasi Semester',
        description: 'Penetapan tahun akademik aktif, jadwal pembukaan KRS, dan periode penilaian.',
    },
    {
        step: '02',
        title: 'Pembayaran UKT',
        description: 'Pelunasan penuh atau pembayaran cicilan ke-1 sebagai gerbang KRS.',
    },
    {
        step: '03',
        title: 'Pengajuan KRS',
        description: 'Pemilihan mata kuliah bebas bentrok dan persetujuan oleh Operator Prodi.',
    },
    {
        step: '04',
        title: 'Perkuliahan',
        description: 'Pencatatan presensi pertemuan dan evaluasi pembelajaran oleh Dosen.',
    },
    {
        step: '05',
        title: 'Nilai & KHS',
        description: 'Finalisasi nilai berbasis bobot dinamis serta penerbitan KHS & IPK.',
    },
];

export default function CampusLifeSection() {
    const [activeRole, setActiveRole] = useState('student');
    const currentRole = ROLES.find((role) => role.id === activeRole) ?? ROLES[0];
    const RoleIcon = currentRole.icon;

    return (
        <>
            {/* Fasilitas & Keunggulan Kampus */}
            <section id="fasilitas" className="bg-background py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-2xl text-center">
                        <span className="inline-flex rounded-full bg-accent px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-accent-foreground">
                            Fasilitas &amp; Layanan Kampus
                        </span>
                        <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
                            Ekosistem Belajar Modern untuk Prestasi Maksimal
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                            Sarana fisik modern berpadu dengan infrastruktur digital AKADEMA untuk mendukung perkuliahan, riset, dan pengembangan karier mahasiswa.
                        </p>
                    </div>

                    <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {FACILITIES.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.title}
                                    className="group rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-lg hover:shadow-navy-950/5"
                                >
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-gold-300 transition group-hover:bg-gold-500 group-hover:text-navy-950">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <h3 className="mt-5 text-base font-bold text-navy-950">
                                        {item.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                        {item.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Ekosistem Portal AKADEMA & Alur Akademik */}
            <section id="ekosistem" className="border-y border-slate-200/80 bg-white py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid items-start gap-10 lg:grid-cols-12">
                        <div className="lg:col-span-5">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy-800">
                                <Layers className="h-3.5 w-3.5" />
                                Portal Akademik Terpadu
                            </span>
                            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy-950">
                                Dirancang Khusus untuk Setiap Peran Civitas
                            </h2>
                            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                                Pilih peran untuk melihat bagaimana portal AKADEMA menyederhanakan aktivitas akademik harian di lingkungan universitas.
                            </p>

                            <div className="mt-6 grid grid-cols-2 gap-2.5">
                                {ROLES.map((role) => {
                                    const Icon = role.icon;
                                    const isActive = role.id === activeRole;
                                    return (
                                        <button
                                            key={role.id}
                                            type="button"
                                            onClick={() => setActiveRole(role.id)}
                                            className={cn(
                                                'flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-sm font-semibold transition',
                                                isActive
                                                    ? 'border-navy-900 bg-navy-900 text-white shadow-md'
                                                    : 'border-slate-200 bg-slate-50/70 text-navy-900 hover:border-gold-400 hover:bg-white',
                                            )}
                                        >
                                            <Icon
                                                className={cn(
                                                    'h-4 w-4 shrink-0',
                                                    isActive ? 'text-gold-300' : 'text-navy-700',
                                                )}
                                            />
                                            <span className="truncate">{role.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="lg:col-span-7">
                            <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-7 text-white shadow-xl sm:p-9">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-500/15 text-gold-300">
                                        <RoleIcon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">
                                            Peran {currentRole.label}
                                        </p>
                                        <h3 className="text-xl font-bold text-white">
                                            {currentRole.headline}
                                        </h3>
                                    </div>
                                </div>

                                <p className="mt-4 text-sm leading-relaxed text-navy-200 sm:text-base">
                                    {currentRole.summary}
                                </p>

                                <ul className="mt-6 space-y-3 border-t border-white/10 pt-6">
                                    {currentRole.capabilities.map((cap) => (
                                        <li
                                            key={cap}
                                            className="flex items-start gap-3 text-sm text-navy-100"
                                        >
                                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold-400" />
                                            <span>{cap}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Alur Siklus Akademik 5 Langkah */}
                    <div className="mt-16 border-t border-slate-200/80 pt-14">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-gold-700">
                                    Siklus Perkuliahan
                                </p>
                                <h3 className="mt-1 font-display text-2xl font-bold text-navy-950">
                                    Alur Akademik End-to-End per Semester
                                </h3>
                            </div>
                            <p className="text-xs text-slate-500 sm:text-sm">
                                Transparan, tervalidasi otomatis, dan bebas duplikasi data.
                            </p>
                        </div>

                        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                            {LIFECYCLE_STEPS.map((item) => (
                                <div
                                    key={item.step}
                                    className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5"
                                >
                                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-xs font-extrabold text-gold-300">
                                        {item.step}
                                    </span>
                                    <h4 className="mt-4 text-sm font-bold text-navy-950">
                                        {item.title}
                                    </h4>
                                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                        {item.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
