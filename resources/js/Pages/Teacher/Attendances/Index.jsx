import EmptyState from '@/Components/shared/EmptyState';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
import { Button } from '@/Components/ui/button';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { ClipboardCheck, Download } from 'lucide-react';

export default function Index({ activeYear = null, schedules = [] }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Presensi Kelas</h2>}
            skeleton={<TableSkeleton rows={5} columns={5} />}
        >
            <Head title="Presensi Kelas" />
            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Portal Dosen"
                        title="Presensi Perkuliahan"
                        description={
                            activeYear
                                ? `Tahun Akademik Aktif: ${activeYear.name} (${activeYear.semester})`
                                : 'Belum ada tahun akademik aktif.'
                        }
                    />

                    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
                        {schedules.length === 0 ? (
                            <div className="p-8">
                                <EmptyState
                                    title="Belum ada jadwal mengajar aktif"
                                    description="Anda belum memiliki jadwal perkuliahan pada tahun akademik aktif saat ini."
                                />
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-100 text-sm">
                                    <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-5 py-3.5">Mata Kuliah</th>
                                            <th className="px-5 py-3.5">Kelas & Prodi</th>
                                            <th className="px-5 py-3.5">Jadwal</th>
                                            <th className="px-5 py-3.5">Peserta / Pertemuan</th>
                                            <th className="px-5 py-3.5 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {schedules.map((row) => (
                                            <tr key={row.id} className="hover:bg-slate-50/70">
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <span className="rounded bg-navy-900 px-2 py-0.5 text-[11px] font-bold text-gold-300">
                                                            {row.course_code}
                                                        </span>
                                                        <span className="font-bold text-navy-950">
                                                            {row.course_name}
                                                        </span>
                                                    </div>
                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {row.credit} SKS
                                                    </p>
                                                </td>
                                                <td className="px-5 py-4 text-xs">
                                                    <p className="font-semibold text-navy-900">
                                                        Kelas {row.classroom_name}
                                                    </p>
                                                    <p className="text-slate-500">
                                                        {row.department_name}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-4 text-xs">
                                                    <p className="font-bold text-navy-900">
                                                        {row.day_of_week}, {row.start_time}–
                                                        {row.end_time}
                                                    </p>
                                                    <span className="text-slate-500">{row.room}</span>
                                                </td>
                                                <td className="px-5 py-4 text-xs text-slate-600">
                                                    <p className="font-semibold text-navy-900">
                                                        {row.participants_count} Mahasiswa
                                                    </p>
                                                    <p>{row.recorded_sections} Pertemuan terisi</p>
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Button
                                                            asChild
                                                            size="sm"
                                                            variant="outline"
                                                            className="h-8 gap-1 text-xs"
                                                        >
                                                            <a
                                                                href={route(
                                                                    'teacher.attendances.export',
                                                                    {
                                                                        schedule: row.id,
                                                                        format: 'pdf',
                                                                    },
                                                                )}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                            >
                                                                <Download className="h-3.5 w-3.5" />{' '}
                                                                PDF
                                                            </a>
                                                        </Button>
                                                        <Button
                                                            asChild
                                                            size="sm"
                                                            className="h-8 gap-1 bg-navy-900 text-xs text-white hover:bg-navy-800"
                                                        >
                                                            <Link
                                                                href={route(
                                                                    'teacher.attendances.manage',
                                                                    row.id,
                                                                )}
                                                            >
                                                                <ClipboardCheck className="h-3.5 w-3.5" />{' '}
                                                                Input Presensi
                                                            </Link>
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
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
