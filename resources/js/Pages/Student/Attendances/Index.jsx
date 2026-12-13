import EmptyState from '@/Components/shared/EmptyState';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Index({ activeYear = null, department = null, recap = [] }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Rekap Presensi</h2>}
            skeleton={<TableSkeleton rows={5} columns={5} />}
        >
            <Head title="Rekap Presensi" />
            <div className="py-6">
                <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={department ? `Prodi ${department.name}` : 'Portal Mahasiswa'}
                        title="Rekap Kehadiran Perkuliahan"
                        description={
                            activeYear
                                ? `Tahun Akademik ${activeYear.name} (${activeYear.semester})`
                                : 'Belum ada tahun akademik aktif.'
                        }
                    />

                    {recap.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200/90 bg-white p-8 shadow-sm">
                            <EmptyState
                                title="Belum ada rekap presensi"
                                description="Rekap presensi akan tampil setelah KRS Anda disetujui dan dosen mengisi kehadiran kelas."
                            />
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {recap.map((item) => (
                                <div
                                    key={item.schedule_id}
                                    className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="rounded bg-navy-900 px-2 py-0.5 text-[11px] font-bold text-gold-300">
                                                    {item.course_code}
                                                </span>
                                                <h3 className="font-display text-base font-bold text-navy-950">
                                                    {item.course_name}
                                                </h3>
                                            </div>
                                            <p className="mt-1 text-xs text-slate-500">
                                                {item.credit} SKS • Kelas {item.classroom_name} •
                                                Dosen: {item.teacher_name}
                                            </p>
                                        </div>

                                        <div className="text-right">
                                            <StatusBadge
                                                status={
                                                    item.total_sessions === 0
                                                        ? 'Pending'
                                                        : item.percentage >= 75
                                                          ? 'Approve'
                                                          : 'Tertunda'
                                                }
                                                label={`${item.percentage}% Hadir (${item.present_count}/${item.total_sessions})`}
                                            />
                                        </div>
                                    </div>

                                    {item.sessions.length > 0 ? (
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            {item.sessions.map((s) => (
                                                <span
                                                    key={s.section}
                                                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                                                        s.status
                                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                            : 'border-rose-200 bg-rose-50 text-rose-700'
                                                    }`}
                                                >
                                                    P{s.section}: {s.status ? 'Hadir' : 'Alpa'}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="mt-3 text-xs text-slate-500">
                                            Dosen belum mencatat pertemuan untuk kelas ini.
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
