import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import ImageUploadField from '@/Components/shared/ImageUploadField';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Textarea } from '@/Components/ui/textarea';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';

export default function FacultyForm({ faculty = null }) {
    const isEdit = Boolean(faculty);

    const { data, setData, post, errors, setError, clearErrors, processing } =
        useForm({
            ...(isEdit ? { _method: 'put' } : {}),
            name: faculty?.name ?? '',
            code: faculty?.code ?? '',
            description: faculty?.description ?? '',
            logo: null,
        });

    const submit = (e) => {
        e.preventDefault();

        const target = isEdit
            ? route('admin.faculties.update', faculty.id)
            : route('admin.faculties.store');

        post(target, { forceFormData: true });
    };

    return (
        <form
            onSubmit={submit}
            className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm"
        >
            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <InputLabel htmlFor="name" value="Nama Fakultas" />
                    <Input
                        id="name"
                        value={data.name}
                        onChange={(e) => {
                            clearErrors('name');
                            setData('name', e.target.value);
                        }}
                        placeholder="Fakultas Teknik dan Informatika"
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.name} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="code" value="Kode Fakultas" />
                    <Input
                        id="code"
                        value={data.code}
                        onChange={(e) => {
                            clearErrors('code');
                            setData('code', e.target.value.toUpperCase());
                        }}
                        placeholder="FTI"
                        className="mt-1.5 uppercase"
                        required
                    />
                    <InputError message={errors.code} className="mt-1.5" />
                </div>
            </div>

            <ImageUploadField
                id="logo"
                label="Logo Fakultas (Opsional)"
                existingPath={faculty?.logo}
                value={data.logo}
                error={errors.logo}
                onChange={(file) => {
                    clearErrors('logo');
                    setData('logo', file);
                }}
                onClientError={(msg) => msg && setError('logo', msg)}
            />

            <div>
                <InputLabel htmlFor="description" value="Deskripsi Fakultas (Tampil di Portal Publik)" />
                <Textarea
                    id="description"
                    rows={4}
                    value={data.description}
                    onChange={(e) => {
                        clearErrors('description');
                        setData('description', e.target.value);
                    }}
                    className="mt-1.5"
                />
                <InputError message={errors.description} className="mt-1.5" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <Link
                    href={route('admin.faculties.index')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Kembali</span>
                </Link>

                <Button type="submit" disabled={processing} className="gap-2">
                    <Save className="h-4 w-4" />
                    <span>{processing ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Fakultas'}</span>
                </Button>
            </div>
        </form>
    );
}
