import { cn } from '@/lib/utils';
import {
    BookOpenCheck,
    CalendarCheck2,
    CreditCard,
    GraduationCap,
    Layers,
    ShieldCheck,
    UserCheck,
    Users,
} from 'lucide-react';
import { useState } from 'react';

const PILLARS = [
    {
        icon: Layers,
        title: 'Master Akademik Terstruktur',
        description:
            'Pengelolaan fakultas, program studi, kelas, kurikulum mata kuliah, dan tahun akademik aktif dalam satu basis data terpadu.',
    },
    {
        icon: CreditCard,
        title: 'Tagihan & Cicilan UKT',
        description:
            'Mendukung pembayaran penuh maupun skema cicilan bertahap dengan pemantauan status real-time dan gerbang syarat KRS/KHS.',
    },
    {
        icon: CalendarCheck2,
        title: 'Penjadwalan & KRS Presisi',
        description:
            'Validasi otomatis bentrok ruangan, dosen, dan kelas, disertai batasan SKS dinamis dan persetujuan berjenjang.',
    },
    {
        icon: GraduationCap,
        title: 'Presensi & KHS Akurat',
        description:
            'Pencatatan kehadiran pertemuan, bobot penilaian fleksibel, penguncian nilai final, serta kalkulasi IPS dan IPK otomatis.',
    },
];

const ROLES = [
    {
        id: 'admin',
        label: 'Admin Pusat',
        icon: ShieldCheck,
        headline: 'Kendali Penuh Ekosistem Universitas',
        summary:
            'Mengelola master data lintas fakultas, tahun akademik aktif, golongan & aturan cicilan UKT, konfigurasi nilai global, serta konten informasi kampus.',
        capabilities: [
            'Aktivasi tahun akademik & jendela waktu KRS/Nilai',
            'Manajemen akun Operator Prodi, Dosen, dan Mahasiswa',
            'Pemantauan pendapatan UKT & distribusi KRS universitas',
        ],
    },
    {
        id: 'operator',
        label: 'Operator Prodi',
        icon: UserCheck,
        headline: 'Operasional Fakultas & Prodi Lebih Tertib',
        summary:
            'Terfokus pada lingkup fakultas dan program studi masing-masing untuk mengelola civitas, jadwal kuliah, serta verifikasi pengajuan KRS.',
        capabilities: [
            'Review dan persetujuan (Approve/Reject) KRS mahasiswa prodi',
            'Pengelolaan kelas, mata kuliah, dan penjadwalan kuliah',
            'Verifikasi pembayaran UKT & promosi semester mahasiswa',
        ],
    },
    {
        id: 'teacher',
        label: 'Dosen Pengampu',
        icon: BookOpenCheck,
        headline: 'Fokus Mengajar dengan Administrasi Ringkas',
        summary:
            'Akses cepat ke daftar jadwal mengajar, peserta kelas dengan KRS disetujui, pencatatan presensi pertemuan, dan penginputan nilai.',
        capabilities: [
            'Atur bobot komponen nilai per mata kuliah (total 100%)',
            'Isi presensi pertemuan dan rekap kehadiran mahasiswa',
            'Input nilai draft hingga finalisasi terkunci ke KHS',
        ],
    },
    {
        id: 'student',
        label: 'Mahasiswa',
        icon: Users,
        headline: 'Satu Portal untuk Perjalanan Studi',
        summary:
            'Kemudahan memantau tagihan UKT, mengajukan KRS secara daring, melihat jadwal kuliah, memeriksa rekap presensi, dan mengunduh KHS.',
        capabilities: [
            'Pembayaran UKT lunas atau cicilan bertahap secara transparan',
            'Pengajuan KRS setelah syarat administrasi terpenuhi',
            'Pantau IPS, IPK kumulatif, dan rekap presensi tiap mata kuliah',
        ],
    },
];

export default function FeaturesSection() {
    const [activeRole, setActiveRole] = useState('admin');
    const currentRole =
        ROLES.find((role) => role.id === activeRole) ?? ROLES[0];
    const RoleIcon = currentRole.icon;

    return (
        <>
            {/* Pilar Keunggulan */}
            <section id="keunggulan" className="bg-background py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-2xl text-center">
                        <span className="inline-flex rounded-full bg-accent px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-accent-foreground">
                            Keunggulan Platform
                        </span>
                        <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
                            Dirancang untuk Kebutuhan Kampus Modern
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                            Setiap modul saling terhubung agar data akademik,
                            keuangan, dan administrasi selalu selaras tanpa proses
                            berulang.
                        </p>
                    </div>

                    <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {PILLARS.map((item) => {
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

            {/* Ekosistem 4 Peran */}
            <section id="peran" className="border-y border-slate-200/80 bg-white py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid items-start gap-10 lg:grid-cols-12">
                        <div className="lg:col-span-5">
                            <span className="inline-flex rounded-full bg-navy-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy-800">
                                Ekosistem Peran
                            </span>
                            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy-950">
                                Pengalaman Terarah untuk Setiap Civitas
                            </h2>
                            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                                Pilih peran untuk melihat bagaimana AKADEMA
                                menyederhanakan alur kerja harian di lingkungan
                                universitas.
                            </p>

                            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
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
                                                    isActive
                                                        ? 'text-gold-300'
                                                        : 'text-navy-700',
                                                )}
                                            />
                                            <span className="truncate">
                                                {role.label}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="lg:col-span-7">
                            <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-7 text-white shadow-xl sm:p-9">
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
                </div>
            </section>
        </>
    );
}
