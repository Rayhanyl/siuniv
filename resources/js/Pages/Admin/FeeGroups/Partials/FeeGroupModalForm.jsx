import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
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
import { formatRupiah } from '@/lib/formatters';
import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';

export default function FeeGroupModalForm({ open, onOpenChange, feeGroup = null }) {
    const isEdit = Boolean(feeGroup);

    const { data, setData, post, put, errors, clearErrors, processing } = useForm({
        group: '',
        amount: '',
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        clearErrors();
        setData({
            group: feeGroup?.group ?? '',
            amount: feeGroup?.amount ?? '',
        });
    }, [open, feeGroup]); // eslint-disable-line react-hooks/exhaustive-deps

    const submit = (e) => {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
        };

        if (isEdit) {
            put(route('admin.fee-groups.update', feeGroup.id), options);
        } else {
            post(route('admin.fee-groups.store'), options);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-navy-950">
                        {isEdit ? 'Edit Golongan UKT' : 'Tambah Golongan UKT'}
                    </DialogTitle>
                    <DialogDescription>
                        Perubahan nominal hanya berlaku untuk tagihan baru yang diterbitkan.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <InputLabel htmlFor="fg_group" value="Nomor Golongan (1–20)" />
                        <Input
                            id="fg_group"
                            type="number"
                            min={1}
                            max={20}
                            value={data.group}
                            onChange={(e) => {
                                clearErrors('group');
                                setData('group', e.target.value);
                            }}
                            className="mt-1.5"
                            required
                        />
                        <InputError message={errors.group} className="mt-1" />
                    </div>

                    <div>
                        <div className="flex items-center justify-between">
                            <InputLabel htmlFor="fg_amount" value="Nominal UKT per Semester (Rp)" />
                            {data.amount !== '' && (
                                <span className="text-xs font-semibold text-navy-700">
                                    {formatRupiah(data.amount)}
                                </span>
                            )}
                        </div>
                        <Input
                            id="fg_amount"
                            type="number"
                            min={0}
                            step={1000}
                            value={data.amount}
                            onChange={(e) => {
                                clearErrors('amount');
                                setData('amount', e.target.value);
                            }}
                            className="mt-1.5"
                            required
                        />
                        <InputError message={errors.amount} className="mt-1" />
                    </div>

                    <DialogFooter className="pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={processing}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Menyimpan...' : 'Simpan Golongan'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
