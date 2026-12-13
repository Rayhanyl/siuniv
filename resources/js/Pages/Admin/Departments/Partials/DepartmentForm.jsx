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
import { Textarea } from '@/Components/ui/textarea';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';

const DEGREES = ['D3', 'S1', 'S2', 'S3'];

export default function DepartmentForm({ department = null, faculties = [] }) {
    const isEdit = Boolean(department);

    const { data, setData, post, put, errors, clearErrors, processing } =
        useForm({
            faculty_id: department?.faculty_id ? String(department.faculty_id) : '',
            name: department?.name ?? '',
            code: department?.code ?? '',
            degree: department?.degree ?? 'S1',
            accreditation: department?.accreditation ?? '',
            description: department?.description ?? '',
        });

    const handleChange = (field, value) => {
        clearErrors(field);
        setData(field, value);
    };

    const submit = (e) => {
        e.preventDefault();

        if (isEdit) {
            put(route('admin.departments.update', department.id));
        } else {
            post(route('admin.departments.store'));
        }
    };

    return (
        <form
            onSubmit={submit}
            className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm"
        >
            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <InputLabel htmlFor="faculty_id" value="Fakultas" />
                    <Select
                        value={data.faculty_id}
                        onValueChange={(val) => handleChange('faculty_id', val)}
                    >
                        <SelectTrigger id="faculty_id" className="mt-1.5 h-10 bg-white">
                            <SelectValue placeholder="Pilih fakultas" />
                        </SelectTrigger>
                        <SelectContent>
                            {faculties.map((f) => (
                                <SelectItem key={f.id} value={String(f.id)}>
                                    {f.code} &mdash; {f.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.faculty_id} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="degree" value="Jenjang Studi" />
                    <Select
                        value={data.degree}
                        onValueChange={(val) => handleChange('degree', val)}
                    >
                        <SelectTrigger id="degree" className="mt-1.5 h-10 bg-white">
                            <SelectValue placeholder="Pilih jenjang" />
                        </SelectTrigger>
                        <SelectContent>
                            {DEGREES.map((deg) => (
                                <SelectItem key={deg} value={deg}>
                                    {deg}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.degree} className="mt-1.5" />
                </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
                <div className="sm:col-span-2">
                    <InputLabel htmlFor="name" value="Nama Program Studi" />
                    <Input
                        id="name"
                        value={data.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        placeholder="Teknik Informatika"
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.name} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="code" value="Kode Prodi" />
                    <Input
                        id="code"
                        value={data.code}
                        onChange={(e) => handleChange('code', e.target.value.toUpperCase())}
                        placeholder="TI"
                        className="mt-1.5 uppercase"
                        required
                    />
                    <InputError message={errors.code} className="mt-1.5" />
                </div>
            </div>

            <div>
                <InputLabel htmlFor="accreditation" value="Status Akreditasi (Opsional)" />
                <Input
                    id="accreditation"
                    value={data.accreditation}
                    onChange={(e) => handleChange('accreditation', e.target.value)}
                    placeholder="Unggul / Baik Sekali"
                    className="mt-1.5"
                />
                <InputError message={errors.accreditation} className="mt-1.5" />
            </div>

            <div>
                <InputLabel htmlFor="description" value="Deskripsi Program Studi (Portal Publik)" />
                <Textarea
                    id="description"
                    rows={4}
                    value={data.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    className="mt-1.5"
                />
                <InputError message={errors.description} className="mt-1.5" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <Link
                    href={route('admin.departments.index')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Kembali</span>
                </Link>

                <Button type="submit" disabled={processing} className="gap-2">
                    <Save className="h-4 w-4" />
                    <span>{processing ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Program Studi'}</span>
                </Button>
            </div>
        </form>
    );
}
