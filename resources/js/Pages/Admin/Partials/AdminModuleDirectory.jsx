import { formatNumberID } from '@/lib/formatters';
import { BookOpen, Globe, Layers, SlidersHorizontal } from 'lucide-react';

export default function AdminModuleDirectory({ kpis, systemCounts }) {
    const groups = [
        {
            icon: Layers,
            title: 'Master Data Akademik',
            description: 'Fondasi struktur fakultas, prodi, kurikulum, dan kelas.',
            items: [
                { label: 'Tahun Akademik', count: systemCounts?.academic_years ?? 0 },
                { label: 'Kelas Terdaftar', count: kpis?.classrooms ?? 0 },
                { label: 'Mata Kuliah', count: kpis?.courses ?? 0 },
                { label: 'Jadwal Kuliah Aktif', count: kpis?.schedules ?? 0 },
            ],
        },
        {
            icon: SlidersHorizontal,
            title: 'Kebijakan UKT & Penilaian',
            description: 'Aturan cicilan, golongan UKT, bobot nilai, dan skala huruf mutu.',
            items: [
                { label: 'Golongan UKT', count: systemCounts?.fee_groups ?? 0 },
                { label: 'Aturan Cicilan UKT', count: systemCounts?.fee_settings ?? 0 },
                { label: 'Konfigurasi Bobot', count: systemCounts?.grade_weights ?? 0 },
                { label: 'Skala Huruf Mutu', count: systemCounts?.grade_scales ?? 0 },
            ],
        },
        {
            icon: BookOpen,
            title: 'Civitas & Operasional',
            description: 'Pengelolaan akun Operator Prodi, Dosen Pengampu, dan Mahasiswa.',
            items: [
                { label: 'Operator Prodi', count: kpis?.operators ?? 0 },
                { label: 'Dosen Pengampu', count: kpis?.teachers ?? 0 },
                { label: 'Mahasiswa Aktif', count: kpis?.active_students ?? 0 },
                { label: 'Total Mahasiswa', count: kpis?.total_students ?? 0 },
            ],
        },
        {
            icon: Globe,
            title: 'Konten Portal Publik (CMS)',
            description: 'Publikasi informasi kampus yang tampil di halaman depan.',
            items: [
                { label: 'Artikel Published', count: systemCounts?.published_articles ?? 0 },
                { label: 'Testimoni Aktif', count: systemCounts?.active_testimonials ?? 0 },
                { label: 'FAQ Aktif', count: systemCounts?.active_faqs ?? 0 },
                { label: 'Total Pesan Kontak', count: kpis?.total_messages ?? 0 },
            ],
        },
    ];

    return (
        <section>
            <div className="mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-gold-700">
                    Kesiapan Ekosistem
                </span>
                <h3 className="mt-0.5 font-display text-lg font-bold text-navy-950">
                    Ringkasan Modul &amp; Konfigurasi Sistem
                </h3>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {groups.map((group) => {
                    const Icon = group.icon;
                    return (
                        <div
                            key={group.title}
                            className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm"
                        >
                            <div>
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <h4 className="text-sm font-bold text-navy-950">
                                        {group.title}
                                    </h4>
                                </div>
                                <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
                                    {group.description}
                                </p>
                            </div>

                            <ul className="mt-4 space-y-2 border-t border-slate-100 pt-3.5 text-xs">
                                {group.items.map((row) => (
                                    <li
                                        key={row.label}
                                        className="flex items-center justify-between text-slate-600"
                                    >
                                        <span>{row.label}</span>
                                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-bold text-navy-950">
                                            {formatNumberID(row.count)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
