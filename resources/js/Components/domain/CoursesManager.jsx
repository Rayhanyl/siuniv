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
import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function CoursesManager({
    routePrefix = 'admin',
    lockedScope = null,
    courses,
    filters = {},
    departments = [],
}) {
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: `${routePrefix}.courses.index`,
            initialFilters: filters,
        });

    const hasActiveFilters = Boolean(
        tableFilters.search || tableFilters.department_id || tableFilters.semester,
    );

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        router.delete(route(`${routePrefix}.courses.destroy`, deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const columns = [
        {
            key: 'code',
            sortKey: 'code',
            sortable: true,
            label: 'Kode',
            render: (row) => (
                <span className="rounded-md bg-navy-900 px-2.5 py-1 text-xs font-bold text-gold-300">
                    {row.code}
                </span>
            ),
        },
        {
            key: 'name',
            sortKey: 'name',
            sortable: true,
            label: 'Mata Kuliah',
            render: (row) => (
                <div>
                    <p className="font-bold text-navy-950">{row.name}</p>
                    <p className="text-xs text-slate-500">
                        {row.department?.name || '-'}
                        {row.teacher?.user?.name ? ` • Koord: ${row.teacher.user.name}` : ''}
                    </p>
                </div>
            ),
        },
        {
            key: 'credit',
            sortKey: 'credit',
            sortable: true,
            label: 'SKS',
            render: (row) => <span className="font-semibold text-navy-900">{row.credit} SKS</span>,
        },
        {
            key: 'semester',
            sortKey: 'semester',
            sortable: true,
            label: 'Semester',
            render: (row) => <span className="text-xs text-slate-600">Smst {row.semester}</span>,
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
                            href={route(`${routePrefix}.courses.edit`, row.id)}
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
            header={<h2 className="text-lg font-bold text-navy-950">Mata Kuliah</h2>}
            skeleton={<TableSkeleton rows={6} columns={5} />}
        >
            <Head title="Mata Kuliah" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={lockedScope ? `Prodi ${lockedScope.department_name}` : 'Master Akademik'}
                        title="Kurikulum & Mata Kuliah"
                        description="Kelola daftar mata kuliah, bobot SKS, semester rekomendasi, dan koordinator."
                        actions={
                            <Button asChild className="gap-2">
                                <Link href={route(`${routePrefix}.courses.create`)}>
                                    <Plus className="h-4 w-4" />
                                    <span>Tambah Mata Kuliah</span>
                                </Link>
                            </Button>
                        }
                    />

                    <DataTableToolbar
                        search={tableFilters.search}
                        searchPlaceholder="Cari kode atau nama mata kuliah..."
                        onSearchChange={(val) => updateFilter('search', val)}
                        perPage={tableFilters.per_page}
                        onPerPageChange={(val) => updateFilter('per_page', val)}
                        hasActiveFilters={hasActiveFilters}
                        onReset={resetFilters}
                        filters={
                            <>
                                {!lockedScope && departments.length > 0 && (
                                    <Select
                                        value={tableFilters.department_id || 'all'}
                                        onValueChange={(val) => updateFilter('department_id', val)}
                                    >
                                        <SelectTrigger className="h-10 w-44 bg-white text-xs font-medium">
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
                                )}

                                <Select
                                    value={tableFilters.semester || 'all'}
                                    onValueChange={(val) => updateFilter('semester', val)}
                                >
                                    <SelectTrigger className="h-10 w-36 bg-white text-xs font-medium">
                                        <SelectValue placeholder="Semua Semester" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Semester</SelectItem>
                                        {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                                            <SelectItem key={s} value={String(s)}>
                                                Semester {s}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </>
                        }
                    />

                    <DataTable
                        columns={columns}
                        paginator={courses}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada mata kuliah"
                    />
                </div>
            </div>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Mata Kuliah?"
                description={`Mata kuliah "${deleteTarget?.code ?? ''} — ${deleteTarget?.name ?? ''}" akan dihapus jika belum digunakan pada jadwal atau riwayat nilai.`}
                confirmLabel="Ya, Hapus"
                processing={deleting}
                onConfirm={handleConfirmDelete}
            />
        </AuthenticatedLayout>
    );
}
