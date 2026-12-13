import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import DataTable from '@/Components/shared/DataTable';
import DataTableToolbar from '@/Components/shared/DataTableToolbar';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
import { Button } from '@/Components/ui/button';
import { useTableFilters } from '@/hooks/useTableFilters';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatNumberID, formatRupiah } from '@/lib/formatters';
import FeeGroupModalForm from '@/Pages/Admin/FeeGroups/Partials/FeeGroupModalForm';
import { Head, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({ feeGroups, filters = {} }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: 'admin.fee-groups.index',
            initialFilters: filters,
        });

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        router.delete(route('admin.fee-groups.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const columns = [
        {
            key: 'group',
            sortKey: 'group',
            sortable: true,
            label: 'Golongan UKT',
            render: (row) => (
                <span className="inline-flex rounded-lg bg-navy-900 px-3 py-1 text-xs font-bold text-gold-300">
                    Golongan {row.group}
                </span>
            ),
        },
        {
            key: 'amount',
            sortKey: 'amount',
            sortable: true,
            label: 'Tarif per Semester',
            render: (row) => (
                <span className="font-bold text-navy-950">
                    {formatRupiah(row.amount)}
                </span>
            ),
        },
        {
            key: 'students_count',
            label: 'Mahasiswa Terdaftar',
            render: (row) => (
                <span className="text-xs text-slate-600">
                    {formatNumberID(row.students_count)} mahasiswa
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
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Edit Golongan ${row.group}`}
                        onClick={() => {
                            setEditingItem(row);
                            setModalOpen(true);
                        }}
                    >
                        <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Hapus Golongan ${row.group}`}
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
            header={<h2 className="text-lg font-bold text-navy-950">Golongan UKT</h2>}
            skeleton={<TableSkeleton rows={5} columns={4} />}
        >
            <Head title="Golongan UKT" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Keuangan & UKT"
                        title="Master Golongan UKT"
                        description="Kelola kelompok tarif Uang Kuliah Tunggal per semester bagi mahasiswa."
                        actions={
                            <Button
                                type="button"
                                onClick={() => {
                                    setEditingItem(null);
                                    setModalOpen(true);
                                }}
                                className="gap-2"
                            >
                                <Plus className="h-4 w-4" />
                                <span>Tambah Golongan</span>
                            </Button>
                        }
                    />

                    <DataTableToolbar
                        search={tableFilters.search}
                        searchPlaceholder="Cari golongan atau nominal..."
                        onSearchChange={(val) => updateFilter('search', val)}
                        perPage={tableFilters.per_page}
                        onPerPageChange={(val) => updateFilter('per_page', val)}
                        hasActiveFilters={Boolean(tableFilters.search)}
                        onReset={resetFilters}
                    />

                    <DataTable
                        columns={columns}
                        paginator={feeGroups}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada golongan UKT"
                    />
                </div>
            </div>

            <FeeGroupModalForm
                open={modalOpen}
                onOpenChange={setModalOpen}
                feeGroup={editingItem}
            />

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Golongan UKT?"
                description={`Golongan UKT ${deleteTarget?.group ?? ''} akan dihapus jika belum digunakan oleh mahasiswa atau tagihan UKT.`}
                confirmLabel="Ya, Hapus"
                processing={deleting}
                onConfirm={handleConfirmDelete}
            />
        </AuthenticatedLayout>
    );
}
