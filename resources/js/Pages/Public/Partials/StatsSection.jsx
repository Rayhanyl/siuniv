import { formatNumberID } from '@/lib/formatters';
import { BookMarked, Building2, GraduationCap, UserCheck, Users } from 'lucide-react';

export default function StatsSection({ stats }) {
    const items = [
        {
            label: 'Fakultas',
            value: stats?.faculties ?? 0,
            detail: 'Rumpun keilmuan terpadu',
            icon: Building2,
        },
        {
            label: 'Program Studi',
            value: stats?.departments ?? 0,
            detail: 'Jenjang D3 & Sarjana (S1)',
            icon: GraduationCap,
        },
        {
            label: 'Dosen Tetap',
            value: stats?.teachers ?? 0,
            detail: 'Pendidik & peneliti profesional',
            icon: UserCheck,
        },
        {
            label: 'Mahasiswa Aktif',
            value: stats?.active_students ?? 0,
            detail: 'Civitas akademik terdaftar',
            icon: Users,
        },
        {
            label: 'Mata Kuliah',
            value: stats?.courses ?? 0,
            detail: 'Kurikulum aktif semester',
            icon: BookMarked,
        },
    ];

    return (
        <section className="relative z-20 -mt-12 px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xl shadow-navy-950/5 sm:grid-cols-3 lg:grid-cols-5 lg:gap-6 lg:p-7">
                    {items.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={item.label}
                                className="flex items-start gap-3.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition hover:border-gold-300 hover:bg-white"
                            >
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                                    <Icon className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="font-display text-2xl font-extrabold tracking-tight text-navy-950">
                                        {formatNumberID(item.value)}
                                    </p>
                                    <p className="text-xs font-bold text-navy-900">
                                        {item.label}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-slate-500">
                                        {item.detail}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
