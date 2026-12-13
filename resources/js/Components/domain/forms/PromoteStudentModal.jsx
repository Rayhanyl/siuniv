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
import { useForm } from '@inertiajs/react';
import { ArrowUpCircle, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

export default function PromoteStudentModal({
    open,
    onOpenChange,
    routePrefix = 'admin',
    lockedScope = null,
    departments = [],
    classrooms = [],
}) {
    const [eligibleCount, setEligibleCount] = useState(null);
    const [loadingPreview, setLoadingPreview] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);

    const { data, setData, post, transform, errors, clearErrors, processing, reset } =
        useForm({
            department_id: lockedScope?.department_id
                ? String(lockedScope.department_id)
                : '',
            from_semester: '1',
            batch: '',
            target_classroom_id: 'none',
        });

    useEffect(() => {
        if (lockedScope?.department_id) {
            setData('department_id', String(lockedScope.department_id));
        }
    }, [lockedScope?.department_id]);

    const filteredClassrooms = useMemo(() => {
        if (!data.department_id) {
            return [];
        }
        return classrooms.filter(
            (c) => String(c.department_id) === String(data.department_id),
        );
    }, [classrooms, data.department_id]);

    useEffect(() => {
        if (!open || !data.department_id || !data.from_semester) {
            setEligibleCount(null);
            return;
        }

        const controller = new AbortController();
        setLoadingPreview(true);

        const params = new URLSearchParams({
            department_id: data.department_id,
            from_semester: data.from_semester,
        });
        if (data.batch) {
            params.set('batch', data.batch);
        }

        const previewUrl = `${route(`${routePrefix}.students.promote-preview`)}?${params.toString()}`;

        fetch(previewUrl, {
            headers: { Accept: 'application/json' },
            signal: controller.signal,
        })
            .then((res) => (res.ok ? res.json() : { eligible_count: 0 }))
            .then((json) => {
                setEligibleCount(json.eligible_count ?? 0);
            })
            .catch(() => {})
            .finally(() => setLoadingPreview(false));

        return () => controller.abort();
    }, [open, routePrefix, data.department_id, data.from_semester, data.batch]);

    const handleRequestSubmit = (e) => {
        e.preventDefault();
        setConfirmOpen(true);
    };

    const handleConfirmedPromote = () => {
        transform((values) => ({
            ...values,
            batch: values.batch || null,
            target_classroom_id:
                values.target_classroom_id === 'none' ? null : values.target_classroom_id,
        }));

        post(route(`${routePrefix}.students.promote`), {
            preserveScroll: true,
            onSuccess: () => {
                setConfirmOpen(false);
                onOpenChange(false);
                reset('batch', 'target_classroom_id');
            },
            onError: () => {
                setConfirmOpen(false);
            },
        });
    };

    const targetSemester = Number(data.from_semester || 1) + 1;

    return (
        <>
            <Dialog open={open && !confirmOpen} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-navy-950">
                            <ArrowUpCircle className="h-5 w-5 text-gold-600" />
                            Naik Semester Massal
                        </DialogTitle>
                        <DialogDescription>
                            Naikkan semester mahasiswa berstatus <strong>Aktif</strong> secara
                            serentak berdasarkan program studi, semester asal, dan angkatan.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleRequestSubmit} className="space-y-4">
                        {lockedScope ? (
                            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
                                <p className="font-bold text-navy-900">
                                    Prodi: {lockedScope.department_name}
                                </p>
                                <p className="text-slate-500">
                                    Hanya mahasiswa aktif pada program studi Anda yang akan diproses.
                                </p>
                            </div>
                        ) : (
                            <div>
                                <InputLabel htmlFor="pr_dept" value="Program Studi" />
                                <Select
                                    value={data.department_id}
                                    onValueChange={(val) => {
                                        clearErrors('department_id');
                                        setData((prev) => ({
                                            ...prev,
                                            department_id: val,
                                            target_classroom_id: 'none',
                                        }));
                                    }}
                                >
                                    <SelectTrigger id="pr_dept" className="mt-1.5 h-10 bg-white">
                                        <SelectValue placeholder="Pilih program studi" />
                                    </SelectTrigger>
                                    <SelectContent>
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

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <InputLabel htmlFor="pr_sem" value="Semester Asal" />
                                <Input
                                    id="pr_sem"
                                    type="number"
                                    min={1}
                                    max={13}
                                    value={data.from_semester}
                                    onChange={(e) => {
                                        clearErrors('from_semester');
                                        setData('from_semester', e.target.value);
                                    }}
                                    className="mt-1.5"
                                    required
                                />
                                <InputError message={errors.from_semester} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="pr_batch" value="Filter Angkatan (Opsional)" />
                                <Input
                                    id="pr_batch"
                                    type="number"
                                    min={2000}
                                    max={2100}
                                    value={data.batch}
                                    onChange={(e) => {
                                        clearErrors('batch');
                                        setData('batch', e.target.value);
                                    }}
                                    placeholder="Semua angkatan"
                                    className="mt-1.5"
                                />
                                <InputError message={errors.batch} className="mt-1" />
                            </div>
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="pr_classroom"
                                value="Pindah ke Kelas Tujuan (Opsional)"
                            />
                            <Select
                                value={data.target_classroom_id}
                                onValueChange={(val) => {
                                    clearErrors('target_classroom_id');
                                    setData('target_classroom_id', val);
                                }}
                                disabled={!data.department_id}
                            >
                                <SelectTrigger id="pr_classroom" className="mt-1.5 h-10 bg-white">
                                    <SelectValue placeholder="Pertahankan kelas saat ini" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">
                                        Pertahankan kelas saat ini
                                    </SelectItem>
                                    {filteredClassrooms.map((c) => (
                                        <SelectItem key={c.id} value={String(c.id)}>
                                            {c.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.target_classroom_id} className="mt-1" />
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-navy-100 bg-navy-50/60 px-4 py-3 text-xs text-navy-900">
                            <Users className="h-4 w-4 shrink-0 text-navy-700" />
                            <div>
                                {loadingPreview ? (
                                    <span>Menghitung mahasiswa memenuhi syarat...</span>
                                ) : data.department_id ? (
                                    <span>
                                        Terdapat <strong>{eligibleCount ?? 0} mahasiswa aktif</strong>{' '}
                                        pada Semester {data.from_semester} yang akan naik ke{' '}
                                        <strong>Semester {targetSemester}</strong>.
                                    </span>
                                ) : (
                                    <span>Pilih program studi untuk melihat estimasi jumlah mahasiswa.</span>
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
                                disabled={!data.department_id || processing || (eligibleCount ?? 0) === 0}
                                className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                            >
                                <ArrowUpCircle className="h-4 w-4" /> Proses Naik Semester
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Konfirmasi Kenaikan Semester"
                description={`Sebanyak ${eligibleCount ?? 0} mahasiswa aktif dari Semester ${data.from_semester} akan dinaikkan ke Semester ${targetSemester}. Mahasiswa berstatus Cuti, Lulus, atau Non-Aktif tidak berubah.`}
                confirmLabel="Ya, Naikkan Sekarang"
                processing={processing}
                onConfirm={handleConfirmedPromote}
            />
        </>
    );
}
