import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { Switch } from '@/Components/ui/switch';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { useState } from 'react';

export default function AcademicYearForm({ academicYear = null, semesters = [] }) {
    const isEdit = Boolean(academicYear);
    const [confirmOpen, setConfirmOpen] = useState(false);

    const { data, setData, post, put, errors, setError, clearErrors, processing } =
        useForm({
            name: academicYear?.name ?? '',
            start_date: academicYear?.start_date
                ? String(academicYear.start_date).slice(0, 10)
                : '',
            end_date: academicYear?.end_date
                ? String(academicYear.end_date).slice(0, 10)
                : '',
            semester: academicYear?.semester ?? (semesters[0]?.value || 'Ganjil'),
            is_active: academicYear ? Boolean(academicYear.is_active) : false,
            is_krs_open: academicYear ? Boolean(academicYear.is_krs_open) : false,
            is_grade_open: academicYear ? Boolean(academicYear.is_grade_open) : false,
        });

    const handleChange = (field, value) => {
        clearErrors(field);
        setData(field, value);
    };

    const executeSave = () => {
        if (isEdit) {
            put(route('admin.academic-years.update', academicYear.id), {
                onFinish: () => setConfirmOpen(false),
            });
        } else {
            post(route('admin.academic-years.store'), {
                onFinish: () => setConfirmOpen(false),
            });
        }
    };

    const submit = (e) => {
        e.preventDefault();

        if (data.start_date && data.end_date && data.end_date <= data.start_date) {
            setError('end_date', 'Tanggal selesai harus lebih besar dari tanggal mulai.');
            return;
        }

        if (data.is_active && !academicYear?.is_active) {
            setConfirmOpen(true);
            return;
        }

        executeSave();
    };

    return (
        <>
            <form
                onSubmit={submit}
                className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm"
            >
                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <InputLabel htmlFor="name" value="Tahun Akademik" />
                        <Input
                            id="name"
                            value={data.name}
                            onChange={(e) => handleChange('name', e.target.value)}
                            placeholder="2026/2027"
                            className="mt-1.5"
                            required
                        />
                        <InputError message={errors.name} className="mt-1.5" />
                    </div>

                    <div>
                        <InputLabel htmlFor="semester" value="Semester" />
                        <Select
                            value={data.semester}
                            onValueChange={(val) => handleChange('semester', val)}
                        >
                            <SelectTrigger id="semester" className="mt-1.5 h-10 bg-white">
                                <SelectValue placeholder="Pilih semester" />
                            </SelectTrigger>
                            <SelectContent>
                                {semesters.map((s) => (
                                    <SelectItem key={s.value} value={s.value}>
                                        {s.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.semester} className="mt-1.5" />
                    </div>

                    <div>
                        <InputLabel htmlFor="start_date" value="Tanggal Mulai" />
                        <Input
                            id="start_date"
                            type="date"
                            value={data.start_date}
                            onChange={(e) => handleChange('start_date', e.target.value)}
                            className="mt-1.5"
                            required
                        />
                        <InputError message={errors.start_date} className="mt-1.5" />
                    </div>

                    <div>
                        <InputLabel htmlFor="end_date" value="Tanggal Selesai" />
                        <Input
                            id="end_date"
                            type="date"
                            value={data.end_date}
                            onChange={(e) => handleChange('end_date', e.target.value)}
                            className="mt-1.5"
                            required
                        />
                        <InputError message={errors.end_date} className="mt-1.5" />
                    </div>
                </div>

                <div className="grid gap-3 pt-2 sm:grid-cols-3">
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
                        <div>
                            <p className="text-sm font-bold text-navy-950">Tahun Aktif</p>
                            <p className="text-xs text-slate-500">Acuan transaksi berjalan</p>
                        </div>
                        <Switch
                            checked={Boolean(data.is_active)}
                            onCheckedChange={(val) => handleChange('is_active', val)}
                        />
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
                        <div>
                            <p className="text-sm font-bold text-navy-950">Buka KRS</p>
                            <p className="text-xs text-slate-500">Izinkan pengajuan KRS</p>
                        </div>
                        <Switch
                            checked={Boolean(data.is_krs_open)}
                            onCheckedChange={(val) => handleChange('is_krs_open', val)}
                        />
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
                        <div>
                            <p className="text-sm font-bold text-navy-950">Buka Nilai</p>
                            <p className="text-xs text-slate-500">Izinkan dosen input nilai</p>
                        </div>
                        <Switch
                            checked={Boolean(data.is_grade_open)}
                            onCheckedChange={(val) => handleChange('is_grade_open', val)}
                        />
                    </div>
                </div>
                <InputError message={errors.is_active} />

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                    <Link
                        href={route('admin.academic-years.index')}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Kembali</span>
                    </Link>

                    <Button type="submit" disabled={processing} className="gap-2">
                        <Save className="h-4 w-4" />
                        <span>{processing ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Tahun Akademik'}</span>
                    </Button>
                </div>
            </form>

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                variant="default"
                title="Aktifkan Tahun Akademik?"
                description={`Mengaktifkan ${data.name} (${data.semester}) akan menonaktifkan tahun akademik lain yang sedang aktif secara otomatis.`}
                confirmLabel="Ya, Aktifkan"
                processing={processing}
                onConfirm={executeSave}
            />
        </>
    );
}
