import EmptyState from '@/Components/shared/EmptyState';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
import { Button } from '@/Components/ui/button';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatTime, getInitials, storageUrl } from '@/lib/formatters';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CalendarCheck2, MapPin, Users } from 'lucide-react';

export default function Show({ schedule, participants = [] }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Peserta Kuliah</h2>}
            skeleton={<TableSkeleton rows={6} columns={4} />}
        >
            <Head title={`Peserta: ${schedule.course?.name || 'Jadwal'}`} />
            <div className="py-6">
                <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={`${schedule.course?.code || ''} • ${schedule.department?.name || ''}`}
                        title={schedule.course?.name || 'Detail Jadwal Mengajar'}
                        description={`Kelas ${schedule.classroom?.name || '-'} • TA ${schedule.academic_year?.name || '-'} (${schedule.academic_year?.semester || '-'})`}
                        actions={
                            <Button asChild variant="outline" size="sm" className="gap-1.5">
                                <Link href={route('teacher.schedules.index')}>
                                    <ArrowLeft className="h-4 w-4" /> Kembali ke Jadwal
                                </Link>
                            </Button>
                        }
                    />

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm">
                            <CalendarCheck2 className="h-5 w-5 text-navy-800" />
                            <div>
                                <p className="text-xs text-slate-500">Hari & Jam</p>
                                <p className="text-sm font-bold text-navy-950">
                                    {schedule.day_of_week}, {formatTime(schedule.start_time)}–
                                    {formatTime(schedule.end_time)}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm">
                            <MapPin className="h-5 w-5 text-gold-600" />
                            <div>
                                <p className="text-xs text-slate-500">Ruangan</p>
                                <p className="text-sm font-bold text-navy-950">
                                    {schedule.room || '-'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm">
                            <Users className="h-5 w-5 text-emerald-600" />
                            <div>
                                <p className="text-xs text-slate-500">Peserta KRS Disetujui</p>
                                <p className="text-sm font-bold text-navy-950">
                                    {participants.length} / {schedule.quota} Mahasiswa
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
                        <div className="border-b border-slate-100 px-6 py-4">
                            <h3 className="font-display text-base font-bold text-navy-950">
                                Daftar Mahasiswa Peserta
                            </h3>
                        </div>

                        {participants.length === 0 ? (
                            <div className="p-8">
                                <EmptyState
                                    title="Belum ada peserta disetujui"
                                    description="Mahasiswa akan muncul di daftar ini setelah KRS mereka disetujui operator."
                                />
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-100 text-sm">
                                    <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-6 py-3">#</th>
                                            <th className="px-6 py-3">Mahasiswa</th>
                                            <th className="px-6 py-3">NIM</th>
                                            <th className="px-6 py-3">Kelas</th>
                                            <th className="px-6 py-3">Semester</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {participants.map((student, idx) => (
                                            <tr key={student.id} className="hover:bg-slate-50/70">
                                                <td className="px-6 py-3.5 text-xs text-slate-500">
                                                    {idx + 1}
                                                </td>
                                                <td className="px-6 py-3.5">
                                                    <div className="flex items-center gap-3">
                                                        {student.user?.avatar ? (
                                                            <img
                                                                src={storageUrl(student.user.avatar)}
                                                                alt={student.user?.name || 'Mahasiswa'}
                                                                className="h-8 w-8 rounded-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-gold-300">
                                                                {getInitials(
                                                                    student.user?.name || 'MH',
                                                                )}
                                                            </div>
                                                        )}
                                                        <div>
                                                            <p className="font-semibold text-navy-950">
                                                                {student.user?.name || '-'}
                                                            </p>
                                                            <p className="text-xs text-slate-500">
                                                                {student.user?.email || '-'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-3.5 font-mono text-xs font-semibold text-navy-900">
                                                    {student.student_number}
                                                </td>
                                                <td className="px-6 py-3.5 text-xs text-slate-600">
                                                    {student.classroom?.name || '-'}
                                                </td>
                                                <td className="px-6 py-3.5 text-xs text-slate-600">
                                                    Semester {student.semester}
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
