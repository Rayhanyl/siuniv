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

export default function OperatorForm({
    operator = null,
    faculties = [],
    departments = [],
}) {
    const isEdit = Boolean(operator);

    const { data, setData, post, errors, setError, clearErrors, processing } =
        useForm({
            ...(isEdit ? { _method: 'put' } : {}),
            name: operator?.user?.name ?? '',
            email: operator?.user?.email ?? '',
            password: '',
            employee_number: operator?.employee_number ?? '',
            faculty_id: operator?.faculty_id ? String(operator.faculty_id) : '',
            department_id: operator?.department_id ? String(operator.department_id) : '',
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
            ? route('admin.operators.update', operator.id)
            : route('admin.operators.store');

        post(targetRoute, {
            forceFormData: true,
        });
    };

    return (
        <form
            onSubmit={submit}
            className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm"
        >
            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <InputLabel htmlFor="op_name" value="Nama Lengkap" />
                    <Input
                        id="op_name"
                        value={data.name}
                        onChange={(e) => {
                            clearErrors('name');
                            setData('name', e.target.value);
                        }}
                        placeholder="Masukkan nama lengkap operator"
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.name} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="op_employee" value="NIP / Nomor Pegawai" />
                    <Input
                        id="op_employee"
                        value={data.employee_number}
                        onChange={(e) => {
                            clearErrors('employee_number');
                            setData('employee_number', e.target.value);
                        }}
                        placeholder="Contoh: 198901012018011001"
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.employee_number} className="mt-1.5" />
                </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <InputLabel htmlFor="op_email" value="Alamat Email" />
                    <Input
                        id="op_email"
                        type="email"
                        value={data.email}
                        onChange={(e) => {
                            clearErrors('email');
                            setData('email', e.target.value);
                        }}
                        placeholder="operator@akadema.ac.id"
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.email} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel
                        htmlFor="op_password"
                        value={isEdit ? 'Kata Sandi Baru (Opsional)' : 'Kata Sandi Awal'}
                    />
                    <Input
                        id="op_password"
                        type="password"
                        value={data.password}
                        onChange={(e) => {
                            clearErrors('password');
                            setData('password', e.target.value);
                        }}
                        placeholder={
                            isEdit
                                ? 'Kosongkan jika tidak mengubah kata sandi'
                                : 'Minimal 8 karakter'
                        }
                        className="mt-1.5"
                        required={!isEdit}
                    />
                    <InputError message={errors.password} className="mt-1.5" />
                    {!isEdit && (
                        <p className="mt-1 text-[11px] text-slate-500">
                            Pengguna akan diminta mengganti kata sandi saat login pertama.
                        </p>
                    )}
                </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <InputLabel htmlFor="op_faculty" value="Fakultas" />
                    <Select value={data.faculty_id} onValueChange={handleFacultyChange}>
                        <SelectTrigger id="op_faculty" className="mt-1.5 h-10 bg-white">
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
                    <InputLabel htmlFor="op_department" value="Program Studi" />
                    <Select
                        value={data.department_id}
                        onValueChange={(val) => {
                            clearErrors('department_id');
                            setData('department_id', val);
                        }}
                        disabled={!data.faculty_id}
                    >
                        <SelectTrigger id="op_department" className="mt-1.5 h-10 bg-white">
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

            <ImageUploadField
                id="op_avatar"
                label="Foto Profil (Opsional)"
                existingPath={operator?.user?.avatar}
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
                    <Link href={route('admin.operators.index')}>
                        <ArrowLeft className="h-4 w-4" /> Kembali
                    </Link>
                </Button>
                <Button
                    type="submit"
                    disabled={processing}
                    className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                >
                    <Save className="h-4 w-4" />
                    {processing ? 'Menyimpan...' : isEdit ? 'Perbarui Operator' : 'Simpan Operator'}
                </Button>
            </div>
        </form>
    );
}
