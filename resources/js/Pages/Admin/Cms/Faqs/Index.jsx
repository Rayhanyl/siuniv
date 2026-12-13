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
import FaqModalForm from '@/Pages/Admin/Cms/Faqs/Partials/FaqModalForm';
import { Head, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({ faqs, filters = {}, categories = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: 'admin.cms.faqs.index',
            initialFilters: filters,
        });

    const hasActiveFilters = Boolean(
        tableFilters.search || tableFilters.category || tableFilters.is_active,
    );

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        router.delete(route('admin.cms.faqs.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const columns = [
        {
            key: 'question',
            sortKey: 'question',
            sortable: true,
            label: 'Pertanyaan & Jawaban',
            render: (row) => (
                <div className="max-w-lg">
                    <p className="font-bold text-navy-950">{row.question}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                        {row.answer}
                    </p>
                </div>
            ),
        },
        {
            key: 'category',
            sortKey: 'category',
            sortable: true,
            label: 'Kategori',
            render: (row) => (
                <span className="rounded-md bg-navy-50 px-2.5 py-1 text-xs font-bold text-navy-800">
                    {row.category}
                </span>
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
                        aria-label={`Edit ${row.question}`}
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
                        aria-label={`Hapus ${row.question}`}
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
                    Manajemen FAQ
                </h2>
            }
            skeleton={<TableSkeleton rows={5} columns={5} />}
        >
            <Head title="FAQ (CMS)" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="CMS Portal Publik"
                        title="Pertanyaan Umum (FAQ)"
                        description="Kelola daftar tanya jawab seputar akademik, PMB, dan pembayaran UKT."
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
                                <span>Tambah FAQ</span>
                            </Button>
                        }
                    />

                    <DataTableToolbar
                        search={tableFilters.search}
                        searchPlaceholder="Cari pertanyaan atau jawaban..."
                        onSearchChange={(val) => updateFilter('search', val)}
                        perPage={tableFilters.per_page}
                        onPerPageChange={(val) => updateFilter('per_page', val)}
                        hasActiveFilters={hasActiveFilters}
                        onReset={resetFilters}
                        filters={
                            <>
                                <Select
                                    value={tableFilters.category || 'all'}
                                    onValueChange={(val) => updateFilter('category', val)}
                                >
                                    <SelectTrigger className="h-10 w-36 bg-white text-xs font-medium">
                                        <SelectValue placeholder="Semua Kategori" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Kategori</SelectItem>
                                        {categories.map((cat) => (
                                            <SelectItem key={cat.value} value={cat.value}>
                                                {cat.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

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
                            </>
                        }
                    />

                    <DataTable
                        columns={columns}
                        paginator={faqs}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada FAQ"
                        emptyDescription="Tambahkan pertanyaan umum yang paling sering ditanyakan calon mahasiswa maupun civitas."
                    />
                </div>
            </div>

            <FaqModalForm
                open={modalOpen}
                onOpenChange={setModalOpen}
                faq={editingItem}
                categories={categories}
            />

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus FAQ?"
                description={`FAQ "${deleteTarget?.question ?? ''}" akan dihapus permanen.`}
                confirmLabel="Ya, Hapus"
                processing={deleting}
                onConfirm={handleConfirmDelete}
            />
        </AuthenticatedLayout>
    );
}
