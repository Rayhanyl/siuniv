import PageHeader from '@/Components/shared/PageHeader';
import { DashboardSkeleton } from '@/Components/shared/PageSkeletons';
import StatCard from '@/Components/shared/StatCard';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDateID, formatNumberID } from '@/lib/formatters';
import { Head, Link } from '@inertiajs/react';
import { Award, CalendarCheck2, Lock, Newspaper, Users } from 'lucide-react';

export default function Dashboard({
    department = null,
    activeYear = null,
    summary = {},
}) {
    const kpis = summary.kpis || {};
    const schedules = summary.schedules || [];
    const announcements = summary.announcements || [];

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Dasbor Dosen</h2>}
            skeleton={<DashboardSkeleton />}
        >
            <Head title="Dasbor Dosen" />
            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={department ? `Prodi ${department.name}` : 'Portal Dosen'}
                        title="Ringkasan Pengajaran & Penilaian"
                        description={
                            activeYear
                                ? `Tahun Akademik Aktif: ${activeYear.name} (${activeYear.semester}) • Input Nilai: ${activeYear.is_grade_open ? 'Dibuka' : 'Ditutup'}`
                                : 'Belum ada tahun akademik aktif.'
                        }
                        actions={
                            <div className="flex flex-wrap gap-2">
                                <Button asChild variant="outline" size="sm">
                                    <Link href={route('teacher.attendances.index')}>
                                        Presensi Kelas
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    size="sm"
                                    className="bg-navy-900 text-white hover:bg-navy-800"
                                >
                                    <Link href={route('teacher.grades.index')}>
                                        Input Nilai Kelas
                                    </Link>
                                </Button>
                            </div>
                        }
                    />

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            title="Kelas Diampu"
                            value={formatNumberID(kpis.teaching_schedules ?? 0)}
                            subtitle="Semester berjalan"
                            icon={CalendarCheck2}
                            tone="navy"
                        />
                        <StatCard
                            title="Total Mahasiswa"
                            value={formatNumberID(kpis.total_students ?? 0)}
                            subtitle="Peserta KRS Disetujui"
                            icon={Users}
                            tone="sky"
                        />
                        <StatCard
                            title="Nilai Terfinalisasi"
                            value={formatNumberID(kpis.finalized_classes ?? 0)}
                            subtitle="Kelas telah dikunci"
                            icon={Lock}
                            tone="emerald"
                        />
                        <StatCard
                            title="Belum Finalisasi"
                            value={formatNumberID(kpis.pending_grading_classes ?? 0)}
                            subtitle={kpis.is_grade_open ? 'Periode nilai terbuka' : 'Periode nilai tutup'}
                            icon={Award}
                            tone="amber"
                        />
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm lg:col-span-2">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <h3 className="font-display text-base font-bold text-navy-950">
                                    Kelas Mengajar Semester Berjalan
                                </h3>
                                <Link
                                    href={route('teacher.schedules.index')}
                                    className="text-xs font-semibold text-navy-800 hover:text-gold-600"
                                >
                                    Semua Jadwal
                                </Link>
                            </div>

                            {schedules.length === 0 ? (
                                <p className="py-8 text-center text-xs text-slate-500">
                                    Belum ada jadwal mengajar pada tahun akademik aktif.
                                </p>
                            ) : (
                                <ul className="divide-y divide-slate-100">
                                    {schedules.map((row) => (
                                        <li
                                            key={row.id}
                                            className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                                        >
                                            <div>
                                                <p className="font-bold text-navy-950">
                                                    {row.course_code} — {row.course_name}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    Kelas {row.classroom_name} • {row.day_of_week},{' '}
                                                    {row.start_time}–{row.end_time} • {row.room} •{' '}
                                                    {row.participants_count} Mhs •{' '}
                                                    {row.attendance_sections} Pertemuan
                                                </p>
                                            </div>
                                            <StatusBadge
                                                status={row.is_locked ? 'Approve' : 'Pending'}
                                                label={row.is_locked ? 'Terkunci' : 'Draft'}
                                            />
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
                            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                                <Newspaper className="h-4 w-4 text-gold-600" />
                                <h3 className="font-display text-base font-bold text-navy-950">
                                    Pengumuman Akademik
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
