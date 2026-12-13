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
import { getInitials, storageUrl } from '@/lib/formatters';
import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({
    operators,
    filters = {},
    faculties = [],
    departments = [],
}) {
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: 'admin.operators.index',
            initialFilters: filters,
        });

    const hasActiveFilters = Boolean(
        tableFilters.search || tableFilters.faculty_id || tableFilters.department_id,
    );

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }
        setDeleting(true);
        router.delete(route('admin.operators.destroy', deleteTarget.id), {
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
            label: 'Operator',
            render: (row) => (
                <div className="flex items-center gap-3">
                    {row.user?.avatar ? (
                        <img
                            src={storageUrl(row.user.avatar)}
                            alt={row.user?.name || 'Operator'}
                            className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
                        />
                    ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-gold-300">
                            {getInitials(row.user?.name || 'OP')}
                        </div>
                    )}
                    <div className="min-w-0">
                        <p className="truncate font-bold text-navy-950">
                            {row.user?.name || '-'}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                            {row.user?.email || '-'}
                        </p>
                    </div>
                </div>
            ),
        },
        {
            key: 'employee_number',
            sortKey: 'employee_number',
            sortable: true,
            label: 'NIP / No. Pegawai',
            render: (row) => (
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-navy-900">
                    {row.employee_number}
                </span>
            ),
        },
        {
            key: 'scope',
            label: 'Fakultas & Prodi',
            render: (row) => (
                <div>
                    <p className="text-xs font-semibold text-navy-900">
                        {row.department?.name || '-'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                        {row.faculty?.name || '-'}
                    </p>
                </div>
            ),
        },
        {
            key: 'actions',
            label: 'Aksi',
            headerClassName: 'text-right',
            cellClassName: 'text-right',
            render: (row) => (
                <div className="flex justify-end gap-1.5">
                    <Button asChild size="sm" variant="outline" className="h-8 gap-1 text-xs">
                        <Link href={route('admin.operators.edit', row.id)}>
                            <Pencil className="h-3.5 w-3.5" /> Edit
                        </Link>
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-8 gap-1 border-rose-200 text-xs text-rose-700 hover:bg-rose-50"
                        onClick={() => setDeleteTarget(row)}
                    >
                        <Trash2 className="h-3.5 w-3.5" /> Hapus
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Data Operator</h2>}
            skeleton={<TableSkeleton rows={6} columns={4} />}
        >
            <Head title="Data Operator" />
            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Civitas Akademik"
                        title="Manajemen Operator Prodi"
                        description="Kelola akun operator akademik yang bertugas pada masing-masing fakultas dan program studi."
                    />

                    <DataTableToolbar
                        search={tableFilters.search || ''}
                        searchPlaceholder="Cari nama, email, atau NIP..."
                        onSearchChange={(val) => updateFilter('search', val)}
                        perPage={tableFilters.per_page || '15'}
                        onPerPageChange={(val) => updateFilter('per_page', val)}
                        hasActiveFilters={hasActiveFilters}
                        onReset={resetFilters}
                        filters={
                            <div className="flex flex-wrap gap-2">
                                <Select
                                    value={tableFilters.faculty_id || 'all'}
                                    onValueChange={(val) =>
                                        updateFilter('faculty_id', val === 'all' ? '' : val)
                                    }
                                >
                                    <SelectTrigger className="h-9 w-[170px] bg-white text-xs">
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
                                    value={tableFilters.department_id || 'all'}
                                    onValueChange={(val) =>
                                        updateFilter('department_id', val === 'all' ? '' : val)
                                    }
                                >
                                    <SelectTrigger className="h-9 w-[180px] bg-white text-xs">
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
                            </div>
                        }
                        actions={
                            <Button
                                asChild
                                className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                            >
                                <Link href={route('admin.operators.create')}>
                                    <Plus className="h-4 w-4" /> Tambah Operator
                                </Link>
                            </Button>
                        }
                    />

                    <DataTable
                        columns={columns}
                        paginator={operators}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada data operator"
                        emptyDescription="Tambahkan akun operator untuk membantu pengelolaan operasional program studi."
                    />
                </div>
            </div>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Akun Operator?"
                description={`Akun "${deleteTarget?.user?.name}" (${deleteTarget?.employee_number}) akan dihapus dari sistem.`}
                confirmLabel="Ya, Hapus"
                variant="destructive"
                processing={deleting}
                onConfirm={handleConfirmDelete}
            />
        </AuthenticatedLayout>
    );
}
