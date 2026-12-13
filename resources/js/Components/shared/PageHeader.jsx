import { cn } from '@/lib/utils';

export default function PageHeader({
    badge,
    title,
    description,
    actions = null,
    className = '',
}) {
    return (
        <div
            className={cn(
                'flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6',
                className,
            )}
        >
            <div className="min-w-0">
                {badge && (
                    <span className="inline-flex rounded-full bg-navy-50 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-navy-800">
                        {badge}
                    </span>
                )}
                <h1 className="mt-1.5 font-display text-xl font-bold tracking-tight text-navy-950 sm:text-2xl">
                    {title}
                </h1>
                {description && (
                    <p className="mt-1 text-sm text-slate-600">{description}</p>
                )}
            </div>

            {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
        </div>
    );
}
