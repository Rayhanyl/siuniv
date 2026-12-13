import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import ImageUploadField from '@/Components/shared/ImageUploadField';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { formatRupiah } from '@/lib/formatters';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { useMemo } from 'react';

export default function StudentForm({
    routePrefix = 'admin',
    lockedScope = null,
    student = null,
    faculties = [],
    departments = [],
    classrooms = [],
    feeGroups = [],
    statusOptions = [],
}) {
    const isEdit = Boolean(student);

    const { data, setData, post, transform, errors, setError, clearErrors, processing } =
        useForm({
            ...(isEdit ? { _method: 'put' } : {}),
            name: student?.user?.name ?? '',
            email: student?.user?.email ?? '',
            password: '',
            student_number: student?.student_number ?? '',
            faculty_id: lockedScope?.faculty_id
                ? String(lockedScope.faculty_id)
                : student?.faculty_id
                  ? String(student.faculty_id)
                  : '',
            department_id: lockedScope?.department_id
                ? String(lockedScope.department_id)
                : student?.department_id
                  ? String(student.department_id)
                  : '',
            classroom_id: student?.classroom_id ? String(student.classroom_id) : 'none',
            fee_group_id: student?.fee_group_id ? String(student.fee_group_id) : '',
            batch: student?.batch ? String(student.batch) : String(new Date().getFullYear()),
            semester: student?.semester ? String(student.semester) : '1',
            status: student?.status ?? (statusOptions[0]?.value || 'Aktif'),
            avatar: null,
        });

    const filteredDepartments = useMemo(() => {
        if (!data.faculty_id) {
            return departments;
        }
        return departments.filter(
            (d) => String(d.faculty_id) === String(data.faculty_id),
        );
    }, [departments, data.faculty_id]);

    const filteredClassrooms = useMemo(() => {
        if (!data.department_id) {
            return classrooms;
        }
        return classrooms.filter(
            (c) => String(c.department_id) === String(data.department_id),
        );
    }, [classrooms, data.department_id]);

    const handleFacultyChange = (val) => {
        clearErrors('faculty_id');
        clearErrors('department_id');
        clearErrors('classroom_id');
        setData((prev) => ({
            ...prev,
            faculty_id: val,
            department_id: '',
            classroom_id: 'none',
        }));
    };

    const handleDepartmentChange = (val) => {
        clearErrors('department_id');
        clearErrors('classroom_id');
        setData((prev) => ({
            ...prev,
            department_id: val,
            classroom_id: 'none',
        }));
    };

    const submit = (e) => {
        e.preventDefault();

        transform((values) => ({
            ...values,
            classroom_id: values.classroom_id === 'none' ? '' : values.classroom_id,
        }));

        const targetRoute = isEdit
            ? route(`${routePrefix}.students.update`, student.id)
            : route(`${routePrefix}.students.store`);

        post(targetRoute, {
            forceFormData: true,
        });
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
                        <InputLabel htmlFor="st_faculty" value="Fakultas" />
                        <Select
                            value={data.faculty_id}
                            onValueChange={handleFacultyChange}
                        >
                            <SelectTrigger id="st_faculty" className="mt-1.5 h-10 bg-white">
                                <SelectValue placeholder="Pilih fakultas" />
                            </SelectTrigger>
                            <SelectContent>
                                {faculties.map((f) => (
                                    <SelectItem key={f.id} value={String(f.id)}>
                                        {f.code} — {f.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.faculty_id} className="mt-1.5" />
                    </div>

                    <div>
                        <InputLabel htmlFor="st_department" value="Program Studi" />
                        <Select
                            value={data.department_id}
                            onValueChange={handleDepartmentChange}
                            disabled={!data.faculty_id}
                        >
                            <SelectTrigger
                                id="st_department"
                                className="mt-1.5 h-10 bg-white"
                            >
                                <SelectValue placeholder="Pilih program studi" />
                            </SelectTrigger>
                            <SelectContent>
                                {filteredDepartments.map((d) => (
                                    <SelectItem key={d.id} value={String(d.id)}>
                                        {d.code} — {d.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.department_id} className="mt-1.5" />
                    </div>
                </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <InputLabel htmlFor="st_name" value="Nama Lengkap Mahasiswa" />
                    <Input
                        id="st_name"
                        value={data.name}
                        onChange={(e) => {
                            clearErrors('name');
                            setData('name', e.target.value);
                        }}
                        placeholder="Masukkan nama lengkap"
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.name} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="st_nim" value="NIM (Nomor Induk Mahasiswa)" />
                    <Input
                        id="st_nim"
                        value={data.student_number}
                        onChange={(e) => {
                            clearErrors('student_number');
                            setData('student_number', e.target.value);
                        }}
                        placeholder="Contoh: 202501001"
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.student_number} className="mt-1.5" />
                </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <InputLabel htmlFor="st_email" value="Alamat Email" />
                    <Input
                        id="st_email"
                        type="email"
                        value={data.email}
                        onChange={(e) => {
                            clearErrors('email');
                            setData('email', e.target.value);
                        }}
                        placeholder="mahasiswa@akadema.ac.id"
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.email} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel
                        htmlFor="st_password"
                        value={isEdit ? 'Kata Sandi Baru (Opsional)' : 'Kata Sandi Awal'}
                    />
                    <Input
                        id="st_password"
                        type="password"
                        value={data.password}
                        onChange={(e) => {
                            clearErrors('password');
                            setData('password', e.target.value);
                        }}
                        placeholder={
                            isEdit ? 'Kosongkan jika tidak mengubah' : 'Minimal 8 karakter'
                        }
                        className="mt-1.5"
                        required={!isEdit}
                    />
                    <InputError message={errors.password} className="mt-1.5" />
                </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <InputLabel htmlFor="st_classroom" value="Kelas (Opsional)" />
                    <Select
                        value={data.classroom_id}
                        onValueChange={(val) => {
                            clearErrors('classroom_id');
                            setData('classroom_id', val);
                        }}
                        disabled={!data.department_id}
                    >
                        <SelectTrigger id="st_classroom" className="mt-1.5 h-10 bg-white">
                            <SelectValue placeholder="Pilih kelas" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">Belum Ditentukan</SelectItem>
                            {filteredClassrooms.map((c) => (
                                <SelectItem key={c.id} value={String(c.id)}>
                                    {c.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.classroom_id} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="st_fee_group" value="Golongan UKT" />
                    <Select
                        value={data.fee_group_id}
                        onValueChange={(val) => {
                            clearErrors('fee_group_id');
                            setData('fee_group_id', val);
                        }}
                    >
                        <SelectTrigger id="st_fee_group" className="mt-1.5 h-10 bg-white">
                            <SelectValue placeholder="Pilih golongan UKT" />
                        </SelectTrigger>
                        <SelectContent>
                            {feeGroups.map((fg) => (
                                <SelectItem key={fg.id} value={String(fg.id)}>
                                    Golongan {fg.group} — {formatRupiah(fg.amount)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.fee_group_id} className="mt-1.5" />
                </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
                <div>
                    <InputLabel htmlFor="st_batch" value="Tahun Angkatan" />
                    <Input
                        id="st_batch"
                        type="number"
                        min={2000}
                        max={2100}
                        value={data.batch}
                        onChange={(e) => {
                            clearErrors('batch');
                            setData('batch', e.target.value);
                        }}
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.batch} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="st_semester" value="Semester Saat Ini" />
                    <Input
                        id="st_semester"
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
                    <InputLabel htmlFor="st_status" value="Status Akademik" />
                    <Select
                        value={data.status}
                        onValueChange={(val) => {
                            clearErrors('status');
                            setData('status', val);
                        }}
                    >
                        <SelectTrigger id="st_status" className="mt-1.5 h-10 bg-white">
                            <SelectValue placeholder="Pilih status" />
                        </SelectTrigger>
                        <SelectContent>
                            {statusOptions.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.status} className="mt-1.5" />
                </div>
            </div>

            <ImageUploadField
                id="st_avatar"
                label="Foto Profil (Opsional)"
                existingPath={student?.user?.avatar}
                value={data.avatar}
                error={errors.avatar}
                onChange={(file) => {
                    clearErrors('avatar');
                    setData('avatar', file);
                }}
                onClientError={(msg) =>
                    msg ? setError('avatar', msg) : clearErrors('avatar')
                }
                previewClassName="h-20 w-20 rounded-full"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <Button asChild variant="outline" className="gap-1.5">
                    <Link href={route(`${routePrefix}.students.index`)}>
                        <ArrowLeft className="h-4 w-4" /> Kembali
                    </Link>
                </Button>
                <Button
                    type="submit"
                    disabled={processing}
                    className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                >
                    <Save className="h-4 w-4" />
                    {processing ? 'Menyimpan...' : isEdit ? 'Perbarui Mahasiswa' : 'Simpan Mahasiswa'}
                </Button>
            </div>
        </form>
    );
}
