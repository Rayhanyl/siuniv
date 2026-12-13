import RejectKrsModal from '@/Components/domain/RejectKrsModal';
import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDateID, formatTime } from '@/lib/formatters';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Download, XCircle } from 'lucide-react';
import { useState } from 'react';

export default function StudyPlanDetailManager({
    routePrefix = 'admin',
    lockedScope = null,
    studyPlan,
}) {
    const [approveConfirmOpen, setApproveConfirmOpen] = useState(false);
    const [rejectOpen, setRejectOpen] = useState(false);
    const [processing, setProcessing] = useState(false);

    const schedules = studyPlan.schedules || [];
    const totalCredits = schedules.reduce(
        (sum, s) => sum + Number(s.course?.credit || 0),
        0,
    );
    const isPending = studyPlan.status === 'Pending';
    const isApproved = studyPlan.status === 'Approve';

    const handleApprove = () => {
        setProcessing(true);
        router.patch(
            route(`${routePrefix}.study-plans.review`, studyPlan.id),
            { status: 'Approve' },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setApproveConfirmOpen(false);
                },
            },
        );
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Detail & Review KRS</h2>}
            skeleton={<FormSkeleton fields={4} />}
        >
            <Head title={`Review KRS: ${studyPlan.student?.user?.name || 'Mahasiswa'}`} />
            <div className="py-6">
                <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={
                            lockedScope?.department_name
                                ? `Prodi ${lockedScope.department_name}`
                                : 'Review KRS Mahasiswa'
                        }
                        title={studyPlan.student?.user?.name || 'Detail KRS'}
                        description={`NIM ${studyPlan.student?.student_number || '-'} • Semester ${studyPlan.semester} • ${studyPlan.academic_year?.name || '-'} (${studyPlan.academic_year?.semester || '-'})`}
                        actions={
                            <div className="flex flex-wrap gap-2">
                                {isApproved && (
                                    <Button asChild variant="outline" size="sm" className="gap-1.5">
                                        <a
                                            href={route(
                                                `${routePrefix}.study-plans.card`,
                                                studyPlan.id,
                                            )}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <Download className="h-4 w-4" /> Kartu KRS PDF
                                        </a>
                                    </Button>
                                )}
                                <Button asChild variant="outline" size="sm" className="gap-1.5">
                                    <Link href={route(`${routePrefix}.study-plans.index`)}>
                                        <ArrowLeft className="h-4 w-4" /> Kembali
                                    </Link>
                                </Button>
                            </div>
                        }
                    />

                    <div className="grid gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:grid-cols-4">
                        <div>
                            <p className="text-xs text-slate-500">Program Studi</p>
                            <p className="mt-1 text-sm font-bold text-navy-950">
                                {studyPlan.student?.department?.name || '-'}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">Total Beban Studi</p>
                            <p className="mt-1 text-sm font-bold text-navy-950">
                                {schedules.length} Mata Kuliah ({totalCredits} SKS)
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">Status KRS</p>
                            <div className="mt-1">
                                <StatusBadge status={studyPlan.status} />
                            </div>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">Diproses Oleh</p>
                            <p className="mt-1 text-xs font-semibold text-navy-900">
                                {studyPlan.reviewer?.name || 'Belum direview'}
                            </p>
                            {studyPlan.reviewed_at && (
                                <p className="text-[11px] text-slate-500">
                                    {formatDateID(studyPlan.reviewed_at)}
                                </p>
                            )}
                        </div>
                    </div>

                    {studyPlan.notes && (
                        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-xs text-rose-800">
                            <p className="font-bold">Catatan Penolakan:</p>
                            <p className="mt-1">{studyPlan.notes}</p>
                        </div>
                    )}

                    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
                        <div className="border-b border-slate-100 px-6 py-4">
                            <h3 className="font-display text-base font-bold text-navy-950">
                                Daftar Mata Kuliah & Jadwal Dipilih
                            </h3>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-100 text-sm">
                                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3">Kode & Mata Kuliah</th>
                                        <th className="px-5 py-3">Kelas & Dosen</th>
                                        <th className="px-5 py-3">Jadwal & Ruang</th>
                                        <th className="px-5 py-3">SKS</th>
                                        <th className="px-5 py-3">Keterisian Kelas</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {schedules.map((row) => (
                                        <tr key={row.id} className="hover:bg-slate-50/70">
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-2">
                                                    <span className="rounded bg-navy-900 px-2 py-0.5 text-[11px] font-bold text-gold-300">
                                                        {row.course?.code || '-'}
                                                    </span>
                                                    <span className="font-bold text-navy-950">
                                                        {row.course?.name || '-'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 text-xs">
                                                <p className="font-semibold text-navy-900">
                                                    Kelas {row.classroom?.name || '-'}
                                                </p>
                                                <p className="text-slate-500">
                                                    {row.teacher?.user?.name || '-'}
                                                </p>
                                            </td>
                                            <td className="px-5 py-3.5 text-xs">
                                                <p className="font-bold text-navy-900">
                                                    {row.day_of_week},{' '}
                                                    {formatTime(row.start_time)}–
                                                    {formatTime(row.end_time)}
                                                </p>
                                                <span className="text-slate-500">
                                                    {row.room || '-'}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3.5 text-xs font-bold text-navy-900">
                                                {row.course?.credit ?? 0} SKS
                                            </td>
                                            <td className="px-5 py-3.5 text-xs text-slate-600">
                                                {row.approved_participants_count ?? 0} / {row.quota}{' '}
                                                mahasiswa
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {isPending && (
                            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="gap-1.5 border-rose-200 text-rose-700 hover:bg-rose-50"
                                    onClick={() => setRejectOpen(true)}
                                >
                                    <XCircle className="h-4 w-4" /> Tolak (Reject)
                                </Button>
                                <Button
                                    type="button"
                                    className="gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
                                    onClick={() => setApproveConfirmOpen(true)}
                                >
                                    <CheckCircle2 className="h-4 w-4" /> Setujui (Approve)
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={approveConfirmOpen}
                onOpenChange={setApproveConfirmOpen}
                title="Setujui Pengajuan KRS?"
                description={`KRS atas nama "${studyPlan.student?.user?.name}" (${totalCredits} SKS) akan disetujui dan mahasiswa otomatis terdaftar pada jadwal perkuliahan terpilih.`}
                confirmLabel="Ya, Setujui KRS"
                processing={processing}
                onConfirm={handleApprove}
            />

            <RejectKrsModal
                open={rejectOpen}
                onOpenChange={setRejectOpen}
                routePrefix={routePrefix}
                studyPlan={studyPlan}
            />
        </AuthenticatedLayout>
    );
}
