import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import DataTable from '@/Components/shared/DataTable';
import DataTableToolbar from '@/Components/shared/DataTableToolbar';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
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
import { formatNumberID } from '@/lib/formatters';
import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({ departments, filters = {}, faculties = [] }) {
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: 'admin.departments.index',
            initialFilters: filters,
        });

    const hasActiveFilters = Boolean(
        tableFilters.search || tableFilters.faculty_id || tableFilters.degree,
    );

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        router.delete(route('admin.departments.destroy', deleteTarget.id), {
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
            label: 'Program Studi',
            render: (row) => (
                <div>
                    <p className="font-bold text-navy-950">{row.name}</p>
                    <p className="text-xs text-slate-500">
                        Kode: {row.code} &bull; {row.faculty?.name || '-'}
                    </p>
                </div>
            ),
        },
        {
            key: 'degree',
            sortKey: 'degree',
            sortable: true,
            label: 'Jenjang',
            render: (row) => (
                <span className="rounded-md bg-navy-900 px-2.5 py-1 text-xs font-bold text-gold-300">
                    {row.degree}
                </span>
            ),
        },
        {
            key: 'accreditation',
            label: 'Akreditasi',
            render: (row) => (
                <span className="text-xs font-semibold text-emerald-700">
                    {row.accreditation || '-'}
                </span>
            ),
        },
        {
            key: 'counts',
            label: 'Civitas & MK',
            render: (row) => (
                <span className="text-xs text-slate-600">
                    {formatNumberID(row.courses_count)} MK &bull;{' '}
                    {formatNumberID(row.students_count)} Mhs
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
                            href={route('admin.departments.edit', row.id)}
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
            header={<h2 className="text-lg font-bold text-navy-950">Master Program Studi</h2>}
            skeleton={<TableSkeleton rows={6} columns={5} />}
        >
            <Head title="Program Studi" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Master Akademik"
                        title="Daftar Program Studi"
                        description="Kelola program studi, jenjang pendidikan, akreditasi, dan keterkaitan fakultas."
                        actions={
                            <Button asChild className="gap-2">
                                <Link href={route('admin.departments.create')}>
                                    <Plus className="h-4 w-4" />
                                    <span>Tambah Program Studi</span>
                                </Link>
                            </Button>
                        }
                    />

                    <DataTableToolbar
                        search={tableFilters.search}
                        searchPlaceholder="Cari nama, kode, atau akreditasi..."
                        onSearchChange={(val) => updateFilter('search', val)}
                        perPage={tableFilters.per_page}
                        onPerPageChange={(val) => updateFilter('per_page', val)}
                        hasActiveFilters={hasActiveFilters}
                        onReset={resetFilters}
                        filters={
                            <>
                                <Select
                                    value={tableFilters.faculty_id || 'all'}
                                    onValueChange={(val) => updateFilter('faculty_id', val)}
                                >
                                    <SelectTrigger className="h-10 w-48 bg-white text-xs font-medium">
                                        <SelectValue placeholder="Semua Fakultas" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Fakultas</SelectItem>
                                        {faculties.map((f) => (
                                            <SelectItem key={f.id} value={String(f.id)}>
                                                {f.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={tableFilters.degree || 'all'}
                                    onValueChange={(val) => updateFilter('degree', val)}
                                >
                                    <SelectTrigger className="h-10 w-32 bg-white text-xs font-medium">
                                        <SelectValue placeholder="Semua Jenjang" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Jenjang</SelectItem>
                                        {['D3', 'S1', 'S2', 'S3'].map((d) => (
                                            <SelectItem key={d} value={d}>
                                                {d}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </>
                        }
                    />

                    <DataTable
                        columns={columns}
                        paginator={departments}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada program studi"
                    />
                </div>
            </div>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Program Studi?"
                description={`Program studi "${deleteTarget?.name ?? ''}" akan dihapus jika tidak memiliki mahasiswa atau mata kuliah terkait.`}
                confirmLabel="Ya, Hapus"
                processing={deleting}
                onConfirm={handleConfirmDelete}
            />
        </AuthenticatedLayout>
    );
}
