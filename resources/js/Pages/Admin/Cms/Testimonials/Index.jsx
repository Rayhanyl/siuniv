import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import DataTable from '@/Components/shared/DataTable';
import DataTableToolbar from '@/Components/shared/DataTableToolbar';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { useTableFilters } from '@/hooks/useTableFilters';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { getInitials, storageUrl } from '@/lib/formatters';
import TestimonialModalForm from '@/Pages/Admin/Cms/Testimonials/Partials/TestimonialModalForm';
import { Head, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({ testimonials, filters = {} }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: 'admin.cms.testimonials.index',
            initialFilters: filters,
        });

    const hasActiveFilters = Boolean(
        tableFilters.search || (tableFilters.is_active !== '' && tableFilters.is_active !== undefined),
    );

    const openCreate = () => {
        setEditingItem(null);
        setModalOpen(true);
    };

    const openEdit = (item) => {
        setEditingItem(item);
        setModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        router.delete(route('admin.cms.testimonials.destroy', deleteTarget.id), {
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
            label: 'Narasumber',
            render: (row) => (
                <div className="flex items-center gap-3">
                    {row.photo ? (
                        <img
                            src={storageUrl(row.photo)}
                            alt={row.name}
                            className="h-10 w-10 shrink-0 rounded-xl object-cover"
                        />
                    ) : (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-xs font-bold text-gold-300">
                            {getInitials(row.name)}
                        </span>
                    )}
                    <div>
                        <p className="font-bold text-navy-950">{row.name}</p>
                        <p className="text-xs text-slate-500">
                            {row.role_or_batch} &bull; {row.department_name}
                        </p>
                    </div>
                </div>
            ),
        },
        {
            key: 'quote',
            label: 'Kutipan',
            render: (row) => (
                <p className="line-clamp-2 max-w-md text-xs leading-relaxed text-slate-600">
                    &ldquo;{row.quote}&rdquo;
                </p>
            ),
        },
        {
            key: 'sort_order',
            sortKey: 'sort_order',
            sortable: true,
            label: 'Urutan',
            render: (row) => (
                <span className="font-semibold text-navy-900">{row.sort_order}</span>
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
                        aria-label={`Edit ${row.name}`}
                        onClick={() => openEdit(row)}
                    >
                        <Pencil className="h-3.5 w-3.5" />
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
            header={
                <h2 className="text-lg font-bold text-navy-950">
                    Manajemen Testimoni
                </h2>
            }
            skeleton={<TableSkeleton rows={5} columns={5} />}
        >
            <Head title="Testimoni (CMS)" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="CMS Portal Publik"
                        title="Testimoni Alumni & Mahasiswa"
                        description="Kelola kutipan prestasi mahasiswa dan pengalaman alumni pada halaman depan."
                        actions={
                            <Button type="button" onClick={openCreate} className="gap-2">
                                <Plus className="h-4 w-4" />
                                <span>Tambah Testimoni</span>
                            </Button>
                        }
                    />

                    <DataTableToolbar
                        search={tableFilters.search}
                        searchPlaceholder="Cari nama, prodi, atau kutipan..."
                        onSearchChange={(val) => updateFilter('search', val)}
                        perPage={tableFilters.per_page}
                        onPerPageChange={(val) => updateFilter('per_page', val)}
                        hasActiveFilters={hasActiveFilters}
                        onReset={resetFilters}
                        filters={
                            <Select
                                value={tableFilters.is_active || 'all'}
                                onValueChange={(val) => updateFilter('is_active', val)}
                            >
                                <SelectTrigger className="h-10 w-36 bg-white text-xs font-medium">
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Status</SelectItem>
                                    <SelectItem value="1">Aktif</SelectItem>
                                    <SelectItem value="0">Non-Aktif</SelectItem>
                                </SelectContent>
                            </Select>
                        }
                    />

                    <DataTable
                        columns={columns}
                        paginator={testimonials}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada testimoni"
                        emptyDescription="Tambahkan testimoni alumni atau mahasiswa berprestasi untuk ditampilkan."
                    />
                </div>
            </div>

            <TestimonialModalForm
                open={modalOpen}
                onOpenChange={setModalOpen}
                testimonial={editingItem}
            />

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Testimoni?"
                description={`Testimoni dari "${deleteTarget?.name ?? ''}" akan dihapus permanen.`}
                confirmLabel="Ya, Hapus"
                processing={deleting}
                onConfirm={handleConfirmDelete}
            />
        </AuthenticatedLayout>
    );
}
