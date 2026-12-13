import { cn } from '@/lib/utils';

const STATUS_STYLES = {
    Aktif: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    Lunas: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    Sukses: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    Approve: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    Published: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    'Sudah Dibaca': 'border-slate-200 bg-slate-100 text-slate-700',

    Dicicil: 'border-amber-200 bg-amber-50 text-amber-800',
    Tertunda: 'border-amber-200 bg-amber-50 text-amber-800',
    Pending: 'border-amber-200 bg-amber-50 text-amber-800',
    Cuti: 'border-amber-200 bg-amber-50 text-amber-800',
    Draft: 'border-amber-200 bg-amber-50 text-amber-800',
    'Belum Dibaca': 'border-amber-200 bg-amber-50 text-amber-800',

    'Belum Bayar': 'border-rose-200 bg-rose-50 text-rose-700',
    Gagal: 'border-rose-200 bg-rose-50 text-rose-700',
    Reject: 'border-rose-200 bg-rose-50 text-rose-700',
    'Non-Aktif': 'border-rose-200 bg-rose-50 text-rose-700',

    Lulus: 'border-sky-200 bg-sky-50 text-sky-700',
    Dibuka: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    Ditutup: 'border-slate-200 bg-slate-100 text-slate-600',
};

export default function StatusBadge({ status, label, className = '' }) {
    const displayText = label || status || '-';
    const tone = STATUS_STYLES[status] || 'border-slate-200 bg-slate-100 text-slate-700';

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                tone,
                className,
            )}
        >
            {displayText}
        </span>
    );
}
