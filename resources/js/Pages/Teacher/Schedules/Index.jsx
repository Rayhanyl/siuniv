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
import { formatTime } from '@/lib/formatters';
import { Head, Link } from '@inertiajs/react';
import { Users } from 'lucide-react';

export default function Index({
    schedules,
    filters = {},
    academicYears = [],
    dayOptions = [],
}) {
    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: 'teacher.schedules.index',
            initialFilters: filters,
        });

    const hasActiveFilters = Boolean(
        tableFilters.search || tableFilters.academic_year_id || tableFilters.day_of_week,
    );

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
            key: 'classroom',
            label: 'Kelas & Tahun Akademik',
            render: (row) => (
                <div>
                    <p className="text-xs font-semibold text-navy-900">
                        Kelas {row.classroom?.name || '-'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                        {row.academic_year?.name || '-'} ({row.academic_year?.semester || '-'})
                    </p>
                </div>
            ),
        },
        {
            key: 'time',
            sortKey: 'start_time',
            sortable: true,
            label: 'Jadwal & Ruangan',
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
            key: 'participants',
            label: 'Peserta KRS',
            render: (row) => (
                <span className="text-xs font-semibold text-navy-900">
                    {row.approved_participants_count ?? 0} / {row.quota}
                </span>
            ),
        },
        {
            key: 'actions',
            label: 'Aksi',
            headerClassName: 'text-right',
            cellClassName: 'text-right',
            render: (row) => (
                <Button asChild size="sm" variant="outline" className="h-8 gap-1.5 text-xs">
                    <Link href={route('teacher.schedules.show', row.id)}>
                        <Users className="h-3.5 w-3.5" /> Peserta
                    </Link>
                </Button>
            ),
        },
    ];

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Jadwal Mengajar</h2>}
            skeleton={<TableSkeleton rows={6} columns={5} />}
        >
            <Head title="Jadwal Mengajar" />
            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Portal Dosen"
                        title="Jadwal Mengajar Anda"
                        description="Daftar kelas dan mata kuliah yang Anda ampu beserta jumlah mahasiswa peserta KRS."
                    />

                    <DataTableToolbar
                        search={tableFilters.search || ''}
                        searchPlaceholder="Cari mata kuliah, kelas, atau ruang..."
                        onSearchChange={(val) => updateFilter('search', val)}
                        perPage={tableFilters.per_page || '15'}
                        onPerPageChange={(val) => updateFilter('per_page', val)}
                        hasActiveFilters={hasActiveFilters}
                        onReset={resetFilters}
                        filters={
                            <div className="flex flex-wrap gap-2">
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
                    />

                    <DataTable
                        columns={columns}
                        paginator={schedules}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada jadwal mengajar"
                        emptyDescription="Anda belum ditugaskan pada jadwal perkuliahan untuk filter ini."
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
