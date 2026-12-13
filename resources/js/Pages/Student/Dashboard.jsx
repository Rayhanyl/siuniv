import PageHeader from '@/Components/shared/PageHeader';
import { DashboardSkeleton } from '@/Components/shared/PageSkeletons';
import StatCard from '@/Components/shared/StatCard';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDateID, formatGPA, formatNumberID, formatRupiah } from '@/lib/formatters';
import { Head, Link } from '@inertiajs/react';
import { Award, BookOpenCheck, CreditCard, FileCheck2, Newspaper } from 'lucide-react';

export default function Dashboard({ student = null, activeYear = null, summary = {} }) {
    const kpis = summary.kpis || {};
    const schedules = summary.schedules || [];
    const announcements = summary.announcements || [];

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Dasbor Mahasiswa</h2>}
            skeleton={<DashboardSkeleton />}
        >
            <Head title="Dasbor Mahasiswa" />
            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={
                            student?.department?.name
                                ? `NIM ${student.student_number} • ${student.department.name}`
                                : 'Portal Mahasiswa'
                        }
                        title="Ringkasan Akademik & UKT"
                        description={
                            activeYear
                                ? `Tahun Akademik ${activeYear.name} (${activeYear.semester}) • Semester ${student?.semester ?? kpis.semester ?? 1}`
                                : 'Belum ada tahun akademik aktif.'
                        }
                        actions={
                            <div className="flex flex-wrap gap-2">
                                <Button asChild variant="outline" size="sm">
                                    <Link
                                        href={
                                            kpis.fee_id
                                                ? route('student.fees.show', kpis.fee_id)
                                                : route('student.fees.index')
                                        }
                                    >
                                        Tagihan UKT
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    size="sm"
                                    className="bg-navy-900 text-white hover:bg-navy-800"
                                >
                                    <Link href={route('student.study-plans.index')}>
                                        Pengajuan KRS
                                    </Link>
                                </Button>
                            </div>
                        }
                    />

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            title="Status UKT"
                            value={kpis.fee_status || 'Belum Bayar'}
                            subtitle={
                                Number(kpis.fee_remaining || 0) > 0
                                    ? `Sisa: ${formatRupiah(kpis.fee_remaining)}`
                                    : 'Tidak ada tunggakan'
                            }
                            icon={CreditCard}
                            tone="navy"
                        />
                        <StatCard
                            title="Status KRS"
                            value={kpis.krs_status || 'Belum Diajukan'}
                            subtitle={`${formatNumberID(kpis.taken_credits ?? 0)} SKS diambil`}
                            icon={FileCheck2}
                            tone="sky"
                        />
                        <StatCard
                            title="IPS Terakhir"
                            value={formatGPA(kpis.last_ips ?? 0)}
                            subtitle={`Semester ${student?.semester ?? 1}`}
                            icon={BookOpenCheck}
                            tone="amber"
                        />
                        <StatCard
                            title="IPK Kumulatif"
                            value={formatGPA(kpis.ipk ?? 0)}
                            subtitle={`Total ${formatNumberID(kpis.total_credits ?? 0)} SKS`}
                            icon={Award}
                            tone="emerald"
                        />
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm lg:col-span-2">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <h3 className="font-display text-base font-bold text-navy-950">
                                    Jadwal Kuliah Disetujui
                                </h3>
                                <Link
                                    href={route('student.study-results.index')}
                                    className="text-xs font-semibold text-navy-800 hover:text-gold-600"
                                >
                                    Lihat KHS & Transkrip
                                </Link>
                            </div>

                            {schedules.length === 0 ? (
                                <p className="py-8 text-center text-xs text-slate-500">
                                    Belum ada jadwal kuliah KRS yang disetujui pada semester ini.
                                </p>
                            ) : (
                                <ul className="divide-y divide-slate-100">
                                    {schedules.map((row) => (
                                        <li
                                            key={row.id}
                                            className="flex items-center justify-between gap-3 py-3 text-sm"
                                        >
                                            <div>
                                                <p className="font-bold text-navy-950">
                                                    {row.course_code} — {row.course_name}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    Kelas {row.classroom_name} • {row.day_of_week},{' '}
                                                    {row.start_time}–{row.end_time} • {row.room}
                                                </p>
                                            </div>
                                            <StatusBadge status="Approve" label="Terdaftar" />
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
                            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                                <Newspaper className="h-4 w-4 text-gold-600" />
                                <h3 className="font-display text-base font-bold text-navy-950">
                                    Pengumuman Kampus
                                </h3>
                            </div>

                            {announcements.length === 0 ? (
                                <p className="py-8 text-center text-xs text-slate-500">
                                    Belum ada pengumuman terbaru.
                                </p>
                            ) : (
                                <ul className="divide-y divide-slate-100">
                                    {announcements.map((item) => (
                                        <li key={item.id} className="py-3">
                                            <a
                                                href={route('public.articles.show', item.slug)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block font-semibold text-navy-950 hover:text-gold-600"
                                            >
                                                {item.title}
                                            </a>
                                            <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                                                {item.excerpt}
                                            </p>
                                            <p className="mt-1 text-[11px] text-slate-400">
                                                {formatDateID(item.published_at)}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
