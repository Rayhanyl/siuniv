import DataTablePagination from '@/Components/shared/DataTablePagination';
import EmptyState from '@/Components/shared/EmptyState';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/Components/ui/table';
import { cn } from '@/lib/utils';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

export default function DataTable({
    columns = [],
    paginator = null,
    rows = null,
    sort = '',
    direction = 'desc',
    onSort,
    emptyTitle = 'Belum ada data',
    emptyDescription = 'Data tidak ditemukan atau belum tersedia.',
    emptyAction = null,
    rowKey = (row) => row.id,
}) {
    const items = rows ?? paginator?.data ?? [];

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
            {items.length > 0 ? (
                <>
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50/90 hover:bg-slate-50/90">
                                {columns.map((column) => {
                                    const isSorted = sort === column.sortKey;
                                    return (
                                        <TableHead
                                            key={column.key}
                                            className={cn(
                                                'h-11 px-4 text-xs font-bold uppercase tracking-wider text-navy-900',
                                                column.headerClassName,
                                            )}
                                        >
                                            {column.sortable && onSort ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onSort(column.sortKey || column.key)
                                                    }
                                                    className="inline-flex items-center gap-1.5 transition hover:text-gold-700"
                                                >
                                                    <span>{column.label}</span>
                                                    {isSorted ? (
                                                        direction === 'asc' ? (
                                                            <ArrowUp className="h-3.5 w-3.5 text-gold-600" />
                                                        ) : (
                                                            <ArrowDown className="h-3.5 w-3.5 text-gold-600" />
                                                        )
                                                    ) : (
                                                        <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                                                    )}
                                                </button>
                                            ) : (
                                                column.label
                                            )}
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {items.map((row, index) => (
                                <TableRow
                                    key={rowKey(row, index)}
                                    className="border-slate-100 hover:bg-slate-50/60"
                                >
                                    {columns.map((column) => (
                                        <TableCell
                                            key={column.key}
                                            className={cn(
                                                'px-4 py-3.5 text-sm text-slate-700',
                                                column.cellClassName,
                                            )}
                                        >
                                            {column.render
                                                ? column.render(row, index)
                                                : row[column.key]}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    {paginator && <DataTablePagination paginator={paginator} />}
                </>
            ) : (
                <div className="p-6">
                    <EmptyState
                        title={emptyTitle}
                        description={emptyDescription}
                        action={emptyAction}
                        className="border-0 bg-transparent py-8"
                    />
                </div>
            )}
        </div>
    );
}
