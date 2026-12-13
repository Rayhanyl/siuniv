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
import { useForm } from '@inertiajs/react';
import { useEffect, useMemo } from 'react';

export default function ClassroomModalForm({
    open,
    onOpenChange,
    routePrefix = 'admin',
    lockedScope = null,
    classroom = null,
    faculties = [],
    departments = [],
    academicYears = [],
}) {
    const isEdit = Boolean(classroom);

    const { data, setData, post, put, errors, clearErrors, processing } = useForm({
        faculty_id: '',
        department_id: '',
        academic_year_id: '',
        name: '',
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        clearErrors();
        setData({
            faculty_id: lockedScope?.faculty_id
                ? String(lockedScope.faculty_id)
                : classroom?.faculty_id
                  ? String(classroom.faculty_id)
                  : '',
            department_id: lockedScope?.department_id
                ? String(lockedScope.department_id)
                : classroom?.department_id
                  ? String(classroom.department_id)
                  : '',
            academic_year_id: classroom?.academic_year_id
                ? String(classroom.academic_year_id)
                : academicYears[0]?.id
                  ? String(academicYears[0].id)
                  : '',
            name: classroom?.name ?? '',
        });
    }, [open, classroom]); // eslint-disable-line react-hooks/exhaustive-deps

    const filteredDepartments = useMemo(() => {
        if (!data.faculty_id) {
            return departments;
        }
        return departments.filter(
            (d) => String(d.faculty_id) === String(data.faculty_id),
        );
    }, [departments, data.faculty_id]);

    const submit = (e) => {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
        };

        if (isEdit) {
            put(route(`${routePrefix}.classrooms.update`, classroom.id), options);
        } else {
            post(route(`${routePrefix}.classrooms.store`), options);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-navy-950">
                        {isEdit ? 'Edit Kelas' : 'Tambah Kelas Baru'}
                    </DialogTitle>
                    <DialogDescription>
                        Kombinasi nama kelas, program studi, dan tahun akademik harus unik.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    {lockedScope ? (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
                            <p className="font-semibold text-navy-900">
                                {lockedScope.department_name}
                            </p>
                            <p className="text-slate-500">{lockedScope.faculty_name}</p>
                        </div>
                    ) : (
                        <>
                            <div>
                                <InputLabel htmlFor="c_faculty" value="Fakultas" />
                                <Select
                                    value={data.faculty_id}
                                    onValueChange={(val) => {
                                        clearErrors('faculty_id');
                                        setData((prev) => ({
                                            ...prev,
                                            faculty_id: val,
                                            department_id: '',
                                        }));
                                    }}
                                >
                                    <SelectTrigger id="c_faculty" className="mt-1.5 h-10 bg-white">
                                        <SelectValue placeholder="Pilih fakultas" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {faculties.map((f) => (
                                            <SelectItem key={f.id} value={String(f.id)}>
                                                {f.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.faculty_id} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="c_dept" value="Program Studi" />
                                <Select
                                    value={data.department_id}
                                    disabled={!data.faculty_id}
                                    onValueChange={(val) => {
                                        clearErrors('department_id');
                                        setData('department_id', val);
                                    }}
                                >
                                    <SelectTrigger id="c_dept" className="mt-1.5 h-10 bg-white">
                                        <SelectValue placeholder="Pilih program studi" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {filteredDepartments.map((d) => (
                                            <SelectItem key={d.id} value={String(d.id)}>
                                                {d.code} &mdash; {d.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.department_id} className="mt-1" />
                            </div>
                        </>
                    )}

                    <div>
                        <InputLabel htmlFor="c_ay" value="Tahun Akademik" />
                        <Select
                            value={data.academic_year_id}
                            onValueChange={(val) => {
                                clearErrors('academic_year_id');
                                setData('academic_year_id', val);
                            }}
                        >
                            <SelectTrigger id="c_ay" className="mt-1.5 h-10 bg-white">
                                <SelectValue placeholder="Pilih tahun akademik" />
                            </SelectTrigger>
                            <SelectContent>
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
                        <InputLabel htmlFor="c_name" value="Nama Kelas" />
                        <Input
                            id="c_name"
                            value={data.name}
                            onChange={(e) => {
                                clearErrors('name');
                                setData('name', e.target.value);
                            }}
                            placeholder="misal: TI-1A"
                            className="mt-1.5"
                            required
                        />
                        <InputError message={errors.name} className="mt-1" />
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
                            {processing ? 'Menyimpan...' : 'Simpan Kelas'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
