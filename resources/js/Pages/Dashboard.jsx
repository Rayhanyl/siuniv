import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { BRAND } from '@/lib/brand';
import { Head, usePage } from '@inertiajs/react';
import { BookOpen, CalendarDays, GraduationCap, ShieldCheck } from 'lucide-react';

const PORTAL_MODULES = [
    {
        icon: BookOpen,
        title: 'Kurikulum & KRS',
        description: 'Pengelolaan mata kuliah, kelas, dan pengisian rencana studi terintegrasi.',
    },
    {
        icon: CalendarDays,
        title: 'Jadwal & Presensi',
        description: 'Penjadwalan perkuliahan bebas bentrok dan rekap kehadiran real-time.',
    },
    {
        icon: GraduationCap,
        title: 'Penilaian & KHS',
        description: 'Perhitungan nilai akhir, huruf mutu, IPS, dan IPK secara akurat.',
    },
    {
        icon: ShieldCheck,
        title: 'Keuangan & UKT',
        description: 'Pemantauan tagihan UKT lunas maupun bertahap dengan status transparan.',
    },
];

export default function Dashboard({ roleLabel = null }) {
    const user = usePage().props.auth.user;

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-bold leading-tight text-navy-950">
                    Dasbor {BRAND.name}
                </h2>
            }
        >
            <Head title="Dasbor" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 p-6 text-white shadow-lg sm:p-8">
                        <div
                            className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-gold-500/15 blur-2xl"
                            aria-hidden="true"
                        />
                        <div className="relative z-10">
                            <span className="inline-flex items-center rounded-full border border-gold-400/30 bg-gold-500/10 px-3 py-1 text-xs font-semibold text-gold-300">
                                {roleLabel ? `${BRAND.name} • ${roleLabel}` : BRAND.subtitle}
                            </span>
                            <h1 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
                                Selamat datang, {user?.name}
                            </h1>
                            <p className="mt-2 max-w-2xl text-sm text-navy-200">
                                Anda telah masuk ke portal {BRAND.name}. Modul akademik berbasis peran siap digunakan sesuai tahapan implementasi sistem.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {PORTAL_MODULES.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.title}
                                    className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:border-gold-300 hover:shadow-md"
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-gold-300">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <h3 className="mt-4 text-sm font-bold text-navy-950">
                                        {item.title}
                                    </h3>
                                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                        {item.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
