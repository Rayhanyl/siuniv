import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import DataTable from '@/Components/shared/DataTable';
import DataTableToolbar from '@/Components/shared/DataTableToolbar';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
import { Button } from '@/Components/ui/button';
import { useTableFilters } from '@/hooks/useTableFilters';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatNumberID, storageUrl } from '@/lib/formatters';
import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({ faculties, filters = {} }) {
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: 'admin.faculties.index',
            initialFilters: filters,
        });

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        router.delete(route('admin.faculties.destroy', deleteTarget.id), {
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
            label: 'Fakultas',
            render: (row) => (
                <div className="flex items-center gap-3">
                    {row.logo ? (
                        <img
                            src={storageUrl(row.logo)}
                            alt={row.name}
                            className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 object-contain p-0.5"
                        />
                    ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-gold-300">
                            {row.code}
                        </span>
                    )}
                    <div>
                        <p className="font-bold text-navy-950">{row.name}</p>
                        <p className="text-xs text-slate-500">Kode: {row.code}</p>
                    </div>
                </div>
            ),
        },
        {
            key: 'departments_count',
            label: 'Prodi',
            render: (row) => (
                <span className="font-semibold text-navy-900">
                    {formatNumberID(row.departments_count)} Prodi
                </span>
            ),
        },
        {
            key: 'students_count',
            label: 'Mahasiswa',
            render: (row) => (
                <span className="text-slate-600">
                    {formatNumberID(row.students_count)}
                </span>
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
                            href={route('admin.faculties.edit', row.id)}
                            aria-label={`Edit ${row.name}`}
                        >
                            <Pencil className="h-3.5 w-3.5" />
                        </Link>
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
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
            header={<h2 className="text-lg font-bold text-navy-950">Master Fakultas</h2>}
            skeleton={<TableSkeleton rows={5} columns={4} />}
        >
            <Head title="Master Fakultas" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Master Akademik"
                        title="Daftar Fakultas"
                        description="Kelola fakultas beserta kode, logo, dan profil deskripsi publik."
                        actions={
                            <Button asChild className="gap-2">
                                <Link href={route('admin.faculties.create')}>
                                    <Plus className="h-4 w-4" />
                                    <span>Tambah Fakultas</span>
                                </Link>
                            </Button>
                        }
                    />

                    <DataTableToolbar
                        search={tableFilters.search}
                        searchPlaceholder="Cari nama atau kode fakultas..."
                        onSearchChange={(val) => updateFilter('search', val)}
                        perPage={tableFilters.per_page}
                        onPerPageChange={(val) => updateFilter('per_page', val)}
                        hasActiveFilters={Boolean(tableFilters.search)}
                        onReset={resetFilters}
                    />

                    <DataTable
                        columns={columns}
                        paginator={faculties}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada data fakultas"
                    />
                </div>
            </div>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Fakultas?"
                description={`Fakultas "${deleteTarget?.name ?? ''}" akan dihapus jika tidak memiliki prodi atau mahasiswa terkait.`}
                confirmLabel="Ya, Hapus"
                processing={deleting}
                onConfirm={handleConfirmDelete}
            />
        </AuthenticatedLayout>
    );
}
