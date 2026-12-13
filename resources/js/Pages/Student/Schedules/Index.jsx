import EmptyState from '@/Components/shared/EmptyState';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatTime } from '@/lib/formatters';
import { Head } from '@inertiajs/react';

export default function Index({
    activeYear = null,
    department = null,
    schedules = [],
    enrolledScheduleIds = [],
}) {
    const enrolledSet = new Set(enrolledScheduleIds);

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Jadwal Kuliah</h2>}
            skeleton={<TableSkeleton rows={6} columns={5} />}
        >
            <Head title="Jadwal Kuliah" />
            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={department ? `Prodi ${department.name}` : 'Jadwal Program Studi'}
                        title="Jadwal Kuliah Semester Berjalan"
                        description={
                            activeYear
                                ? `Tahun Akademik ${activeYear.name} (${activeYear.semester})`
                                : 'Belum ada tahun akademik aktif.'
                        }
                    />

                    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
                        {schedules.length === 0 ? (
                            <div className="p-8">
                                <EmptyState
                                    title="Belum ada jadwal kuliah tersedia"
                                    description="Jadwal perkuliahan program studi Anda untuk tahun akademik aktif belum diterbitkan."
                                />
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-100 text-sm">
                                    <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-5 py-3.5">Mata Kuliah</th>
                                            <th className="px-5 py-3.5">Dosen Pengampu</th>
                                            <th className="px-5 py-3.5">Kelas</th>
                                            <th className="px-5 py-3.5">Waktu & Ruang</th>
                                            <th className="px-5 py-3.5">Status KRS</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {schedules.map((row) => {
                                            const isEnrolled = enrolledSet.has(row.id);

                                            return (
                                                <tr
                                                    key={row.id}
                                                    className="hover:bg-slate-50/70"
                                                >
                                                    <td className="px-5 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <span className="rounded bg-navy-900 px-2 py-0.5 text-[11px] font-bold text-gold-300">
                                                                {row.course?.code || '-'}
                                                            </span>
                                                            <span className="font-bold text-navy-950">
                                                                {row.course?.name || '-'}
                                                            </span>
                                                        </div>
                                                        <p className="mt-1 text-xs text-slate-500">
                                                            {row.course?.credit ?? 0} SKS • Smst{' '}
                                                            {row.course?.semester ?? '-'}
                                                        </p>
                                                    </td>
                                                    <td className="px-5 py-4 text-xs font-medium text-navy-900">
                                                        {row.teacher?.user?.name || '-'}
                                                    </td>
                                                    <td className="px-5 py-4 text-xs text-slate-600">
                                                        {row.classroom?.name || '-'}
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <p className="text-xs font-bold text-navy-900">
                                                            {row.day_of_week},{' '}
                                                            {formatTime(row.start_time)}–
                                                            {formatTime(row.end_time)}
                                                        </p>
                                                        <span className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                                            {row.room || '-'}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <StatusBadge
                                                            status={
                                                                isEnrolled ? 'Approve' : 'Ditutup'
                                                            }
                                                            label={
                                                                isEnrolled
                                                                    ? 'Terdaftar KRS'
                                                                    : 'Jadwal Prodi'
                                                            }
                                                        />
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
