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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { Switch } from '@/Components/ui/switch';
import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';

export default function FeeSettingModalForm({
    open,
    onOpenChange,
    feeSetting = null,
    academicYears = [],
    departments = [],
}) {
    const isEdit = Boolean(feeSetting);

    const { data, setData, post, put, transform, errors, clearErrors, processing } =
        useForm({
            academic_year_id: 'global',
            department_id: 'global',
            allow_installment: true,
            max_installments: 3,
            min_first_installment_percent: 50,
            min_installment_amount: 500000,
        });

    useEffect(() => {
        if (!open) {
            return;
        }

        clearErrors();
        setData({
            academic_year_id: feeSetting?.academic_year_id
                ? String(feeSetting.academic_year_id)
                : 'global',
            department_id: feeSetting?.department_id
                ? String(feeSetting.department_id)
                : 'global',
            allow_installment: feeSetting ? Boolean(feeSetting.allow_installment) : true,
            max_installments: feeSetting?.max_installments ?? 3,
            min_first_installment_percent:
                feeSetting?.min_first_installment_percent ?? 50,
            min_installment_amount: feeSetting?.min_installment_amount ?? 500000,
        });
    }, [open, feeSetting]); // eslint-disable-line react-hooks/exhaustive-deps

    const submit = (e) => {
        e.preventDefault();

        transform((values) => ({
            ...values,
            academic_year_id:
                values.academic_year_id === 'global' ? null : values.academic_year_id,
            department_id:
                values.department_id === 'global' ? null : values.department_id,
            max_installments: values.allow_installment ? values.max_installments : 1,
        }));

        const options = {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
        };

        if (isEdit) {
            put(route('admin.fee-settings.update', feeSetting.id), options);
        } else {
            post(route('admin.fee-settings.store'), options);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="text-navy-950">
                        {isEdit ? 'Edit Aturan Cicilan UKT' : 'Tambah Aturan Cicilan UKT'}
                    </DialogTitle>
                    <DialogDescription>
                        Kosongkan Tahun Akademik / Prodi untuk menjadikan aturan berlaku secara global.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel htmlFor="fs_ay" value="Tahun Akademik" />
                            <Select
                                value={data.academic_year_id}
                                onValueChange={(val) => {
                                    clearErrors('academic_year_id');
                                    setData('academic_year_id', val);
                                }}
                            >
                                <SelectTrigger id="fs_ay" className="mt-1.5 h-10 bg-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="global">Semua (Global)</SelectItem>
                                    {academicYears.map((ay) => (
                                        <SelectItem key={ay.id} value={String(ay.id)}>
                                            {ay.name} ({ay.semester})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.academic_year_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="fs_dept" value="Program Studi" />
                            <Select
                                value={data.department_id}
                                onValueChange={(val) => {
                                    clearErrors('department_id');
                                    setData('department_id', val);
                                }}
                            >
                                <SelectTrigger id="fs_dept" className="mt-1.5 h-10 bg-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="global">Semua Prodi (Global)</SelectItem>
                                    {departments.map((d) => (
                                        <SelectItem key={d.id} value={String(d.id)}>
                                            {d.code} &mdash; {d.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.department_id} className="mt-1" />
                        </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
                        <div>
                            <p className="text-sm font-bold text-navy-950">Izinkan Cicilan UKT</p>
                            <p className="text-xs text-slate-500">
                                Jika nonaktif, mahasiswa wajib bayar lunas 100% dalam 1 termin.
                            </p>
                        </div>
                        <Switch
                            checked={Boolean(data.allow_installment)}
                            onCheckedChange={(checked) => {
                                setData((prev) => ({
                                    ...prev,
                                    allow_installment: checked,
                                    max_installments: checked ? Math.max(2, Number(prev.max_installments) || 3) : 1,
                                }));
                            }}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                            <InputLabel htmlFor="fs_max" value="Maks. Termin" />
                            <Input
                                id="fs_max"
                                type="number"
                                min={1}
                                max={12}
                                disabled={!data.allow_installment}
                                value={data.allow_installment ? data.max_installments : 1}
                                onChange={(e) => {
                                    clearErrors('max_installments');
                                    setData('max_installments', e.target.value);
                                }}
                                className="mt-1.5"
                            />
                            <InputError message={errors.max_installments} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="fs_dp" value="Min. DP ke-1 (%)" />
                            <Input
                                id="fs_dp"
                                type="number"
                                min={10}
                                max={100}
                                value={data.min_first_installment_percent}
                                onChange={(e) => {
                                    clearErrors('min_first_installment_percent');
                                    setData('min_first_installment_percent', e.target.value);
                                }}
                                className="mt-1.5"
                            />
                            <InputError message={errors.min_first_installment_percent} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="fs_min" value="Min. Cicilan (Rp)" />
                            <Input
                                id="fs_min"
                                type="number"
                                min={0}
                                step={10000}
                                value={data.min_installment_amount}
                                onChange={(e) => {
                                    clearErrors('min_installment_amount');
                                    setData('min_installment_amount', e.target.value);
                                }}
                                className="mt-1.5"
                            />
                            <InputError message={errors.min_installment_amount} className="mt-1" />
                        </div>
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
                            {processing ? 'Menyimpan...' : 'Simpan Aturan'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
