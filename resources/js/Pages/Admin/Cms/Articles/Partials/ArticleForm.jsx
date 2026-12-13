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
import { Textarea } from '@/Components/ui/textarea';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';

export default function ArticleForm({
    article = null,
    categories = [],
    statuses = [],
}) {
    const isEdit = Boolean(article);

    const { data, setData, post, errors, setError, clearErrors, processing } =
        useForm({
            ...(isEdit ? { _method: 'put' } : {}),
            title: article?.title ?? '',
            category: article?.category ?? (categories[0]?.value || 'Berita'),
            status: article?.status ?? (statuses[0]?.value || 'Draft'),
            published_at: article?.published_at
                ? String(article.published_at).slice(0, 16)
                : '',
            excerpt: article?.excerpt ?? '',
            content: article?.content ?? '',
            thumbnail: null,
        });

    const handleChange = (field, value) => {
        clearErrors(field);
        setData(field, value);
    };

    const submit = (e) => {
        e.preventDefault();

        const targetRoute = isEdit
            ? route('admin.cms.articles.update', article.id)
            : route('admin.cms.articles.store');

        post(targetRoute, {
            forceFormData: true,
        });
    };

    return (
        <form
            onSubmit={submit}
            className="space-y-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm"
        >
            <div>
                <InputLabel htmlFor="title" value="Judul Artikel / Pengumuman" />
                <Input
                    id="title"
                    value={data.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                    placeholder="Masukkan judul artikel yang informatif"
                    className="mt-1.5"
                    required
                />
                <InputError message={errors.title} className="mt-1.5" />
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
                <div>
                    <InputLabel htmlFor="category" value="Kategori" />
                    <Select
                        value={data.category}
                        onValueChange={(value) => handleChange('category', value)}
                    >
                        <SelectTrigger id="category" className="mt-1.5 h-10 bg-white">
                            <SelectValue placeholder="Pilih kategori" />
                        </SelectTrigger>
                        <SelectContent>
                            {categories.map((cat) => (
                                <SelectItem key={cat.value} value={cat.value}>
                                    {cat.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.category} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="status" value="Status Publikasi" />
                    <Select
                        value={data.status}
                        onValueChange={(value) => handleChange('status', value)}
                    >
                        <SelectTrigger id="status" className="mt-1.5 h-10 bg-white">
                            <SelectValue placeholder="Pilih status" />
                        </SelectTrigger>
                        <SelectContent>
                            {statuses.map((item) => (
                                <SelectItem key={item.value} value={item.value}>
                                    {item.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.status} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="published_at" value="Tanggal Terbit (Opsional)" />
                    <Input
                        id="published_at"
                        type="datetime-local"
                        value={data.published_at}
                        onChange={(e) => handleChange('published_at', e.target.value)}
                        className="mt-1.5"
                    />
                    <InputError message={errors.published_at} className="mt-1.5" />
                </div>
            </div>

            <ImageUploadField
                id="thumbnail"
                label="Gambar Sampul (Thumbnail)"
                existingPath={article?.thumbnail}
                value={data.thumbnail}
                error={errors.thumbnail}
                previewClassName="h-24 w-36 rounded-xl"
                onChange={(file) => handleChange('thumbnail', file)}
                onClientError={(msg) => msg && setError('thumbnail', msg)}
            />

            <div>
                <div className="flex items-center justify-between">
                    <InputLabel htmlFor="excerpt" value="Ringkasan (Excerpt)" />
                    <span className="text-xs text-slate-500">
                        {data.excerpt.length}/500 karakter
                    </span>
                </div>
                <Textarea
                    id="excerpt"
                    rows={3}
                    maxLength={500}
                    value={data.excerpt}
                    onChange={(e) => handleChange('excerpt', e.target.value)}
                    placeholder="Ringkasan singkat yang tampil pada kartu daftar artikel"
                    className="mt-1.5"
                    required
                />
                <InputError message={errors.excerpt} className="mt-1.5" />
            </div>

            <div>
                <InputLabel htmlFor="content" value="Isi Artikel Lengkap" />
                <Textarea
                    id="content"
                    rows={10}
                    value={data.content}
                    onChange={(e) => handleChange('content', e.target.value)}
                    placeholder="Tulis isi artikel atau pengumuman akademik (minimal 20 karakter)"
                    className="mt-1.5"
                    required
                />
                <InputError message={errors.content} className="mt-1.5" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <Link
                    href={route('admin.cms.articles.index')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Kembali</span>
                </Link>

                <Button type="submit" disabled={processing} className="gap-2">
                    <Save className="h-4 w-4" />
                    <span>
                        {processing
                            ? 'Menyimpan...'
                            : isEdit
                              ? 'Simpan Perubahan'
                              : 'Simpan Artikel'}
                    </span>
                </Button>
            </div>
        </form>
    );
}
