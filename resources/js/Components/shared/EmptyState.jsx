import { cn } from '@/lib/utils';
import { Inbox } from 'lucide-react';

export default function EmptyState({
    icon: Icon = Inbox,
    title = 'Belum ada data',
    description = 'Data akan tampil di sini setelah tersedia.',
    action = null,
    className = '',
}) {
    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center',
                className,
            )}
        >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-navy-700 shadow-sm">
                <Icon className="h-5 w-5" />
            </div>
            <h4 className="mt-4 text-sm font-bold text-navy-950">{title}</h4>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                {description}
            </p>
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}
