import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import EmptyState from '@/Components/shared/EmptyState';
import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({
    weightConfigs = [],
    courses = [],
    academicYears = [],
}) {
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, post, transform, errors, clearErrors, processing } =
        useForm({
            scope_type: 'course',
            course_id: courses[0]?.id ? String(courses[0].id) : '',
            academic_year_id: 'all',
            components: [
                { category: 'Tugas', weight: 30 },
                { category: 'UTS', weight: 30 },
                { category: 'UAS', weight: 40 },
            ],
        });

    const totalWeight = data.components.reduce(
        (sum, c) => sum + (parseFloat(c.weight) || 0),
        0,
    );
    const isTotalExact = Math.abs(totalWeight - 100) < 0.01;

    const addComponent = () => {
        setData('components', [...data.components, { category: '', weight: 0 }]);
    };

    const removeComponent = (idx) => {
        if (data.components.length <= 1) {
            return;
        }
        setData(
            'components',
            data.components.filter((_, i) => i !== idx),
        );
    };

    const updateComponent = (idx, field, value) => {
        clearErrors('components');
        setData(
            'components',
            data.components.map((row, i) =>
                i === idx ? { ...row, [field]: value } : row,
            ),
        );
    };

    const submit = (e) => {
        e.preventDefault();
        transform((values) => ({
            ...values,
            academic_year_id:
                values.academic_year_id === 'all' ? null : values.academic_year_id,
        }));
        post(route('teacher.grading-configs.weights.save'), { preserveScroll: true });
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }
        setDeleting(true);
        router.delete(route('teacher.grading-configs.weights.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Bobot Penilaian Mata Kuliah</h2>}
            skeleton={<FormSkeleton fields={5} />}
        >
            <Head title="Bobot Penilaian Mata Kuliah" />
            <div className="py-6">
                <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Portal Dosen"
                        title="Override Bobot Penilaian Mata Kuliah"
                        description="Sesuaikan persentase komponen nilai (Tugas, UTS, UAS, Presensi, Kuis) khusus mata kuliah yang Anda ampu. Total wajib 100%."
                    />

                    {courses.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200/90 bg-white p-8 shadow-sm">
                            <EmptyState
                                title="Belum ada mata kuliah diampu"
                                description="Anda belum ditugaskan mengampu mata kuliah apa pun saat ini."
                            />
                        </div>
                    ) : (
                        <form
                            onSubmit={submit}
                            className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm"
                        >
                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <InputLabel htmlFor="tc_course" value="Mata Kuliah" />
                                    <Select
                                        value={data.course_id}
                                        onValueChange={(val) => {
                                            clearErrors('course_id');
                                            setData('course_id', val);
                                        }}
                                    >
                                        <SelectTrigger id="tc_course" className="mt-1.5 h-10 bg-white">
                                            <SelectValue placeholder="Pilih mata kuliah" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {courses.map((c) => (
                                                <SelectItem key={c.id} value={String(c.id)}>
                                                    {c.code} — {c.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.course_id} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="tc_year" value="Tahun Akademik (Opsional)" />
                                    <Select
                                        value={data.academic_year_id}
                                        onValueChange={(val) => setData('academic_year_id', val)}
                                    >
                                        <SelectTrigger id="tc_year" className="mt-1.5 h-10 bg-white">
                                            <SelectValue placeholder="Berlaku Semua Tahun" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Tahun Akademik</SelectItem>
                                            {academicYears.map((y) => (
                                                <SelectItem key={y.id} value={String(y.id)}>
                                                    {y.name} ({y.semester})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <InputLabel value="Komponen Penilaian" />
                                    <div className="flex items-center gap-2">
                                        <StatusBadge
                                            status={isTotalExact ? 'Approve' : 'Reject'}
                                            label={`Total: ${totalWeight}%`}
                                        />
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={addComponent}
                                            className="h-8 gap-1 text-xs"
                                        >
                                            <Plus className="h-3.5 w-3.5" /> Komponen
                                        </Button>
                                    </div>
                                </div>

                                {data.components.map((row, idx) => (
                                    <div key={idx} className="flex items-center gap-3">
                                        <Input
                                            value={row.category}
                                            onChange={(e) =>
                                                updateComponent(idx, 'category', e.target.value)
                                            }
                                            placeholder="Nama komponen (mis. Presensi, Tugas, UTS, UAS)"
                                            className="flex-1"
                                            required
                                        />
                                        <Input
                                            type="number"
                                            min={1}
                                            max={100}
                                            value={row.weight}
                                            onChange={(e) =>
                                                updateComponent(idx, 'weight', e.target.value)
                                            }
                                            className="w-28"
                                            required
                                        />
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            disabled={data.components.length <= 1}
                                            onClick={() => removeComponent(idx)}
                                            className="h-9 border-rose-200 text-rose-700"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}

                                <InputError message={errors.components} />
                            </div>

                            <div className="flex justify-end border-t border-slate-100 pt-4">
                                <Button
                                    type="submit"
                                    disabled={!isTotalExact || processing}
                                    className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                                >
                                    <Save className="h-4 w-4" /> Simpan Bobot Mata Kuliah
                                </Button>
                            </div>
                        </form>
                    )}

                    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
                        <div className="border-b border-slate-100 px-6 py-4">
                            <h3 className="font-display text-base font-bold text-navy-950">
                                Daftar Override Bobot Tersimpan
                            </h3>
                        </div>
                        {weightConfigs.length === 0 ? (
                            <p className="p-6 text-center text-xs text-slate-500">
                                Belum ada override bobot mata kuliah khusus. Sistem menggunakan bobot Prodi/Global secara otomatis.
                            </p>
                        ) : (
                            <ul className="divide-y divide-slate-100">
                                {weightConfigs.map((cfg) => (
                                    <li
                                        key={cfg.id}
                                        className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 text-sm"
                                    >
                                        <div>
                                            <p className="font-bold text-navy-950">
                                                {cfg.course?.code} — {cfg.course?.name}
                                            </p>
                                            <div className="mt-1 flex flex-wrap gap-1.5 text-xs text-slate-600">
                                                {(cfg.components || []).map((c) => (
                                                    <span
                                                        key={c.category}
                                                        className="rounded bg-slate-100 px-2 py-0.5"
                                                    >
                                                        {c.category}: {c.weight}%
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => setDeleteTarget(cfg)}
                                            className="h-8 gap-1 border-rose-200 text-xs text-rose-700 hover:bg-rose-50"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" /> Hapus
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Override Bobot?"
                description="Konfigurasi mata kuliah ini akan dihapus sehingga penilaian kembali memakai aturan Prodi / Global."
                confirmLabel="Ya, Hapus"
                variant="destructive"
                processing={deleting}
                onConfirm={handleConfirmDelete}
            />
        </AuthenticatedLayout>
    );
}
