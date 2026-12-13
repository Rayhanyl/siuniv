import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import EmptyState from '@/Components/shared/EmptyState';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import { formatDateID, formatRupiah } from '@/lib/formatters';
import { router } from '@inertiajs/react';
import { CheckCircle2, CreditCard, RefreshCw, XCircle } from 'lucide-react';
import { useState } from 'react';

export default function FeeInstallmentHistory({
    fee,
    routePrefix = 'student',
    canVerify = false,
    isStudentOwner = false,
    activePendingSnapToken = null,
    onContinueSnap = null,
}) {
    const [actionState, setActionState] = useState(null);
    const [processing, setProcessing] = useState(false);

    const installments = fee.installments || [];

    const handleConfirmAction = () => {
        if (!actionState) {
            return;
        }

        setProcessing(true);

        if (actionState.type === 'verify') {
            router.patch(
                route(`${routePrefix}.fees.verify`, [fee.id, actionState.item.id]),
                { status: actionState.status },
                {
                    preserveScroll: true,
                    onFinish: () => {
                        setProcessing(false);
                        setActionState(null);
                    },
                },
            );
            return;
        }

        if (actionState.type === 'cancel') {
            router.delete(route('student.fees.cancel', [fee.id, actionState.item.id]), {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setActionState(null);
                },
            });
        }
    };

    const handleSync = (item) => {
        router.post(
            route('student.fees.sync', [fee.id, item.id]),
            {},
            { preserveScroll: true },
        );
    };

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-4">
                <h3 className="font-display text-base font-bold text-navy-950">
                    Riwayat Transaksi & Cicilan
                </h3>
                <p className="text-xs text-slate-500">
                    Seluruh percobaan pembayaran dan status verifikasinya tercatat secara kronologis.
                </p>
            </div>

            {installments.length === 0 ? (
                <div className="p-8">
                    <EmptyState
                        title="Belum ada transaksi pembayaran"
                        description="Riwayat cicilan atau pelunasan akan tampil di sini setelah transaksi dibuat."
                    />
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100 text-sm">
                        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                            <tr>
                                <th className="px-5 py-3">Termin</th>
                                <th className="px-5 py-3">ID Order</th>
                                <th className="px-5 py-3">Nominal</th>
                                <th className="px-5 py-3">Metode & Verifikator</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {installments.map((item) => {
                                const isPending = item.status === 'Tertunda';

                                return (
                                    <tr key={item.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5 text-xs font-bold text-navy-900">
                                            Termin #{item.installment_number}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <p className="font-mono text-xs text-slate-700">
                                                {item.order_id}
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                                {item.paid_at
                                                    ? `Lunas: ${formatDateID(item.paid_at)}`
                                                    : `Dibuat: ${formatDateID(item.created_at)}`}
                                            </p>
                                        </td>
                                        <td className="px-5 py-3.5 text-xs font-bold text-navy-950">
                                            {formatRupiah(item.amount)}
                                        </td>
                                        <td className="px-5 py-3.5 text-xs text-slate-600">
                                            <p className="uppercase">{item.payment_method || '-'}</p>
                                            <p className="text-[11px] text-slate-500">
                                                {item.verifier?.name
                                                    ? `Verifikator: ${item.verifier.name}`
                                                    : item.status === 'Sukses'
                                                      ? 'Gateway Midtrans'
                                                      : '-'}
                                            </p>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <StatusBadge status={item.status} />
                                        </td>
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="flex justify-end gap-1.5">
                                                {canVerify && isPending && (
                                                    <>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            className="h-8 gap-1 border-emerald-200 text-xs text-emerald-700 hover:bg-emerald-50"
                                                            onClick={() =>
                                                                setActionState({
                                                                    type: 'verify',
                                                                    status: 'Sukses',
                                                                    item,
                                                                })
                                                            }
                                                        >
                                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                                            Setujui
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            className="h-8 gap-1 border-rose-200 text-xs text-rose-700 hover:bg-rose-50"
                                                            onClick={() =>
                                                                setActionState({
                                                                    type: 'verify',
                                                                    status: 'Gagal',
                                                                    item,
                                                                })
                                                            }
                                                        >
                                                            <XCircle className="h-3.5 w-3.5" />
                                                            Tolak
                                                        </Button>
                                                    </>
                                                )}

                                                {isStudentOwner && isPending && (
                                                    <>
                                                        {activePendingSnapToken && onContinueSnap && (
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                className="h-8 gap-1 bg-navy-900 text-xs text-white hover:bg-navy-800"
                                                                onClick={() =>
                                                                    onContinueSnap(
                                                                        activePendingSnapToken,
                                                                    )
                                                                }
                                                            >
                                                                <CreditCard className="h-3.5 w-3.5" />
                                                                Lanjut Bayar
                                                            </Button>
                                                        )}
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            className="h-8 gap-1 text-xs"
                                                            onClick={() => handleSync(item)}
                                                        >
                                                            <RefreshCw className="h-3.5 w-3.5" />
                                                            Cek Status
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            className="h-8 gap-1 border-rose-200 text-xs text-rose-700 hover:bg-rose-50"
                                                            onClick={() =>
                                                                setActionState({
                                                                    type: 'cancel',
                                                                    item,
                                                                })
                                                            }
                                                        >
                                                            Batalkan
                                                        </Button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <ConfirmDialog
                open={Boolean(actionState)}
                onOpenChange={(open) => !open && setActionState(null)}
                title={
                    actionState?.type === 'cancel'
                        ? 'Batalkan Transaksi Tertunda?'
                        : actionState?.status === 'Sukses'
                          ? 'Verifikasi Pembayaran Sukses?'
                          : 'Tandai Transaksi Gagal?'
                }
                description={
                    actionState?.type === 'cancel'
                        ? `Transaksi ${actionState?.item?.order_id} senilai ${formatRupiah(actionState?.item?.amount)} akan dibatalkan.`
                        : `Transaksi Termin #${actionState?.item?.installment_number} (${actionState?.item?.order_id}) senilai ${formatRupiah(actionState?.item?.amount)} akan ditandai sebagai ${actionState?.status}.`
                }
                confirmLabel={
                    actionState?.type === 'cancel'
                        ? 'Ya, Batalkan'
                        : `Ya, Tandai ${actionState?.status}`
                }
                variant={
                    actionState?.type === 'cancel' || actionState?.status === 'Gagal'
                        ? 'destructive'
                        : 'default'
                }
                processing={processing}
                onConfirm={handleConfirmAction}
            />
        </div>
    );
}
