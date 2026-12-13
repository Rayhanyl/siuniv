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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { useForm } from '@inertiajs/react';
import { Receipt, Users } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function GenerateFeesModal({
    open,
    onOpenChange,
    routePrefix = 'admin',
    lockedScope = null,
    academicYears = [],
    departments = [],
}) {
    const defaultYearId = academicYears.find((y) => y.is_active)?.id ?? academicYears[0]?.id;
    const [eligibleCount, setEligibleCount] = useState(null);
    const [loadingPreview, setLoadingPreview] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);

    const { data, setData, post, transform, errors, clearErrors, processing } =
        useForm({
            academic_year_id: defaultYearId ? String(defaultYearId) : '',
            department_id: lockedScope?.department_id
                ? String(lockedScope.department_id)
                : 'all',
        });

    useEffect(() => {
        if (lockedScope?.department_id) {
            setData('department_id', String(lockedScope.department_id));
        }
    }, [lockedScope?.department_id]);

    useEffect(() => {
        if (!open || !data.academic_year_id) {
            setEligibleCount(null);
            return;
        }

        const controller = new AbortController();
        setLoadingPreview(true);

        const params = new URLSearchParams({
            academic_year_id: data.academic_year_id,
        });
        if (data.department_id && data.department_id !== 'all') {
            params.set('department_id', data.department_id);
        }

        fetch(`${route(`${routePrefix}.fees.generate-preview`)}?${params.toString()}`, {
            headers: { Accept: 'application/json' },
            signal: controller.signal,
        })
            .then((res) => (res.ok ? res.json() : { eligible_count: 0 }))
            .then((json) => setEligibleCount(json.eligible_count ?? 0))
            .catch(() => {})
            .finally(() => setLoadingPreview(false));

        return () => controller.abort();
    }, [open, routePrefix, data.academic_year_id, data.department_id]);

    const handleRequestSubmit = (e) => {
        e.preventDefault();
        setConfirmOpen(true);
    };

    const handleConfirmGenerate = () => {
        transform((values) => ({
            ...values,
            department_id: values.department_id === 'all' ? null : values.department_id,
        }));

        post(route(`${routePrefix}.fees.generate`), {
            preserveScroll: true,
            onSuccess: () => {
                setConfirmOpen(false);
                onOpenChange(false);
            },
            onError: () => {
                setConfirmOpen(false);
            },
        });
    };

    return (
        <>
            <Dialog open={open && !confirmOpen} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-navy-950">
                            <Receipt className="h-5 w-5 text-gold-600" />
                            Terbitkan Tagihan UKT Massal
                        </DialogTitle>
                        <DialogDescription>
                            Tagihan otomatis dibuat berdasarkan golongan UKT masing-masing
                            mahasiswa berstatus <strong>Aktif</strong> yang belum memiliki tagihan.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleRequestSubmit} className="space-y-4">
                        <div>
                            <InputLabel htmlFor="gf_year" value="Tahun Akademik" />
                            <Select
                                value={data.academic_year_id}
                                onValueChange={(val) => {
                                    clearErrors('academic_year_id');
                                    setData('academic_year_id', val);
                                }}
                            >
                                <SelectTrigger id="gf_year" className="mt-1.5 h-10 bg-white">
                                    <SelectValue placeholder="Pilih tahun akademik" />
                                </SelectTrigger>
                                <SelectContent>
                                    {academicYears.map((y) => (
                                        <SelectItem key={y.id} value={String(y.id)}>
                                            {y.name} ({y.semester}){y.is_active ? ' — Aktif' : ''}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.academic_year_id} className="mt-1" />
                        </div>

                        {lockedScope ? (
                            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
                                <p className="font-bold text-navy-900">
                                    Prodi: {lockedScope.department_name}
                                </p>
                                <p className="text-slate-500">
                                    Tagihan hanya diterbitkan untuk mahasiswa aktif pada prodi Anda.
                                </p>
                            </div>
                        ) : (
                            <div>
                                <InputLabel htmlFor="gf_dept" value="Filter Program Studi (Opsional)" />
                                <Select
                                    value={data.department_id}
                                    onValueChange={(val) => {
                                        clearErrors('department_id');
                                        setData('department_id', val);
                                    }}
                                >
                                    <SelectTrigger id="gf_dept" className="mt-1.5 h-10 bg-white">
                                        <SelectValue placeholder="Semua Program Studi" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Program Studi</SelectItem>
                                        {departments.map((d) => (
                                            <SelectItem key={d.id} value={String(d.id)}>
                                                {d.code} — {d.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.department_id} className="mt-1" />
                            </div>
                        )}

                        <div className="flex items-center gap-3 rounded-xl border border-navy-100 bg-navy-50/60 px-4 py-3 text-xs text-navy-900">
                            <Users className="h-4 w-4 shrink-0 text-navy-700" />
                            <div>
                                {loadingPreview ? (
                                    <span>Menghitung mahasiswa penerima tagihan...</span>
                                ) : (
                                    <span>
                                        Terdapat <strong>{eligibleCount ?? 0} mahasiswa aktif</strong>{' '}
                                        yang belum memiliki tagihan UKT pada tahun akademik ini.
                                    </span>
                                )}
                            </div>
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
                                disabled={!data.academic_year_id || processing || (eligibleCount ?? 0) === 0}
                                className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                            >
                                Terbitkan Sekarang
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Konfirmasi Penerbitan Tagihan UKT"
                description={`Sebanyak ${eligibleCount ?? 0} tagihan UKT baru akan diterbitkan sesuai nominal golongan UKT masing-masing mahasiswa.`}
                confirmLabel="Ya, Terbitkan"
                processing={processing}
                onConfirm={handleConfirmGenerate}
            />
        </>
    );
}
