import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import DataTable from '@/Components/shared/DataTable';
import DataTableToolbar from '@/Components/shared/DataTableToolbar';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import { useTableFilters } from '@/hooks/useTableFilters';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDateID } from '@/lib/formatters';
import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({ academicYears, filters = {} }) {
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: 'admin.academic-years.index',
            initialFilters: filters,
        });

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        router.delete(route('admin.academic-years.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const columns = [
        {
            key: 'name',
            sortKey: 'name',
            sortable: true,
            label: 'Tahun Akademik',
            render: (row) => (
                <div>
                    <p className="font-bold text-navy-950">
                        {row.name} &bull; {row.semester}
                    </p>
                    <p className="text-xs text-slate-500">
                        {formatDateID(row.start_date)} &ndash; {formatDateID(row.end_date)}
                    </p>
                </div>
            ),
        },
        {
            key: 'is_active',
            sortKey: 'is_active',
            sortable: true,
            label: 'Status',
            render: (row) => (
                <StatusBadge status={row.is_active ? 'Aktif' : 'Non-Aktif'} />
            ),
        },
        {
            key: 'is_krs_open',
            label: 'Masa KRS',
            render: (row) => (
                <StatusBadge status={row.is_krs_open ? 'Dibuka' : 'Ditutup'} />
            ),
        },
        {
            key: 'is_grade_open',
            label: 'Input Nilai',
            render: (row) => (
                <StatusBadge status={row.is_grade_open ? 'Dibuka' : 'Ditutup'} />
            ),
        },
        {
            key: 'actions',
            label: 'Aksi',
            headerClassName: 'text-right',
            cellClassName: 'text-right',
            render: (row) => (
                <div className="inline-flex items-center justify-end gap-1.5">
                    <Button variant="outline" size="sm" asChild>
                        <Link
                            href={route('admin.academic-years.edit', row.id)}
                            aria-label={`Edit ${row.name}`}
                        >
                            <Pencil className="h-3.5 w-3.5" />
                        </Link>
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={row.is_active}
                        aria-label={`Hapus ${row.name}`}
                        onClick={() => setDeleteTarget(row)}
                        className="text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Tahun Akademik</h2>}
            skeleton={<TableSkeleton rows={5} columns={5} />}
        >
            <Head title="Tahun Akademik" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Master Akademik"
                        title="Daftar Tahun Akademik"
                        description="Tetapkan satu tahun akademik aktif beserta jendela pengisian KRS dan penilaian."
                        actions={
                            <Button asChild className="gap-2">
                                <Link href={route('admin.academic-years.create')}>
                                    <Plus className="h-4 w-4" />
                                    <span>Tambah Tahun Akademik</span>
                                </Link>
                            </Button>
                        }
                    />

                    <DataTableToolbar
                        search={tableFilters.search}
                        searchPlaceholder="Cari tahun akademik atau semester..."
                        onSearchChange={(val) => updateFilter('search', val)}
                        perPage={tableFilters.per_page}
                        onPerPageChange={(val) => updateFilter('per_page', val)}
                        hasActiveFilters={Boolean(tableFilters.search)}
                        onReset={resetFilters}
                    />

                    <DataTable
                        columns={columns}
                        paginator={academicYears}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada tahun akademik"
                    />
                </div>
            </div>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Tahun Akademik?"
                description={`Tahun akademik "${deleteTarget?.name ?? ''} (${deleteTarget?.semester ?? ''})" akan dihapus jika belum digunakan pada transaksi akademik.`}
                confirmLabel="Ya, Hapus"
                processing={deleting}
                onConfirm={handleConfirmDelete}
            />
        </AuthenticatedLayout>
    );
}
