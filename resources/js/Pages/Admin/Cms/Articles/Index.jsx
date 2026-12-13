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
import { formatDateID, storageUrl } from '@/lib/formatters';
import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({ articles, filters = {}, categories = [], statuses = [] }) {
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: 'admin.cms.articles.index',
            initialFilters: filters,
        });

    const hasActiveFilters = Boolean(
        tableFilters.search || tableFilters.category || tableFilters.status,
    );

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        router.delete(route('admin.cms.articles.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const columns = [
        {
            key: 'title',
            sortKey: 'title',
            sortable: true,
            label: 'Artikel',
            render: (row) => (
                <div className="flex items-center gap-3">
                    {row.thumbnail ? (
                        <img
                            src={storageUrl(row.thumbnail)}
                            alt={row.title}
                            className="h-10 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
                        />
                    ) : (
                        <div className="flex h-10 w-14 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-[10px] font-bold text-gold-300">
                            CMS
                        </div>
                    )}
                    <div className="min-w-0">
                        <p className="max-w-xs truncate font-bold text-navy-950">
                            {row.title}
                        </p>
                        <p className="max-w-xs truncate text-xs text-slate-500">
                            {row.excerpt}
                        </p>
                    </div>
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
            key: 'status',
            sortKey: 'status',
            sortable: true,
            label: 'Status',
            render: (row) => <StatusBadge status={row.status} />,
        },
        {
            key: 'published_at',
            sortKey: 'published_at',
            sortable: true,
            label: 'Tanggal Terbit',
            render: (row) => (
                <span className="text-xs text-slate-600">
                    {formatDateID(row.published_at || row.created_at)}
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
                            href={route('admin.cms.articles.edit', row.id)}
                            aria-label={`Edit ${row.title}`}
                        >
                            <Pencil className="h-3.5 w-3.5" />
                        </Link>
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Hapus ${row.title}`}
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
                    Manajemen Artikel &amp; Berita
                </h2>
            }
            skeleton={<TableSkeleton rows={6} columns={5} />}
        >
            <Head title="Artikel & Berita (CMS)" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="CMS Portal Publik"
                        title="Artikel, Berita & Pengumuman"
                        description="Kelola publikasi berita, pengumuman KRS/UKT, prestasi mahasiswa, dan informasi beasiswa."
                        actions={
                            <Button asChild className="gap-2">
                                <Link href={route('admin.cms.articles.create')}>
                                    <Plus className="h-4 w-4" />
                                    <span>Tulis Artikel</span>
                                </Link>
                            </Button>
                        }
                    />

                    <DataTableToolbar
                        search={tableFilters.search}
                        searchPlaceholder="Cari judul atau ringkasan..."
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
                                    <SelectTrigger className="h-10 w-40 bg-white text-xs font-medium">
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
                                    value={tableFilters.status || 'all'}
                                    onValueChange={(val) => updateFilter('status', val)}
                                >
                                    <SelectTrigger className="h-10 w-36 bg-white text-xs font-medium">
                                        <SelectValue placeholder="Semua Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Status</SelectItem>
                                        {statuses.map((st) => (
                                            <SelectItem key={st.value} value={st.value}>
                                                {st.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </>
                        }
                    />

                    <DataTable
                        columns={columns}
                        paginator={articles}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada artikel"
                        emptyDescription="Tambahkan artikel atau pengumuman pertama untuk ditampilkan di halaman depan."
                    />
                </div>
            </div>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Artikel?"
                description={`Artikel "${deleteTarget?.title ?? ''}" akan dihapus permanen beserta gambar sampulnya.`}
                confirmLabel="Ya, Hapus"
                processing={deleting}
                onConfirm={handleConfirmDelete}
            />
        </AuthenticatedLayout>
    );
}
