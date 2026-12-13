import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import ImageUploadField from '@/Components/shared/ImageUploadField';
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
import { Switch } from '@/Components/ui/switch';
import { Textarea } from '@/Components/ui/textarea';
import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';

export default function TestimonialModalForm({
    open,
    onOpenChange,
    testimonial = null,
}) {
    const isEdit = Boolean(testimonial);

    const {
        data,
        setData,
        post,
        transform,
        errors,
        setError,
        clearErrors,
        processing,
    } = useForm({
        name: '',
        role_or_batch: '',
        department_name: '',
        quote: '',
        photo: null,
        is_active: true,
        sort_order: 0,
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        clearErrors();
        setData({
            name: testimonial?.name ?? '',
            role_or_batch: testimonial?.role_or_batch ?? '',
            department_name: testimonial?.department_name ?? '',
            quote: testimonial?.quote ?? '',
            photo: null,
            is_active: testimonial ? Boolean(testimonial.is_active) : true,
            sort_order: testimonial?.sort_order ?? 0,
        });
    }, [open, testimonial]); // eslint-disable-line react-hooks/exhaustive-deps

    const submit = (e) => {
        e.preventDefault();

        transform((formValues) => ({
            ...formValues,
            ...(isEdit ? { _method: 'put' } : {}),
            is_active: formValues.is_active ? 1 : 0,
        }));

        const targetUrl = isEdit
            ? route('admin.cms.testimonials.update', testimonial.id)
            : route('admin.cms.testimonials.store');

        post(targetUrl, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="text-navy-950">
                        {isEdit ? 'Edit Testimoni' : 'Tambah Testimoni Baru'}
                    </DialogTitle>
                    <DialogDescription>
                        Testimoni aktif akan ditampilkan pada halaman beranda publik.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <InputLabel htmlFor="t_name" value="Nama Alumni / Mahasiswa" />
                        <Input
                            id="t_name"
                            value={data.name}
                            onChange={(e) => {
                                clearErrors('name');
                                setData('name', e.target.value);
                            }}
                            className="mt-1.5"
                            required
                        />
                        <InputError message={errors.name} className="mt-1" />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel htmlFor="t_role" value="Status / Angkatan" />
                            <Input
                                id="t_role"
                                placeholder="misal: Alumni 2024"
                                value={data.role_or_batch}
                                onChange={(e) => {
                                    clearErrors('role_or_batch');
                                    setData('role_or_batch', e.target.value);
                                }}
                                className="mt-1.5"
                                required
                            />
                            <InputError message={errors.role_or_batch} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="t_dept" value="Program Studi" />
                            <Input
                                id="t_dept"
                                placeholder="misal: Teknik Informatika"
                                value={data.department_name}
                                onChange={(e) => {
                                    clearErrors('department_name');
                                    setData('department_name', e.target.value);
                                }}
                                className="mt-1.5"
                                required
                            />
                            <InputError message={errors.department_name} className="mt-1" />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between">
                            <InputLabel htmlFor="t_quote" value="Kutipan Testimoni" />
                            <span className="text-xs text-slate-500">
                                {data.quote.length}/600
                            </span>
                        </div>
                        <Textarea
                            id="t_quote"
                            rows={3}
                            maxLength={600}
                            value={data.quote}
                            onChange={(e) => {
                                clearErrors('quote');
                                setData('quote', e.target.value);
                            }}
                            className="mt-1.5"
                            required
                        />
                        <InputError message={errors.quote} className="mt-1" />
                    </div>

                    <ImageUploadField
                        id="t_photo"
                        label="Foto Narasumber (Opsional)"
                        existingPath={testimonial?.photo}
                        value={data.photo}
                        error={errors.photo}
                        previewClassName="h-16 w-16 rounded-xl"
                        onChange={(file) => {
                            clearErrors('photo');
                            setData('photo', file);
                        }}
                        onClientError={(msg) => msg && setError('photo', msg)}
                    />

                    <div className="grid items-center gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel htmlFor="t_sort" value="Urutan Tampil" />
                            <Input
                                id="t_sort"
                                type="number"
                                min={0}
                                max={999}
                                value={data.sort_order}
                                onChange={(e) => {
                                    clearErrors('sort_order');
                                    setData('sort_order', e.target.value);
                                }}
                                className="mt-1.5"
                            />
                            <InputError message={errors.sort_order} className="mt-1" />
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 sm:mt-6">
                            <span className="text-sm font-semibold text-navy-900">
                                Tampilkan Aktif
                            </span>
                            <Switch
                                checked={Boolean(data.is_active)}
                                onCheckedChange={(checked) => setData('is_active', checked)}
                            />
                        </div>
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
                            {processing ? 'Menyimpan...' : 'Simpan Testimoni'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
