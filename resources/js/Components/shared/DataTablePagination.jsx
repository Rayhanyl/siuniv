import { formatNumberID } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function normalizePaginationLabel(label) {
    if (!label) {
        return '';
    }

    const stripped = String(label).replace(/&laquo;|&raquo;/g, '').trim();
    if (stripped.toLowerCase().includes('previous')) {
        return 'Sebelumnya';
    }
    if (stripped.toLowerCase().includes('next')) {
        return 'Berikutnya';
    }

    return stripped;
}

export default function DataTablePagination({ paginator }) {
    if (!paginator || !paginator.links || paginator.links.length <= 3) {
        return paginator?.total > 0 ? (
            <div className="border-t border-slate-200/80 px-5 py-3.5 text-xs text-slate-500">
                Menampilkan {formatNumberID(paginator.from ?? 0)}&ndash;
                {formatNumberID(paginator.to ?? 0)} dari{' '}
                {formatNumberID(paginator.total ?? 0)} data
            </div>
        ) : null;
    }

    return (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 px-5 py-3.5 sm:flex-row">
            <p className="text-xs text-slate-500">
                Menampilkan{' '}
                <span className="font-semibold text-navy-900">
                    {formatNumberID(paginator.from ?? 0)}&ndash;
                    {formatNumberID(paginator.to ?? 0)}
                </span>{' '}
                dari{' '}
                <span className="font-semibold text-navy-900">
                    {formatNumberID(paginator.total ?? 0)}
                </span>{' '}
                data
            </p>

            <nav className="flex flex-wrap items-center gap-1" aria-label="Paginasi">
                {paginator.links.map((link, index) => {
                    const isFirst = index === 0;
                    const isLast = index === paginator.links.length - 1;
                    const label = normalizePaginationLabel(link.label);

                    if (!link.url) {
                        return (
                            <span
                                key={`${index}-${label}`}
                                className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-400"
                            >
                                {isFirst ? (
                                    <ChevronLeft className="h-4 w-4" />
                                ) : isLast ? (
                                    <ChevronRight className="h-4 w-4" />
                                ) : (
                                    label
                                )}
                            </span>
                        );
                    }

                    return (
                        <Link
                            key={`${index}-${label}`}
                            href={link.url}
                            preserveState
                            preserveScroll
                            className={cn(
                                'inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold transition',
                                link.active
                                    ? 'border-navy-900 bg-navy-900 text-white'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-gold-400 hover:bg-slate-50',
                            )}
                        >
                            {isFirst ? (
                                <ChevronLeft className="h-4 w-4" />
                            ) : isLast ? (
                                <ChevronRight className="h-4 w-4" />
                            ) : (
                                label
                            )}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
