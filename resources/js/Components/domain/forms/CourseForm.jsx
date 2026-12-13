import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { useMemo } from 'react';

export default function CourseForm({
    routePrefix = 'admin',
    lockedScope = null,
    course = null,
    faculties = [],
    departments = [],
    academicYears = [],
    teachers = [],
}) {
    const isEdit = Boolean(course);

    const { data, setData, post, put, transform, errors, clearErrors, processing } =
        useForm({
            faculty_id: lockedScope?.faculty_id
                ? String(lockedScope.faculty_id)
                : course?.faculty_id
                  ? String(course.faculty_id)
                  : '',
            department_id: lockedScope?.department_id
                ? String(lockedScope.department_id)
                : course?.department_id
                  ? String(course.department_id)
                  : '',
            teacher_id: course?.teacher_id ? String(course.teacher_id) : 'none',
            academic_year_id: course?.academic_year_id
                ? String(course.academic_year_id)
                : 'none',
            code: course?.code ?? '',
            name: course?.name ?? '',
            credit: course?.credit ?? 3,
            semester: course?.semester ?? 1,
        });

    const filteredDepartments = useMemo(() => {
        if (!data.faculty_id) {
            return departments;
        }
        return departments.filter(
            (d) => String(d.faculty_id) === String(data.faculty_id),
        );
    }, [departments, data.faculty_id]);

    const filteredTeachers = useMemo(() => {
        if (!data.department_id) {
            return teachers;
        }
        return teachers.filter(
            (t) => String(t.department_id) === String(data.department_id),
        );
    }, [teachers, data.department_id]);

    const submit = (e) => {
        e.preventDefault();

        transform((values) => ({
            ...values,
            teacher_id: values.teacher_id === 'none' ? null : values.teacher_id,
            academic_year_id:
                values.academic_year_id === 'none' ? null : values.academic_year_id,
        }));

        if (isEdit) {
            put(route(`${routePrefix}.courses.update`, course.id));
        } else {
            post(route(`${routePrefix}.courses.store`));
        }
    };

    return (
        <form
            onSubmit={submit}
            className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm"
        >
            {lockedScope ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
                    <p className="font-bold text-navy-900">
                        Program Studi: {lockedScope.department_name}
                    </p>
                    <p className="text-slate-500">Fakultas: {lockedScope.faculty_name}</p>
                </div>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <InputLabel htmlFor="mc_faculty" value="Fakultas" />
                        <Select
                            value={data.faculty_id}
                            onValueChange={(val) => {
                                clearErrors('faculty_id');
                                setData((prev) => ({
                                    ...prev,
                                    faculty_id: val,
                                    department_id: '',
                                    teacher_id: 'none',
                                }));
                            }}
                        >
                            <SelectTrigger id="mc_faculty" className="mt-1.5 h-10 bg-white">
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
                        <InputError message={errors.faculty_id} className="mt-1.5" />
                    </div>

                    <div>
                        <InputLabel htmlFor="mc_dept" value="Program Studi" />
                        <Select
                            value={data.department_id}
                            disabled={!data.faculty_id}
                            onValueChange={(val) => {
                                clearErrors('department_id');
                                setData((prev) => ({
                                    ...prev,
                                    department_id: val,
                                    teacher_id: 'none',
                                }));
                            }}
                        >
                            <SelectTrigger id="mc_dept" className="mt-1.5 h-10 bg-white">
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
                        <InputError message={errors.department_id} className="mt-1.5" />
                    </div>
                </div>
            )}

            <div className="grid gap-5 sm:grid-cols-3">
                <div>
                    <InputLabel htmlFor="mc_code" value="Kode Mata Kuliah" />
                    <Input
                        id="mc_code"
                        value={data.code}
                        onChange={(e) => {
                            clearErrors('code');
                            setData('code', e.target.value.toUpperCase());
                        }}
                        placeholder="IF101"
                        className="mt-1.5 uppercase"
                        required
                    />
                    <InputError message={errors.code} className="mt-1.5" />
                </div>

                <div className="sm:col-span-2">
                    <InputLabel htmlFor="mc_name" value="Nama Mata Kuliah" />
                    <Input
                        id="mc_name"
                        value={data.name}
                        onChange={(e) => {
                            clearErrors('name');
                            setData('name', e.target.value);
                        }}
                        placeholder="Algoritma dan Pemrograman"
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.name} className="mt-1.5" />
                </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-4">
                <div>
                    <InputLabel htmlFor="mc_credit" value="Bobot SKS (1–12)" />
                    <Input
                        id="mc_credit"
                        type="number"
                        min={1}
                        max={12}
                        value={data.credit}
                        onChange={(e) => {
                            clearErrors('credit');
                            setData('credit', e.target.value);
                        }}
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.credit} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="mc_semester" value="Semester (1–14)" />
                    <Input
                        id="mc_semester"
                        type="number"
                        min={1}
                        max={14}
                        value={data.semester}
                        onChange={(e) => {
                            clearErrors('semester');
                            setData('semester', e.target.value);
                        }}
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.semester} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="mc_teacher" value="Koordinator (Opsional)" />
                    <Select
                        value={data.teacher_id}
                        onValueChange={(val) => {
                            clearErrors('teacher_id');
                            setData('teacher_id', val);
                        }}
                    >
                        <SelectTrigger id="mc_teacher" className="mt-1.5 h-10 bg-white">
                            <SelectValue placeholder="Pilih dosen" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">Belum ditentukan</SelectItem>
                            {filteredTeachers.map((t) => (
                                <SelectItem key={t.id} value={String(t.id)}>
                                    {t.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.teacher_id} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="mc_ay" value="Kurikulum TA (Opsional)" />
                    <Select
                        value={data.academic_year_id}
                        onValueChange={(val) => {
                            clearErrors('academic_year_id');
                            setData('academic_year_id', val);
                        }}
                    >
                        <SelectTrigger id="mc_ay" className="mt-1.5 h-10 bg-white">
                            <SelectValue placeholder="Lintas Tahun" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">Lintas Tahun Ajaran</SelectItem>
                            {academicYears.map((ay) => (
                                <SelectItem key={ay.id} value={String(ay.id)}>
                                    {ay.name} ({ay.semester})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.academic_year_id} className="mt-1.5" />
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <Link
                    href={route(`${routePrefix}.courses.index`)}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Kembali</span>
                </Link>

                <Button type="submit" disabled={processing} className="gap-2">
                    <Save className="h-4 w-4" />
                    <span>
                        {processing ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Mata Kuliah'}
                    </span>
                </Button>
            </div>
        </form>
    );
}
