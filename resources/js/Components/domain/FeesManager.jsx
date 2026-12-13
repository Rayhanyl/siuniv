import GenerateFeesModal from '@/Components/domain/GenerateFeesModal';
import DataTable from '@/Components/shared/DataTable';
import DataTableToolbar from '@/Components/shared/DataTableToolbar';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { useTableFilters } from '@/hooks/useTableFilters';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatRupiah } from '@/lib/formatters';
import { Head, Link } from '@inertiajs/react';
import { Download, Eye, Plus } from 'lucide-react';
import { useState } from 'react';

export default function FeesManager({
    routePrefix = 'admin',
    lockedScope = null,
    fees,
    filters = {},
    departments = [],
    academicYears = [],
    statusOptions = [],
}) {
    const [generateOpen, setGenerateOpen] = useState(false);

    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: `${routePrefix}.fees.index`,
            initialFilters: filters,
        });

    const hasActiveFilters = Boolean(
        tableFilters.search ||
            tableFilters.department_id ||
            tableFilters.academic_year_id ||
            tableFilters.status,
    );

    const exportParams = {
        ...(tableFilters.search ? { search: tableFilters.search } : {}),
        ...(tableFilters.department_id ? { department_id: tableFilters.department_id } : {}),
        ...(tableFilters.academic_year_id ? { academic_year_id: tableFilters.academic_year_id } : {}),
        ...(tableFilters.status ? { status: tableFilters.status } : {}),
    };

    const columns = [
        {
            key: 'fee_code',
            sortKey: 'fee_code',
            sortable: true,
            label: 'Kode Tagihan',
            render: (row) => (
                <div>
                    <span className="font-mono text-xs font-bold text-navy-900">
                        {row.fee_code}
                    </span>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                        {row.academic_year?.name || '-'} ({row.academic_year?.semester || '-'})
                    </p>
                </div>
            ),
        },
        {
            key: 'student',
            label: 'Mahasiswa',
            render: (row) => (
                <div>
                    <p className="font-bold text-navy-950">
                        {row.student?.user?.name || '-'}
                    </p>
                    <p className="text-xs text-slate-500">
                        NIM {row.student?.student_number || '-'} •{' '}
                        {row.student?.department?.name || '-'} • Smst {row.semester}
                    </p>
                </div>
            ),
        },
        {
            key: 'total_amount',
            sortKey: 'total_amount',
            sortable: true,
            label: 'Nominal UKT',
            render: (row) => (
                <div>
                    <p className="text-xs font-bold text-navy-950">
                        {formatRupiah(row.total_amount)}
                    </p>
                    <p className="text-[11px] text-emerald-700">
                        Terbayar: {formatRupiah(row.paid_amount)}
                    </p>
                </div>
            ),
        },
        {
            key: 'remaining_amount',
            sortKey: 'remaining_amount',
            sortable: true,
            label: 'Sisa Tagihan',
            render: (row) => (
                <span className="text-xs font-bold text-amber-800">
                    {formatRupiah(row.remaining_amount)}
                </span>
            ),
        },
        {
            key: 'status',
            sortKey: 'status',
            sortable: true,
            label: 'Status',
            render: (row) => (
                <div className="flex flex-col items-start gap-1">
                    <StatusBadge status={row.status} />
                    {Number(row.pending_installments_count || 0) > 0 && (
                        <span className="text-[11px] font-semibold text-amber-700">
                            {row.pending_installments_count} cicilan tertunda
                        </span>
                    )}
                </div>
            ),
        },
        {
            key: 'actions',
            label: 'Aksi',
            headerClassName: 'text-right',
            cellClassName: 'text-right',
            render: (row) => (
                <Button asChild size="sm" variant="outline" className="h-8 gap-1 text-xs">
                    <Link href={route(`${routePrefix}.fees.show`, row.id)}>
                        <Eye className="h-3.5 w-3.5" /> Detail
                    </Link>
                </Button>
            ),
        },
    ];

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Tagihan & Cicilan UKT</h2>}
            skeleton={<TableSkeleton rows={6} columns={6} />}
        >
            <Head title="Tagihan & Cicilan UKT" />
            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={
                            lockedScope?.department_name
                                ? `Prodi ${lockedScope.department_name}`
                                : 'Keuangan Akademik'
                        }
                        title="Manajemen Tagihan & Pembayaran UKT"
                        description="Terbitkan tagihan semesteran, pantau status cicilan, verifikasi manual, dan ekspor rekap UKT."
                    />

                    <DataTableToolbar
                        search={tableFilters.search || ''}
                        searchPlaceholder="Cari kode tagihan, NIM, atau nama..."
                        onSearchChange={(val) => updateFilter('search', val)}
                        perPage={tableFilters.per_page || '15'}
                        onPerPageChange={(val) => updateFilter('per_page', val)}
                        hasActiveFilters={hasActiveFilters}
                        onReset={resetFilters}
                        filters={
                            <div className="flex flex-wrap gap-2">
                                {!lockedScope && departments.length > 0 && (
                                    <Select
                                        value={tableFilters.department_id || 'all'}
                                        onValueChange={(val) =>
                                            updateFilter(
                                                'department_id',
                                                val === 'all' ? '' : val,
                                            )
                                        }
                                    >
                                        <SelectTrigger className="h-9 w-[170px] bg-white text-xs">
                                            <SelectValue placeholder="Semua Prodi" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Prodi</SelectItem>
                                            {departments.map((d) => (
                                                <SelectItem key={d.id} value={String(d.id)}>
                                                    {d.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}

                                <Select
                                    value={tableFilters.academic_year_id || 'all'}
                                    onValueChange={(val) =>
                                        updateFilter(
                                            'academic_year_id',
                                            val === 'all' ? '' : val,
                                        )
                                    }
                                >
                                    <SelectTrigger className="h-9 w-[180px] bg-white text-xs">
                                        <SelectValue placeholder="Semua Tahun Akademik" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Tahun Akademik</SelectItem>
                                        {academicYears.map((y) => (
                                            <SelectItem key={y.id} value={String(y.id)}>
                                                {y.name} ({y.semester})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={tableFilters.status || 'all'}
                                    onValueChange={(val) =>
                                        updateFilter('status', val === 'all' ? '' : val)
                                    }
                                >
                                    <SelectTrigger className="h-9 w-[140px] bg-white text-xs">
                                        <SelectValue placeholder="Semua Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Status</SelectItem>
                                        {statusOptions.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        }
                        actions={
                            <div className="flex flex-wrap gap-2">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="outline" className="gap-1.5">
                                            <Download className="h-4 w-4" /> Ekspor Rekap
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem asChild>
                                            <a
                                                href={route(`${routePrefix}.fees.export`, {
                                                    ...exportParams,
                                                    format: 'csv',
                                                })}
                                            >
                                                Unduh CSV (.csv)
                                            </a>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem asChild>
                                            <a
                                                href={route(`${routePrefix}.fees.export`, {
                                                    ...exportParams,
                                                    format: 'xlsx',
                                                })}
                                            >
                                                Unduh Excel (.xlsx)
                                            </a>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                                <Button
                                    type="button"
                                    onClick={() => setGenerateOpen(true)}
                                    className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                                >
                                    <Plus className="h-4 w-4" /> Terbitkan Tagihan
                                </Button>
                            </div>
                        }
                    />

                    <DataTable
                        columns={columns}
                        paginator={fees}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada tagihan UKT"
                        emptyDescription="Gunakan tombol Terbitkan Tagihan untuk membuat tagihan massal mahasiswa aktif."
                    />
                </div>
            </div>

            <GenerateFeesModal
                open={generateOpen}
                onOpenChange={setGenerateOpen}
                routePrefix={routePrefix}
                lockedScope={lockedScope}
                academicYears={academicYears}
                departments={departments}
            />
        </AuthenticatedLayout>
    );
}
