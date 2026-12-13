import { cn } from '@/lib/utils';

const TONE_CLASSES = {
    navy: 'bg-navy-900 text-gold-300',
    gold: 'bg-gold-500/15 text-gold-700 border border-gold-300/60',
    emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border border-amber-200',
    sky: 'bg-sky-50 text-sky-700 border border-sky-200',
    rose: 'bg-rose-50 text-rose-700 border border-rose-200',
};

export default function StatCard({
    title,
    value,
    subtitle,
    badge,
    icon: Icon,
    tone = 'navy',
    className = '',
}) {
    return (
        <div
            className={cn(
                'flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:border-gold-300 hover:shadow-md',
                className,
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        {title}
                    </p>
                    <p className="mt-2 truncate font-display text-2xl font-extrabold tracking-tight text-navy-950 sm:text-[1.65rem]">
                        {value}
                    </p>
                </div>
                {Icon && (
                    <div
                        className={cn(
                            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                            TONE_CLASSES[tone] || TONE_CLASSES.navy,
                        )}
                    >
                        <Icon className="h-5 w-5" />
                    </div>
                )}
            </div>

            {(subtitle || badge) && (
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                    <span className="truncate text-slate-500">{subtitle}</span>
                    {badge && (
                        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-navy-900">
                            {badge}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
