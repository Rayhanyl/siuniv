import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import DataTable from '@/Components/shared/DataTable';
import DataTableToolbar from '@/Components/shared/DataTableToolbar';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { useTableFilters } from '@/hooks/useTableFilters';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatTime } from '@/lib/formatters';
import { Head, Link, router } from '@inertiajs/react';
import { Download, Pencil, Plus, Trash2, Unlock } from 'lucide-react';
import { useState } from 'react';

export default function SchedulesManager({
    routePrefix = 'admin',
    lockedScope = null,
    schedules,
    filters = {},
    departments = [],
    academicYears = [],
    dayOptions = [],
}) {
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [unlockTarget, setUnlockTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [unlocking, setUnlocking] = useState(false);

    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: `${routePrefix}.schedules.index`,
            initialFilters: filters,
        });

    const hasActiveFilters = Boolean(
        tableFilters.search ||
            tableFilters.department_id ||
            tableFilters.academic_year_id ||
            tableFilters.day_of_week,
    );

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }
        setDeleting(true);
        router.delete(route(`${routePrefix}.schedules.destroy`, deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const handleConfirmUnlock = () => {
        if (!unlockTarget) {
            return;
        }
        setUnlocking(true);
        router.patch(
            route(`${routePrefix}.grades.unlock`, unlockTarget.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setUnlocking(false);
                    setUnlockTarget(null);
                },
            },
        );
    };

    const columns = [
        {
            key: 'course',
            label: 'Mata Kuliah',
            render: (row) => (
                <div>
                    <div className="flex items-center gap-2">
                        <span className="rounded bg-navy-900 px-2 py-0.5 text-[11px] font-bold text-gold-300">
                            {row.course?.code || '-'}
                        </span>
                        <span className="font-bold text-navy-950">
                            {row.course?.name || '-'}
                        </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                        {row.department?.name || '-'} • {row.course?.credit ?? 0} SKS
                    </p>
                </div>
            ),
        },
        {
            key: 'teacher',
            label: 'Dosen & Kelas',
            render: (row) => (
                <div>
                    <p className="text-xs font-semibold text-navy-900">
                        {row.teacher?.user?.name || '-'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                        Kelas {row.classroom?.name || '-'} • TA {row.academic_year?.name || '-'}{' '}
                        ({row.academic_year?.semester || '-'})
                    </p>
                </div>
            ),
        },
        {
            key: 'day_of_week',
            sortKey: 'start_time',
            sortable: true,
            label: 'Waktu & Ruangan',
            render: (row) => (
                <div>
                    <p className="text-xs font-bold text-navy-900">
                        {row.day_of_week}, {formatTime(row.start_time)}–{formatTime(row.end_time)}
                    </p>
                    <span className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {row.room || '-'}
                    </span>
                </div>
            ),
        },
        {
            key: 'quota',
            sortKey: 'quota',
            sortable: true,
            label: 'Kuota KRS',
            render: (row) => (
                <div className="flex flex-col items-start gap-1">
                    <span className="text-xs font-semibold text-navy-900">
                        {row.approved_participants_count ?? 0} / {row.quota}
                    </span>
                    {Number(row.locked_grades_count || 0) > 0 && (
                        <StatusBadge status="Approve" label="Nilai Terkunci" />
                    )}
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
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button size="sm" variant="outline" className="h-8 gap-1 text-xs">
                                <Download className="h-3.5 w-3.5" /> Rekap
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel className="text-xs">Rekap Presensi</DropdownMenuLabel>
                            <DropdownMenuItem asChild>
                                <a
                                    href={route(`${routePrefix}.schedules.recap-attendance`, {
                                        schedule: row.id,
                                        format: 'pdf',
                                    })}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Presensi (PDF)
                                </a>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <a
                                    href={route(`${routePrefix}.schedules.recap-attendance`, {
                                        schedule: row.id,
                                        format: 'xlsx',
                                    })}
                                >
                                    Presensi (Excel .xlsx)
                                </a>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel className="text-xs">Rekap Nilai Akhir</DropdownMenuLabel>
                            <DropdownMenuItem asChild>
                                <a
                                    href={route(`${routePrefix}.schedules.recap-grades`, {
                                        schedule: row.id,
                                        format: 'pdf',
                                    })}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Nilai (PDF)
                                </a>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <a
                                    href={route(`${routePrefix}.schedules.recap-grades`, {
                                        schedule: row.id,
                                        format: 'xlsx',
                                    })}
                                >
                                    Nilai (Excel .xlsx)
                                </a>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {Number(row.locked_grades_count || 0) > 0 && (
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-8 gap-1 border-amber-300 bg-amber-50 text-xs text-amber-800 hover:bg-amber-100"
                            onClick={() => setUnlockTarget(row)}
                        >
                            <Unlock className="h-3.5 w-3.5" /> Buka Kunci
                        </Button>
                    )}

                    <Button asChild size="sm" variant="outline" className="h-8 gap-1 text-xs">
                        <Link href={route(`${routePrefix}.schedules.edit`, row.id)}>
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
            header={<h2 className="text-lg font-bold text-navy-950">Jadwal Kuliah</h2>}
            skeleton={<TableSkeleton rows={6} columns={5} />}
        >
            <Head title="Jadwal Kuliah" />
            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={
                            lockedScope?.department_name
                                ? `Prodi ${lockedScope.department_name}`
                                : 'Penjadwalan Kuliah'
                        }
                        title="Manajemen Jadwal Kuliah"
                        description="Kelola jadwal kelas dengan validasi otomatis bentrok kelas, dosen, dan ruangan."
                    />

                    <DataTableToolbar
                        search={tableFilters.search || ''}
                        searchPlaceholder="Cari mata kuliah, kode, kelas, dosen, ruang..."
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
                                        <SelectTrigger className="h-9 w-[170px] bg-white text-xs">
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
                                    onValueChange={(val) =>
                                        updateFilter(
                                            'academic_year_id',
                                            val === 'all' ? '' : val,
                                        )
                                    }
                                >
                                    <SelectTrigger className="h-9 w-[180px] bg-white text-xs">
                                        <SelectValue placeholder="Semua Tahun Akademik" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Tahun Akademik</SelectItem>
                                        {academicYears.map((y) => (
                                            <SelectItem key={y.id} value={String(y.id)}>
                                                {y.name} ({y.semester})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={tableFilters.day_of_week || 'all'}
                                    onValueChange={(val) =>
                                        updateFilter('day_of_week', val === 'all' ? '' : val)
                                    }
                                >
                                    <SelectTrigger className="h-9 w-[130px] bg-white text-xs">
                                        <SelectValue placeholder="Semua Hari" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Hari</SelectItem>
                                        {dayOptions.map((d) => (
                                            <SelectItem key={d.value} value={d.value}>
                                                {d.label}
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
                                <Link href={route(`${routePrefix}.schedules.create`)}>
                                    <Plus className="h-4 w-4" /> Tambah Jadwal
                                </Link>
                            </Button>
                        }
                    />

                    <DataTable
                        columns={columns}
                        paginator={schedules}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada jadwal kuliah"
                        emptyDescription="Tambahkan jadwal perkuliahan untuk tahun akademik aktif."
                    />
                </div>
            </div>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Jadwal Kuliah?"
                description={`Jadwal "${deleteTarget?.course?.name}" (${deleteTarget?.day_of_week}) akan dihapus dari daftar perkuliahan.`}
                confirmLabel="Ya, Hapus"
                variant="destructive"
                processing={deleting}
                onConfirm={handleConfirmDelete}
            />

            <ConfirmDialog
                open={Boolean(unlockTarget)}
                onOpenChange={(open) => !open && setUnlockTarget(null)}
                title="Buka Kunci Nilai Kelas?"
                description={`Finalisasi nilai pada kelas "${unlockTarget?.course?.name}" (${unlockTarget?.classroom?.name}) akan dibuka kembali agar dosen dapat memperbarui nilai.`}
                confirmLabel="Ya, Buka Kunci"
                processing={unlocking}
                onConfirm={handleConfirmUnlock}
            />
        </AuthenticatedLayout>
    );
}
