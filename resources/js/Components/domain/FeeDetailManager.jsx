import FeeInstallmentHistory from '@/Components/domain/FeeInstallmentHistory';
import FeeSummaryCard from '@/Components/domain/FeeSummaryCard';
import RecordManualPaymentModal from '@/Components/domain/RecordManualPaymentModal';
import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import { Button } from '@/Components/ui/button';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatRupiah } from '@/lib/formatters';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Banknote } from 'lucide-react';
import { useState } from 'react';

export default function FeeDetailManager({
    routePrefix = 'admin',
    lockedScope = null,
    fee,
    setting,
    constraints = {},
}) {
    const [manualOpen, setManualOpen] = useState(false);
    const canRecordManual =
        Number(fee.remaining_amount || 0) > 0 && !constraints.has_pending;

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Detail Tagihan UKT</h2>}
            skeleton={<FormSkeleton fields={4} />}
        >
            <Head title={`Detail Tagihan: ${fee.fee_code}`} />
            <div className="py-6">
                <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={
                            lockedScope?.department_name
                                ? `Prodi ${lockedScope.department_name}`
                                : 'Keuangan Akademik'
                        }
                        title={`Rincian Tagihan ${fee.fee_code}`}
                        description="Kelola status cicilan tertunda, catat pembayaran loket manual, atau unduh kwitansi UKT."
                        actions={
                            <div className="flex flex-wrap gap-2">
                                {canRecordManual && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={() => setManualOpen(true)}
                                        className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                                    >
                                        <Banknote className="h-4 w-4" /> Catat Pembayaran Manual
                                    </Button>
                                )}
                                <Button asChild variant="outline" size="sm" className="gap-1.5">
                                    <Link href={route(`${routePrefix}.fees.index`)}>
                                        <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar
                                    </Link>
                                </Button>
                            </div>
                        }
                    />

                    <FeeSummaryCard fee={fee} routePrefix={routePrefix} />

                    {setting && (
                        <div className="rounded-2xl border border-slate-200/90 bg-slate-50 px-5 py-3.5 text-xs text-slate-600">
                            <span className="font-bold text-navy-900">Kebijakan Cicilan Berlaku:</span>{' '}
                            {setting.allow_installment
                                ? `Maksimal ${setting.max_installments}x termin • Minimal DP ke-1 sebesar ${setting.min_first_installment_percent}% • Minimal cicilan ${formatRupiah(setting.min_installment_amount)}`
                                : 'Wajib bayar lunas 1x transaksi'}
                        </div>
                    )}

                    <FeeInstallmentHistory
                        fee={fee}
                        routePrefix={routePrefix}
                        canVerify={true}
                    />
                </div>
            </div>

            <RecordManualPaymentModal
                open={manualOpen}
                onOpenChange={setManualOpen}
                routePrefix={routePrefix}
                fee={fee}
                constraints={constraints}
            />
        </AuthenticatedLayout>
    );
}
