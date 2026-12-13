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
import { Textarea } from '@/Components/ui/textarea';
import { useForm } from '@inertiajs/react';
import { XCircle } from 'lucide-react';

export default function RejectKrsModal({
    open,
    onOpenChange,
    routePrefix = 'operator',
    studyPlan,
}) {
    const { data, setData, patch, errors, clearErrors, processing, reset } =
        useForm({
            status: 'Reject',
            notes: '',
        });

    const submit = (e) => {
        e.preventDefault();

        patch(route(`${routePrefix}.study-plans.review`, studyPlan.id), {
            preserveScroll: true,
            onSuccess: () => {
                reset('notes');
                onOpenChange(false);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-rose-700">
                        <XCircle className="h-5 w-5" />
                        Tolak Pengajuan KRS
                    </DialogTitle>
                    <DialogDescription>
                        Berikan alasan atau catatan revisi untuk{' '}
                        <strong>{studyPlan.student?.user?.name || 'mahasiswa'}</strong> agar
                        dapat segera memperbaiki pilihan KRS-nya.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <InputLabel htmlFor="krs_reject_notes" value="Catatan Penolakan / Revisi" />
                        <Textarea
                            id="krs_reject_notes"
                            rows={4}
                            value={data.notes}
                            onChange={(e) => {
                                clearErrors('notes');
                                setData('notes', e.target.value);
                            }}
                            placeholder="Contoh: Silakan ganti kelas TI-1A yang penuh ke TI-1B atau kurangi beban SKS."
                            className="mt-1.5"
                            required
                        />
                        <InputError message={errors.notes} className="mt-1.5" />
                    </div>

                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            variant="destructive"
                            disabled={processing || !data.notes.trim()}
                        >
                            {processing ? 'Memproses...' : 'Tolak KRS'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
