import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import DataTable from '@/Components/shared/DataTable';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import { useTableFilters } from '@/hooks/useTableFilters';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatRupiah } from '@/lib/formatters';
import FeeSettingModalForm from '@/Pages/Admin/FeeSettings/Partials/FeeSettingModalForm';
import { Head, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({
    feeSettings,
    filters = {},
    academicYears = [],
    departments = [],
}) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { filters: tableFilters, toggleSort } = useTableFilters({
        routeName: 'admin.fee-settings.index',
        initialFilters: filters,
    });

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        router.delete(route('admin.fee-settings.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const columns = [
        {
            key: 'scope',
            label: 'Cakupan Aturan',
            render: (row) => (
                <div>
                    <p className="font-bold text-navy-950">
                        {row.department?.name || 'Semua Program Studi (Global)'}
                    </p>
                    <p className="text-xs text-slate-500">
                        {row.academic_year
                            ? `TA ${row.academic_year.name} (${row.academic_year.semester})`
                            : 'Berlaku di Semua Tahun Akademik'}
                    </p>
                </div>
            ),
        },
        {
            key: 'allow_installment',
            label: 'Mode Cicilan',
            render: (row) => (
                <StatusBadge
                    status={row.allow_installment ? 'Aktif' : 'Non-Aktif'}
                    label={row.allow_installment ? 'Cicilan Aktif' : 'Wajib Lunas'}
                />
            ),
        },
        {
            key: 'max_installments',
            sortKey: 'max_installments',
            sortable: true,
            label: 'Maks. Termin',
            render: (row) => (
                <span className="font-semibold text-navy-900">
                    {row.max_installments}x
                </span>
            ),
        },
        {
            key: 'min_first_installment_percent',
            sortKey: 'min_first_installment_percent',
            sortable: true,
            label: 'Syarat DP KRS',
            render: (row) => (
                <span className="text-xs text-slate-700">
                    Min. {row.min_first_installment_percent}% &bull;{' '}
                    {formatRupiah(row.min_installment_amount)}
                </span>
            ),
        },
        {
            key: 'actions',
            label: 'Aksi',
            headerClassName: 'text-right',
            cellClassName: 'text-right',
            render: (row) => {
                const isGlobalDefault = !row.academic_year_id && !row.department_id;
                return (
                    <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            aria-label="Edit aturan cicilan"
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
                            disabled={isGlobalDefault}
                            aria-label="Hapus aturan cicilan"
                            onClick={() => setDeleteTarget(row)}
                            className="text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                );
            },
        },
    ];

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Aturan Cicilan UKT</h2>}
            skeleton={<TableSkeleton rows={4} columns={5} />}
        >
            <Head title="Aturan Cicilan UKT" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Keuangan & UKT"
                        title="Kebijakan Termin & Cicilan UKT"
                        description="Atur batas maksimal termin pembayaran, minimal DP termin pertama untuk KRS, dan nominal minimal cicilan."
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
                                <span>Tambah Aturan</span>
                            </Button>
                        }
                    />

                    <DataTable
                        columns={columns}
                        paginator={feeSettings}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada aturan cicilan"
                    />
                </div>
            </div>

            <FeeSettingModalForm
                open={modalOpen}
                onOpenChange={setModalOpen}
                feeSetting={editingItem}
                academicYears={academicYears}
                departments={departments}
            />

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Aturan Cicilan?"
                description="Aturan cicilan khusus ini akan dihapus dan sistem akan kembali mengacu ke aturan global."
                confirmLabel="Ya, Hapus"
                processing={deleting}
                onConfirm={handleConfirmDelete}
            />
        </AuthenticatedLayout>
    );
}
