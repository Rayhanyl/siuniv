import PromoteStudentModal from '@/Components/domain/forms/PromoteStudentModal';
import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import DataTable from '@/Components/shared/DataTable';
import DataTableToolbar from '@/Components/shared/DataTableToolbar';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { useTableFilters } from '@/hooks/useTableFilters';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatRupiah, getInitials, storageUrl } from '@/lib/formatters';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowUpCircle, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function StudentsManager({
    routePrefix = 'admin',
    lockedScope = null,
    students,
    filters = {},
    departments = [],
    classrooms = [],
    statusOptions = [],
}) {
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [promoteOpen, setPromoteOpen] = useState(false);

    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: `${routePrefix}.students.index`,
            initialFilters: filters,
        });

    const hasActiveFilters = Boolean(
        tableFilters.search ||
            tableFilters.department_id ||
            tableFilters.status ||
            tableFilters.batch,
    );

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }
        setDeleting(true);
        router.delete(route(`${routePrefix}.students.destroy`, deleteTarget.id), {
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
            label: 'Mahasiswa',
            render: (row) => (
                <div className="flex items-center gap-3">
                    {row.user?.avatar ? (
                        <img
                            src={storageUrl(row.user.avatar)}
                            alt={row.user?.name || 'Mahasiswa'}
                            className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
                        />
                    ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-gold-300">
                            {getInitials(row.user?.name || 'MH')}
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
            key: 'student_number',
            sortKey: 'student_number',
            sortable: true,
            label: 'NIM & Angkatan',
            render: (row) => (
                <div>
                    <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-navy-900">
                        {row.student_number}
                    </span>
                    <p className="mt-1 text-[11px] text-slate-500">
                        Angkatan {row.batch}
                    </p>
                </div>
            ),
        },
        {
            key: 'academic',
            label: 'Prodi & Kelas',
            render: (row) => (
                <div>
                    <p className="text-xs font-semibold text-navy-900">
                        {row.department?.name || '-'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                        {row.classroom?.name ? `Kelas ${row.classroom.name}` : 'Belum ada kelas'}
                    </p>
                </div>
            ),
        },
        {
            key: 'fee',
            label: 'Golongan UKT',
            render: (row) => (
                <div>
                    <p className="text-xs font-semibold text-navy-900">
                        {row.fee_group ? `Gol. ${row.fee_group.group}` : '-'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                        {row.fee_group ? formatRupiah(row.fee_group.amount) : '-'}
                    </p>
                </div>
            ),
        },
        {
            key: 'semester',
            sortKey: 'semester',
            sortable: true,
            label: 'Semester & Status',
            render: (row) => (
                <div className="flex flex-col items-start gap-1">
                    <span className="text-xs font-semibold text-navy-900">
                        Semester {row.semester}
                    </span>
                    <StatusBadge status={row.status} />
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
                        <Link href={route(`${routePrefix}.students.edit`, row.id)}>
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
            header={<h2 className="text-lg font-bold text-navy-950">Data Mahasiswa</h2>}
            skeleton={<TableSkeleton rows={6} columns={6} />}
        >
            <Head title="Data Mahasiswa" />
            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={
                            lockedScope?.department_name
                                ? `Prodi ${lockedScope.department_name}`
                                : 'Civitas Akademik'
                        }
                        title="Manajemen Data Mahasiswa"
                        description="Kelola data mahasiswa, kelas, golongan UKT, status akademik, dan kenaikan semester massal."
                    />

                    <DataTableToolbar
                        search={tableFilters.search || ''}
                        searchPlaceholder="Cari nama, email, atau NIM..."
                        onSearchChange={(val) => updateFilter('search', val)}
                        perPage={tableFilters.per_page || '15'}
                        onPerPageChange={(val) => updateFilter('per_page', val)}
                        hasActiveFilters={hasActiveFilters}
                        onReset={resetFilters}
                        filters={
                            <div className="flex flex-wrap gap-2">
                                {!lockedScope && departments.length > 0 && (
                                    <Select
                                        value={tableFilters.department_id || 'all'}
                                        onValueChange={(val) =>
                                            updateFilter(
                                                'department_id',
                                                val === 'all' ? '' : val,
                                            )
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
                                )}

                                <Select
                                    value={tableFilters.status || 'all'}
                                    onValueChange={(val) =>
                                        updateFilter('status', val === 'all' ? '' : val)
                                    }
                                >
                                    <SelectTrigger className="h-9 w-[140px] bg-white text-xs">
                                        <SelectValue placeholder="Semua Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Status</SelectItem>
                                        {statusOptions.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Input
                                    type="number"
                                    min={2000}
                                    max={2100}
                                    value={tableFilters.batch || ''}
                                    onChange={(e) => updateFilter('batch', e.target.value)}
                                    placeholder="Angkatan..."
                                    className="h-9 w-[115px] bg-white text-xs"
                                />
                            </div>
                        }
                        actions={
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setPromoteOpen(true)}
                                    className="gap-1.5 border-gold-300 bg-gold-50 text-navy-950 hover:bg-gold-100"
                                >
                                    <ArrowUpCircle className="h-4 w-4 text-gold-600" />
                                    Naik Semester Massal
                                </Button>
                                <Button
                                    asChild
                                    className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                                >
                                    <Link href={route(`${routePrefix}.students.create`)}>
                                        <Plus className="h-4 w-4" /> Tambah Mahasiswa
                                    </Link>
                                </Button>
                            </div>
                        }
                    />

                    <DataTable
                        columns={columns}
                        paginator={students}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada data mahasiswa"
                        emptyDescription="Tambahkan mahasiswa baru untuk mulai mengelola KRS, presensi, UKT, dan KHS."
                    />
                </div>
            </div>

            <PromoteStudentModal
                open={promoteOpen}
                onOpenChange={setPromoteOpen}
                routePrefix={routePrefix}
                lockedScope={lockedScope}
                departments={departments}
                classrooms={classrooms}
            />

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Data Mahasiswa?"
                description={`Mahasiswa "${deleteTarget?.user?.name}" (${deleteTarget?.student_number}) akan dihapus permanen dari sistem.`}
                confirmLabel="Ya, Hapus"
                variant="destructive"
                processing={deleting}
                onConfirm={handleConfirmDelete}
            />
        </AuthenticatedLayout>
    );
}
