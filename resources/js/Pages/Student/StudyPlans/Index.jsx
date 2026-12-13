import InputError from '@/Components/InputError';
import KrsScheduleTable, {
    analyzeSelectedSchedules,
} from '@/Components/domain/KrsScheduleTable';
import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import EmptyState from '@/Components/shared/EmptyState';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDateID, formatTime } from '@/lib/formatters';
import { Head, Link, useForm } from '@inertiajs/react';
import { AlertCircle, CreditCard, Download, Lock, Send } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

export default function Index({
    student,
    activeYear = null,
    eligibility = {},
    maxCredits = 24,
    currentPlan = null,
    availableSchedules = [],
    history = [],
}) {
    const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);

    const initialIds = useMemo(
        () => (currentPlan?.schedules || []).map((s) => s.id),
        [currentPlan?.id],
    );

    const { data, setData, post, errors, clearErrors, processing } = useForm({
        schedule_ids: initialIds,
    });

    useEffect(() => {
        setData('schedule_ids', initialIds);
    }, [initialIds]);

    const analysis = useMemo(
        () => analyzeSelectedSchedules(availableSchedules, data.schedule_ids, maxCredits),
        [availableSchedules, data.schedule_ids, maxCredits],
    );

    const isApproved = currentPlan?.status === 'Approve';
    const canEditForm = Boolean(eligibility.can_take_krs) && !isApproved;

    const handleToggleSchedule = (scheduleId) => {
        if (!canEditForm) {
            return;
        }
        clearErrors('schedule_ids');
        clearErrors('krs');

        const exists = data.schedule_ids.includes(scheduleId);
        const nextIds = exists
            ? data.schedule_ids.filter((id) => id !== scheduleId)
            : [...data.schedule_ids, scheduleId];

        setData('schedule_ids', nextIds);
    };

    const handleConfirmedSubmit = () => {
        post(route('student.study-plans.store'), {
            preserveScroll: true,
            onFinish: () => setConfirmSubmitOpen(false),
        });
    };

    const approvedSchedules = currentPlan?.schedules || [];
    const approvedCredits = approvedSchedules.reduce(
        (sum, s) => sum + Number(s.course?.credit || 0),
        0,
    );

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Pengajuan KRS</h2>}
            skeleton={<TableSkeleton rows={6} columns={5} />}
        >
            <Head title="Pengajuan KRS" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={
                            student?.department?.name
                                ? `Prodi ${student.department.name}`
                                : 'Portal Mahasiswa'
                        }
                        title="Kartu Rencana Studi (KRS)"
                        description={
                            activeYear
                                ? `Tahun Akademik ${activeYear.name} (${activeYear.semester}) • Semester ${student?.semester} • Batas Maksimal ${maxCredits} SKS`
                                : 'Belum ada tahun akademik aktif.'
                        }
                        actions={
                            isApproved && (
                                <Button
                                    asChild
                                    className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                                >
                                    <a
                                        href={route('student.study-plans.card', currentPlan.id)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <Download className="h-4 w-4" /> Unduh Kartu KRS PDF
                                    </a>
                                </Button>
                            )
                        }
                    />

                    {!eligibility.can_take_krs && !isApproved && (
                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-xs text-amber-900">
                            <div className="space-y-1">
                                <p className="flex items-center gap-1.5 text-sm font-bold">
                                    <AlertCircle className="h-4 w-4 text-amber-700" />
                                    Pengisian KRS Belum Dapat Dilakukan
                                </p>
                                {(eligibility.reasons || []).map((reason, idx) => (
                                    <p key={idx}>• {reason}</p>
                                ))}
                            </div>

                            {!eligibility.has_paid_dp && (
                                <Button
                                    asChild
                                    size="sm"
                                    className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                                >
                                    <Link
                                        href={
                                            eligibility.fee_id
                                                ? route('student.fees.show', eligibility.fee_id)
                                                : route('student.fees.index')
                                        }
                                    >
                                        <CreditCard className="h-4 w-4" /> Bayar UKT Sekarang
                                    </Link>
                                </Button>
                            )}
                        </div>
                    )}

                    {currentPlan && (
                        <div className="rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-sm">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <StatusBadge status={currentPlan.status} />
                                    <p className="text-xs text-slate-600">
                                        {currentPlan.status === 'Pending' &&
                                            'Pengajuan KRS Anda sedang menunggu persetujuan Operator Program Studi.'}
                                        {currentPlan.status === 'Approve' &&
                                            `KRS telah disetujui${currentPlan.reviewer?.name ? ` oleh ${currentPlan.reviewer.name}` : ''} dan terkunci.`}
                                        {currentPlan.status === 'Reject' &&
                                            'KRS ditolak. Silakan perbaiki pilihan jadwal di bawah lalu ajukan ulang.'}
                                    </p>
                                </div>
                                {isApproved && (
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                                        <Lock className="h-3.5 w-3.5" /> Terkunci
                                    </span>
                                )}
                            </div>

                            {currentPlan.notes && (
                                <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
                                    <strong>Catatan Revisi:</strong> {currentPlan.notes}
                                </div>
                            )}
                        </div>
                    )}

                    {isApproved ? (
                        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
                            <div className="border-b border-slate-100 px-6 py-4">
                                <h3 className="font-display text-base font-bold text-navy-950">
                                    Mata Kuliah Disetujui ({approvedSchedules.length} MK •{' '}
                                    {approvedCredits} SKS)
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
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {approvedSchedules.map((row) => (
                                            <tr key={row.id} className="hover:bg-slate-50/70">
                                                <td className="px-5 py-3.5">
                                                    <span className="rounded bg-navy-900 px-2 py-0.5 text-[11px] font-bold text-gold-300">
                                                        {row.course?.code || '-'}
                                                    </span>{' '}
                                                    <span className="font-bold text-navy-950">
                                                        {row.course?.name || '-'}
                                                    </span>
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
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : availableSchedules.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200/90 bg-white p-8 shadow-sm">
                            <EmptyState
                                title="Jadwal kuliah prodi belum tersedia"
                                description="Silakan hubungi Operator Program Studi jika jadwal mata kuliah semester berjalan belum diterbitkan."
                            />
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <KrsScheduleTable
                                schedules={availableSchedules}
                                selectedIds={data.schedule_ids}
                                onToggle={handleToggleSchedule}
                                maxCredits={maxCredits}
                                disabled={!canEditForm}
                            />

                            <InputError message={errors.schedule_ids || errors.krs} />

                            {canEditForm && (
                                <div className="flex justify-end">
                                    <Button
                                        type="button"
                                        disabled={analysis.hasError || processing}
                                        onClick={() => setConfirmSubmitOpen(true)}
                                        className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                                    >
                                        <Send className="h-4 w-4" />
                                        {currentPlan
                                            ? 'Kirim Ulang Pengajuan KRS'
                                            : 'Ajukan KRS Sekarang'}
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}

                    {history.length > 0 && (
                        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
                            <div className="border-b border-slate-100 px-6 py-4">
                                <h3 className="font-display text-base font-bold text-navy-950">
                                    Riwayat Pengajuan KRS
                                </h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-100 text-sm">
                                    <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-5 py-3">Tahun Akademik</th>
                                            <th className="px-5 py-3">Semester</th>
                                            <th className="px-5 py-3">Total SKS</th>
                                            <th className="px-5 py-3">Status</th>
                                            <th className="px-5 py-3">Tanggal</th>
                                            <th className="px-5 py-3 text-right">Kartu KRS</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {history.map((plan) => {
                                            const credits = (plan.schedules || []).reduce(
                                                (sum, s) => sum + Number(s.course?.credit || 0),
                                                0,
                                            );
                                            return (
                                                <tr key={plan.id}>
                                                    <td className="px-5 py-3 text-xs font-semibold text-navy-900">
                                                        {plan.academic_year?.name || '-'} (
                                                        {plan.academic_year?.semester || '-'})
                                                    </td>
                                                    <td className="px-5 py-3 text-xs text-slate-600">
                                                        Semester {plan.semester}
                                                    </td>
                                                    <td className="px-5 py-3 text-xs font-bold text-navy-900">
                                                        {credits} SKS
                                                    </td>
                                                    <td className="px-5 py-3">
                                                        <StatusBadge status={plan.status} />
                                                    </td>
                                                    <td className="px-5 py-3 text-xs text-slate-500">
                                                        {formatDateID(plan.created_at)}
                                                    </td>
                                                    <td className="px-5 py-3 text-right">
                                                        {plan.status === 'Approve' ? (
                                                            <a
                                                                href={route(
                                                                    'student.study-plans.card',
                                                                    plan.id,
                                                                )}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-1 text-xs font-semibold text-navy-800 hover:text-gold-600"
                                                            >
                                                                <Download className="h-3.5 w-3.5" /> PDF
                                                            </a>
                                                        ) : (
                                                            <span className="text-xs text-slate-400">
                                                                -
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <ConfirmDialog
                open={confirmSubmitOpen}
                onOpenChange={setConfirmSubmitOpen}
                title="Konfirmasi Pengajuan KRS"
                description={`Anda akan mengajukan ${analysis.selectedCount} mata kuliah dengan total ${analysis.totalCredits} SKS untuk ditinjau Operator Program Studi.`}
                confirmLabel="Ya, Ajukan KRS"
                processing={processing}
                onConfirm={handleConfirmedSubmit}
            />
        </AuthenticatedLayout>
    );
}
