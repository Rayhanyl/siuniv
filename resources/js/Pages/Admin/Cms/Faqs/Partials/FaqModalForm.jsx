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
import { Switch } from '@/Components/ui/switch';
import { Textarea } from '@/Components/ui/textarea';
import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';

export default function FaqModalForm({
    open,
    onOpenChange,
    faq = null,
    categories = [],
}) {
    const isEdit = Boolean(faq);

    const { data, setData, post, put, errors, clearErrors, processing } =
        useForm({
            question: '',
            answer: '',
            category: categories[0]?.value || 'Umum',
            is_active: true,
            sort_order: 0,
        });

    useEffect(() => {
        if (!open) {
            return;
        }

        clearErrors();
        setData({
            question: faq?.question ?? '',
            answer: faq?.answer ?? '',
            category: faq?.category ?? (categories[0]?.value || 'Umum'),
            is_active: faq ? Boolean(faq.is_active) : true,
            sort_order: faq?.sort_order ?? 0,
        });
    }, [open, faq]); // eslint-disable-line react-hooks/exhaustive-deps

    const submit = (e) => {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
        };

        if (isEdit) {
            put(route('admin.cms.faqs.update', faq.id), options);
        } else {
            post(route('admin.cms.faqs.store'), options);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="text-navy-950">
                        {isEdit ? 'Edit FAQ' : 'Tambah FAQ Baru'}
                    </DialogTitle>
                    <DialogDescription>
                        Pertanyaan umum aktif tampil pada halaman Beranda, Tentang, PMB, dan Kontak.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <InputLabel htmlFor="f_question" value="Pertanyaan" />
                        <Input
                            id="f_question"
                            value={data.question}
                            onChange={(e) => {
                                clearErrors('question');
                                setData('question', e.target.value);
                            }}
                            className="mt-1.5"
                            required
                        />
                        <InputError message={errors.question} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="f_answer" value="Jawaban" />
                        <Textarea
                            id="f_answer"
                            rows={4}
                            value={data.answer}
                            onChange={(e) => {
                                clearErrors('answer');
                                setData('answer', e.target.value);
                            }}
                            className="mt-1.5"
                            required
                        />
                        <InputError message={errors.answer} className="mt-1" />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel htmlFor="f_category" value="Kategori" />
                            <Select
                                value={data.category}
                                onValueChange={(val) => {
                                    clearErrors('category');
                                    setData('category', val);
                                }}
                            >
                                <SelectTrigger id="f_category" className="mt-1.5 h-10 bg-white">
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
                            <InputError message={errors.category} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="f_sort" value="Urutan Tampil" />
                            <Input
                                id="f_sort"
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
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5">
                        <span className="text-sm font-semibold text-navy-900">
                            Tampilkan FAQ Aktif
                        </span>
                        <Switch
                            checked={Boolean(data.is_active)}
                            onCheckedChange={(checked) => setData('is_active', checked)}
                        />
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
                            {processing ? 'Menyimpan...' : 'Simpan FAQ'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
