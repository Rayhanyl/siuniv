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

export default function TeachersManager({
    routePrefix = 'admin',
    lockedScope = null,
    teachers,
    filters = {},
    departments = [],
}) {
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: `${routePrefix}.teachers.index`,
            initialFilters: filters,
        });

    const hasActiveFilters = Boolean(
        tableFilters.search || tableFilters.department_id,
    );

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }
        setDeleting(true);
        router.delete(route(`${routePrefix}.teachers.destroy`, deleteTarget.id), {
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
            label: 'Dosen',
            render: (row) => (
                <div className="flex items-center gap-3">
                    {row.user?.avatar ? (
                        <img
                            src={storageUrl(row.user.avatar)}
                            alt={row.user?.name || 'Dosen'}
                            className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
                        />
                    ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-gold-300">
                            {getInitials(row.user?.name || 'DS')}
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
            key: 'teacher_number',
            sortKey: 'teacher_number',
            sortable: true,
            label: 'NIDN / Jabatan',
            render: (row) => (
                <div>
                    <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-navy-900">
                        {row.teacher_number}
                    </span>
                    {row.academic_title && (
                        <p className="mt-1 text-[11px] text-slate-500">
                            {row.academic_title}
                        </p>
                    )}
                </div>
            ),
        },
        {
            key: 'department',
            label: 'Program Studi',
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
            key: 'load',
            label: 'Beban Ajar',
            render: (row) => (
                <span className="text-xs text-slate-600">
                    {row.courses_count ?? 0} MK • {row.schedules_count ?? 0} Jadwal
                </span>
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
                        <Link href={route(`${routePrefix}.teachers.edit`, row.id)}>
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
            header={<h2 className="text-lg font-bold text-navy-950">Data Dosen</h2>}
            skeleton={<TableSkeleton rows={6} columns={5} />}
        >
            <Head title="Data Dosen" />
            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={
                            lockedScope?.department_name
                                ? `Prodi ${lockedScope.department_name}`
                                : 'Civitas Akademik'
                        }
                        title="Manajemen Data Dosen"
                        description="Kelola akun dosen pengampu mata kuliah dan jadwal perkuliahan."
                    />

                    <DataTableToolbar
                        search={tableFilters.search || ''}
                        searchPlaceholder="Cari nama, email, NIDN, atau jabatan..."
                        onSearchChange={(val) => updateFilter('search', val)}
                        perPage={tableFilters.per_page || '15'}
                        onPerPageChange={(val) => updateFilter('per_page', val)}
                        hasActiveFilters={hasActiveFilters}
                        onReset={resetFilters}
                        filters={
                            !lockedScope &&
                            departments.length > 0 && (
                                <Select
                                    value={tableFilters.department_id || 'all'}
                                    onValueChange={(val) =>
                                        updateFilter('department_id', val === 'all' ? '' : val)
                                    }
                                >
                                    <SelectTrigger className="h-9 w-[200px] bg-white text-xs">
                                        <SelectValue placeholder="Semua Program Studi" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Program Studi</SelectItem>
                                        {departments.map((d) => (
                                            <SelectItem key={d.id} value={String(d.id)}>
                                                {d.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )
                        }
                        actions={
                            <Button
                                asChild
                                className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                            >
                                <Link href={route(`${routePrefix}.teachers.create`)}>
                                    <Plus className="h-4 w-4" /> Tambah Dosen
                                </Link>
                            </Button>
                        }
                    />

                    <DataTable
                        columns={columns}
                        paginator={teachers}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada data dosen"
                        emptyDescription="Tambahkan akun dosen agar dapat ditugaskan pada mata kuliah dan jadwal kuliah."
                    />
                </div>
            </div>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Data Dosen?"
                description={`Dosen "${deleteTarget?.user?.name}" (${deleteTarget?.teacher_number}) akan dihapus dari sistem.`}
                confirmLabel="Ya, Hapus"
                variant="destructive"
                processing={deleting}
                onConfirm={handleConfirmDelete}
            />
        </AuthenticatedLayout>
    );
}
