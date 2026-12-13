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
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { useMemo } from 'react';

export default function TeacherForm({
    routePrefix = 'admin',
    lockedScope = null,
    teacher = null,
    faculties = [],
    departments = [],
}) {
    const isEdit = Boolean(teacher);

    const { data, setData, post, errors, setError, clearErrors, processing } =
        useForm({
            ...(isEdit ? { _method: 'put' } : {}),
            name: teacher?.user?.name ?? '',
            email: teacher?.user?.email ?? '',
            password: '',
            teacher_number: teacher?.teacher_number ?? '',
            academic_title: teacher?.academic_title ?? '',
            faculty_id: lockedScope?.faculty_id
                ? String(lockedScope.faculty_id)
                : teacher?.faculty_id
                  ? String(teacher.faculty_id)
                  : '',
            department_id: lockedScope?.department_id
                ? String(lockedScope.department_id)
                : teacher?.department_id
                  ? String(teacher.department_id)
                  : '',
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

    const handleFacultyChange = (val) => {
        clearErrors('faculty_id');
        clearErrors('department_id');
        setData((prev) => ({
            ...prev,
            faculty_id: val,
            department_id: '',
        }));
    };

    const submit = (e) => {
        e.preventDefault();
        const targetRoute = isEdit
            ? route(`${routePrefix}.teachers.update`, teacher.id)
            : route(`${routePrefix}.teachers.store`);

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
                        <InputLabel htmlFor="t_faculty" value="Fakultas" />
                        <Select
                            value={data.faculty_id}
                            onValueChange={handleFacultyChange}
                        >
                            <SelectTrigger id="t_faculty" className="mt-1.5 h-10 bg-white">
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
                        <InputLabel htmlFor="t_department" value="Program Studi" />
                        <Select
                            value={data.department_id}
                            onValueChange={(val) => {
                                clearErrors('department_id');
                                setData('department_id', val);
                            }}
                            disabled={!data.faculty_id}
                        >
                            <SelectTrigger
                                id="t_department"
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
                    <InputLabel htmlFor="t_name" value="Nama Lengkap Dosen" />
                    <Input
                        id="t_name"
                        value={data.name}
                        onChange={(e) => {
                            clearErrors('name');
                            setData('name', e.target.value);
                        }}
                        placeholder="Masukkan nama lengkap tanpa/dengan gelar"
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.name} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="t_nidn" value="NIDN / Nomor Induk Dosen" />
                    <Input
                        id="t_nidn"
                        value={data.teacher_number}
                        onChange={(e) => {
                            clearErrors('teacher_number');
                            setData('teacher_number', e.target.value);
                        }}
                        placeholder="Contoh: 0415088702"
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.teacher_number} className="mt-1.5" />
                </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
                <div>
                    <InputLabel htmlFor="t_email" value="Alamat Email" />
                    <Input
                        id="t_email"
                        type="email"
                        value={data.email}
                        onChange={(e) => {
                            clearErrors('email');
                            setData('email', e.target.value);
                        }}
                        placeholder="dosen@akadema.ac.id"
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.email} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel
                        htmlFor="t_title"
                        value="Jabatan / Gelar Akademik (Opsional)"
                    />
                    <Input
                        id="t_title"
                        value={data.academic_title}
                        onChange={(e) => {
                            clearErrors('academic_title');
                            setData('academic_title', e.target.value);
                        }}
                        placeholder="Contoh: Lektor / M.Kom."
                        className="mt-1.5"
                    />
                    <InputError message={errors.academic_title} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel
                        htmlFor="t_password"
                        value={isEdit ? 'Kata Sandi Baru (Opsional)' : 'Kata Sandi Awal'}
                    />
                    <Input
                        id="t_password"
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

            <ImageUploadField
                id="t_avatar"
                label="Foto Profil (Opsional)"
                existingPath={teacher?.user?.avatar}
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
                    <Link href={route(`${routePrefix}.teachers.index`)}>
                        <ArrowLeft className="h-4 w-4" /> Kembali
                    </Link>
                </Button>
                <Button
                    type="submit"
                    disabled={processing}
                    className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                >
                    <Save className="h-4 w-4" />
                    {processing ? 'Menyimpan...' : isEdit ? 'Perbarui Dosen' : 'Simpan Dosen'}
                </Button>
            </div>
        </form>
    );
}
