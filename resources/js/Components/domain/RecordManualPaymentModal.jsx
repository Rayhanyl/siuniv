import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import { Button } from '@/Components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { Input } from '@/Components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { formatRupiah } from '@/lib/formatters';
import { useForm } from '@inertiajs/react';
import { Banknote } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function RecordManualPaymentModal({
    open,
    onOpenChange,
    routePrefix = 'admin',
    fee,
    constraints = {},
}) {
    const remainingAmount = Number(fee.remaining_amount || 0);
    const mustPayFull = Boolean(constraints.must_pay_full);
    const [confirmOpen, setConfirmOpen] = useState(false);

    const { data, setData, post, errors, clearErrors, processing, reset } =
        useForm({
            amount: String(remainingAmount),
            payment_method: 'manual',
        });

    useEffect(() => {
        if (open) {
            setData('amount', String(remainingAmount));
        }
    }, [open, remainingAmount]);

    const handleRequestSubmit = (e) => {
        e.preventDefault();
        setConfirmOpen(true);
    };

    const handleConfirmedSave = () => {
        post(route(`${routePrefix}.fees.manual-payment`, fee.id), {
            preserveScroll: true,
            onSuccess: () => {
                setConfirmOpen(false);
                onOpenChange(false);
                reset();
            },
            onError: () => {
                setConfirmOpen(false);
            },
        });
    };

    return (
        <>
            <Dialog open={open && !confirmOpen} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-navy-950">
                            <Banknote className="h-5 w-5 text-emerald-600" />
                            Catat Pembayaran Manual
                        </DialogTitle>
                        <DialogDescription>
                            Catat pelunasan atau cicilan UKT yang dibayarkan langsung melalui
                            loket kampus atau transfer bank untuk{' '}
                            <strong>{fee.student?.user?.name || 'mahasiswa'}</strong>.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleRequestSubmit} className="space-y-4">
                        <div>
                            <InputLabel htmlFor="mp_method" value="Metode Pembayaran" />
                            <Select
                                value={data.payment_method}
                                onValueChange={(val) => {
                                    clearErrors('payment_method');
                                    setData('payment_method', val);
                                }}
                            >
                                <SelectTrigger id="mp_method" className="mt-1.5 h-10 bg-white">
                                    <SelectValue placeholder="Pilih metode" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="manual">Loket Kampus (Manual)</SelectItem>
                                    <SelectItem value="cash">Tunai</SelectItem>
                                    <SelectItem value="transfer">Transfer Bank Manual</SelectItem>
                                </SelectContent>
                            </Select>
                            <InputError message={errors.payment_method} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="mp_amount" value="Nominal Dibayarkan (Rp)" />
                            <Input
                                id="mp_amount"
                                type="number"
                                min={1}
                                max={remainingAmount}
                                readOnly={mustPayFull}
                                value={data.amount}
                                onChange={(e) => {
                                    clearErrors('amount');
                                    setData('amount', e.target.value);
                                }}
                                className="mt-1.5"
                                required
                            />
                            <p className="mt-1 text-[11px] text-slate-500">
                                Sisa tagihan saat ini: <strong>{formatRupiah(remainingAmount)}</strong>.
                            </p>
                            <InputError message={errors.amount} className="mt-1" />
                        </div>

                        <DialogFooter className="gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing || Number(data.amount) <= 0}
                                className="bg-navy-900 text-white hover:bg-navy-800"
                            >
                                Simpan Pembayaran
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Konfirmasi Pembayaran Manual"
                description={`Pembayaran senilai ${formatRupiah(data.amount)} akan langsung tercatat berstatus Sukses atas nama Anda sebagai verifikator.`}
                confirmLabel="Ya, Catat Pembayaran"
                processing={processing}
                onConfirm={handleConfirmedSave}
            />
        </>
    );
}
