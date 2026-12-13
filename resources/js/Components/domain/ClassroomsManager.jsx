import ClassroomModalForm from '@/Components/domain/forms/ClassroomModalForm';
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
import { Head, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function ClassroomsManager({
    routePrefix = 'admin',
    lockedScope = null,
    classrooms,
    filters = {},
    faculties = [],
    departments = [],
    academicYears = [],
}) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: `${routePrefix}.classrooms.index`,
            initialFilters: filters,
        });

    const hasActiveFilters = Boolean(
        tableFilters.search || tableFilters.department_id || tableFilters.academic_year_id,
    );

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        router.delete(route(`${routePrefix}.classrooms.destroy`, deleteTarget.id), {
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
            label: 'Nama Kelas',
            render: (row) => (
                <div>
                    <p className="font-bold text-navy-950">{row.name}</p>
                    <p className="text-xs text-slate-500">
                        {row.department?.name || '-'} &bull; {row.faculty?.code || '-'}
                    </p>
                </div>
            ),
        },
        {
            key: 'academic_year',
            label: 'Tahun Akademik',
            render: (row) => (
                <span className="text-xs font-semibold text-navy-900">
                    {row.academic_year
                        ? `${row.academic_year.name} (${row.academic_year.semester})`
                        : '-'}
                </span>
            ),
        },
        {
            key: 'counts',
            label: 'Mahasiswa & Jadwal',
            render: (row) => (
                <span className="text-xs text-slate-600">
                    {formatNumberID(row.students_count)} Mhs &bull;{' '}
                    {formatNumberID(row.schedules_count)} Jadwal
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
                        aria-label={`Edit ${row.name}`}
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
            header={<h2 className="text-lg font-bold text-navy-950">Manajemen Kelas</h2>}
            skeleton={<TableSkeleton rows={5} columns={4} />}
        >
            <Head title="Manajemen Kelas" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={lockedScope ? `Prodi ${lockedScope.department_name}` : 'Master Akademik'}
                        title="Daftar Kelas Perkuliahan"
                        description="Kelola rombongan kelas mahasiswa per program studi dan tahun akademik."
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
                                <span>Tambah Kelas</span>
                            </Button>
                        }
                    />

                    <DataTableToolbar
                        search={tableFilters.search}
                        searchPlaceholder="Cari nama kelas..."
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
                                    value={tableFilters.academic_year_id || 'all'}
                                    onValueChange={(val) => updateFilter('academic_year_id', val)}
                                >
                                    <SelectTrigger className="h-10 w-48 bg-white text-xs font-medium">
                                        <SelectValue placeholder="Semua Tahun Akademik" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Tahun Akademik</SelectItem>
                                        {academicYears.map((ay) => (
                                            <SelectItem key={ay.id} value={String(ay.id)}>
                                                {ay.name} ({ay.semester})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </>
                        }
                    />

                    <DataTable
                        columns={columns}
                        paginator={classrooms}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada kelas"
                    />
                </div>
            </div>

            <ClassroomModalForm
                open={modalOpen}
                onOpenChange={setModalOpen}
                routePrefix={routePrefix}
                lockedScope={lockedScope}
                classroom={editingItem}
                faculties={faculties}
                departments={departments}
                academicYears={academicYears}
            />

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Kelas?"
                description={`Kelas "${deleteTarget?.name ?? ''}" akan dihapus jika tidak memiliki mahasiswa atau jadwal kuliah terkait.`}
                confirmLabel="Ya, Hapus"
                processing={deleting}
                onConfirm={handleConfirmDelete}
            />
        </AuthenticatedLayout>
    );
}
