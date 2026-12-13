import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import FeeInstallmentHistory from '@/Components/domain/FeeInstallmentHistory';
import FeeSummaryCard from '@/Components/domain/FeeSummaryCard';
import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { useMidtransSnap } from '@/hooks/useMidtransSnap';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatRupiah } from '@/lib/formatters';
import { Head, Link, router } from '@inertiajs/react';
import axios from 'axios';
import { ArrowLeft, CreditCard, Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function Show({
    fee,
    constraints = {},
    activePendingSnapToken = null,
    midtrans = {},
}) {
    const remainingAmount = Number(fee.remaining_amount || 0);
    const mustPayFull = Boolean(constraints.must_pay_full);
    const minPayable = Number(constraints.min_payable_amount || 1);

    const [mode, setMode] = useState('full');
    const [amount, setAmount] = useState(String(remainingAmount));
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        if (mustPayFull) {
            setMode('full');
        }
        setAmount(String(remainingAmount));
    }, [remainingAmount, mustPayFull]);

    const { openSnap } = useMidtransSnap({
        snapUrl: midtrans.snap_url,
        clientKey: midtrans.client_key,
        enabled: Boolean(midtrans.configured),
    });

    const handleModeChange = (nextMode) => {
        setErrorMsg('');
        setMode(nextMode);
        if (nextMode === 'full') {
            setAmount(String(remainingAmount));
        } else {
            setAmount(String(minPayable));
        }
    };

    const launchSnapPopup = (snapToken) => {
        const opened = openSnap(snapToken, {
            onSuccess: () => {
                toast.info(
                    'Pembayaran diterima gateway. Menunggu konfirmasi akhir dari server...',
                );
                router.reload({
                    only: ['fee', 'constraints', 'activePendingSnapToken', 'checkFee'],
                });
            },
            onPending: () => {
                toast.info('Transaksi berstatus menunggu pembayaran.');
                router.reload({
                    only: ['fee', 'constraints', 'activePendingSnapToken'],
                });
            },
            onError: () => {
                toast.error('Pembayaran tidak berhasil diselesaikan.');
                router.reload({
                    only: ['fee', 'constraints', 'activePendingSnapToken'],
                });
            },
            onClose: () => {
                router.reload({
                    only: ['fee', 'constraints', 'activePendingSnapToken'],
                });
            },
        });

        if (!opened) {
            toast.info(
                'Popup Midtrans belum siap. Anda dapat menekan "Lanjut Bayar" atau "Cek Status" pada riwayat transaksi.',
            );
            router.reload({
                only: ['fee', 'constraints', 'activePendingSnapToken'],
            });
        }
    };

    const handlePaySubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');

        const numericAmount = mode === 'full' ? remainingAmount : Number(amount);

        if (!Number.isInteger(numericAmount) || numericAmount < minPayable || numericAmount > remainingAmount) {
            setErrorMsg(
                `Nominal pembayaran harus antara ${formatRupiah(minPayable)} hingga ${formatRupiah(remainingAmount)}.`,
            );
            return;
        }

        setSubmitting(true);
        try {
            const response = await axios.post(route('student.fees.pay', fee.id), {
                amount: numericAmount,
            });
            const token = response.data?.snap_token;
            if (token) {
                launchSnapPopup(token);
            }
        } catch (err) {
            const serverErrors = err.response?.data?.errors;
            const firstMsg =
                serverErrors?.amount?.[0] ||
                serverErrors?.payment?.[0] ||
                err.response?.data?.message ||
                'Gagal memproses pengajuan pembayaran.';
            setErrorMsg(firstMsg);
            toast.error(firstMsg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Pembayaran Tagihan UKT</h2>}
            skeleton={<FormSkeleton fields={4} />}
        >
            <Head title={`Tagihan ${fee.fee_code}`} />
            <div className="py-6">
                <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Pembayaran UKT"
                        title={`Tagihan ${fee.fee_code}`}
                        description={`Semester ${fee.semester} • ${fee.academic_year?.name || '-'} (${fee.academic_year?.semester || '-'})`}
                        actions={
                            <Button asChild variant="outline" size="sm" className="gap-1.5">
                                <Link href={route('student.fees.index')}>
                                    <ArrowLeft className="h-4 w-4" /> Kembali
                                </Link>
                            </Button>
                        }
                    />

                    <FeeSummaryCard fee={fee} routePrefix="student" />

                    {constraints.can_pay && (
                        <form
                            onSubmit={handlePaySubmit}
                            className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm"
                        >
                            <div>
                                <h3 className="font-display text-base font-bold text-navy-950">
                                    Ajukan Pembayaran UKT
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Pilih pembayaran lunas atau cicilan bertahap sesuai aturan program studi Anda.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    onClick={() => handleModeChange('full')}
                                    className={`rounded-xl border px-4 py-2.5 text-left text-xs transition ${
                                        mode === 'full'
                                            ? 'border-navy-900 bg-navy-900 text-white'
                                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                    }`}
                                >
                                    <p className="font-bold">Bayar Lunas Sekaligus</p>
                                    <p className="opacity-80">{formatRupiah(remainingAmount)}</p>
                                </button>

                                {!mustPayFull && constraints.allow_installment && (
                                    <button
                                        type="button"
                                        onClick={() => handleModeChange('installment')}
                                        className={`rounded-xl border px-4 py-2.5 text-left text-xs transition ${
                                            mode === 'installment'
                                                ? 'border-navy-900 bg-navy-900 text-white'
                                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                        }`}
                                    >
                                        <p className="font-bold">Bayar Cicilan</p>
                                        <p className="opacity-80">
                                            Minimal {formatRupiah(minPayable)}
                                        </p>
                                    </button>
                                )}
                            </div>

                            {mode === 'installment' && (
                                <div className="max-w-sm">
                                    <InputLabel htmlFor="pay_amount" value="Nominal Cicilan (Rp)" />
                                    <Input
                                        id="pay_amount"
                                        type="number"
                                        min={minPayable}
                                        max={remainingAmount}
                                        value={amount}
                                        onChange={(e) => {
                                            setErrorMsg('');
                                            setAmount(e.target.value);
                                        }}
                                        className="mt-1.5"
                                        required
                                    />
                                    <p className="mt-1 text-[11px] text-slate-500">
                                        Rentang valid: {formatRupiah(minPayable)} s/d{' '}
                                        {formatRupiah(remainingAmount)}.
                                    </p>
                                </div>
                            )}

                            {!midtrans.configured && (
                                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                                    <p>
                                        Kredensial Midtrans Snap belum dikonfigurasi pada server
                                        lokal. Hubungi admin atau minta verifikasi manual operator.
                                    </p>
                                </div>
                            )}

                            <InputError message={errorMsg} />

                            <div>
                                <Button
                                    type="submit"
                                    disabled={submitting || !midtrans.configured}
                                    className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                                >
                                    <CreditCard className="h-4 w-4" />
                                    {submitting
                                        ? 'Memproses...'
                                        : `Bayar Sekarang (${formatRupiah(mode === 'full' ? remainingAmount : Number(amount || 0))})`}
                                </Button>
                            </div>
                        </form>
                    )}

                    <FeeInstallmentHistory
                        fee={fee}
                        routePrefix="student"
                        isStudentOwner={true}
                        activePendingSnapToken={activePendingSnapToken}
                        onContinueSnap={launchSnapPopup}
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
