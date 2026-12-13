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
import { formatDateID } from '@/lib/formatters';
import { Head, Link } from '@inertiajs/react';
import { Eye } from 'lucide-react';

export default function StudyPlansManager({
    routePrefix = 'admin',
    lockedScope = null,
    studyPlans,
    filters = {},
    departments = [],
    academicYears = [],
    statusOptions = [],
}) {
    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: `${routePrefix}.study-plans.index`,
            initialFilters: filters,
        });

    const hasActiveFilters = Boolean(
        tableFilters.search ||
            tableFilters.department_id ||
            tableFilters.academic_year_id ||
            tableFilters.status,
    );

    const columns = [
        {
            key: 'student',
            label: 'Mahasiswa',
            render: (row) => (
                <div>
                    <p className="font-bold text-navy-950">
                        {row.student?.user?.name || '-'}
                    </p>
                    <p className="text-xs text-slate-500">
                        NIM {row.student?.student_number || '-'} •{' '}
                        {row.student?.department?.name || '-'}
                    </p>
                </div>
            ),
        },
        {
            key: 'semester',
            sortKey: 'semester',
            sortable: true,
            label: 'Periode & Semester',
            render: (row) => (
                <div>
                    <p className="text-xs font-semibold text-navy-900">
                        Semester {row.semester}
                    </p>
                    <p className="text-[11px] text-slate-500">
                        {row.academic_year?.name || '-'} ({row.academic_year?.semester || '-'})
                    </p>
                </div>
            ),
        },
        {
            key: 'credits',
            label: 'Beban SKS',
            render: (row) => {
                const schedules = row.schedules || [];
                const totalCredits = schedules.reduce(
                    (sum, s) => sum + Number(s.course?.credit || 0),
                    0,
                );
                return (
                    <span className="text-xs font-bold text-navy-900">
                        {schedules.length} MK • {totalCredits} SKS
                    </span>
                );
            },
        },
        {
            key: 'status',
            sortKey: 'status',
            sortable: true,
            label: 'Status',
            render: (row) => (
                <div className="flex flex-col items-start gap-1">
                    <StatusBadge status={row.status} />
                    {row.reviewer?.name && (
                        <span className="text-[11px] text-slate-500">
                            Oleh: {row.reviewer.name}
                        </span>
                    )}
                </div>
            ),
        },
        {
            key: 'created_at',
            sortKey: 'created_at',
            sortable: true,
            label: 'Diajukan',
            render: (row) => (
                <span className="text-xs text-slate-600">
                    {formatDateID(row.created_at)}
                </span>
            ),
        },
        {
            key: 'actions',
            label: 'Aksi',
            headerClassName: 'text-right',
            cellClassName: 'text-right',
            render: (row) => (
                <Button asChild size="sm" variant="outline" className="h-8 gap-1 text-xs">
                    <Link href={route(`${routePrefix}.study-plans.show`, row.id)}>
                        <Eye className="h-3.5 w-3.5" /> Review
                    </Link>
                </Button>
            ),
        },
    ];

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-lg font-bold text-navy-950">
                    {lockedScope ? 'Persetujuan KRS' : 'Monitoring KRS'}
                </h2>
            }
            skeleton={<TableSkeleton rows={6} columns={6} />}
        >
            <Head title={lockedScope ? 'Persetujuan KRS' : 'Monitoring KRS'} />
            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={
                            lockedScope?.department_name
                                ? `Prodi ${lockedScope.department_name}`
                                : 'Kartu Rencana Studi'
                        }
                        title={
                            lockedScope
                                ? 'Persetujuan KRS Program Studi'
                                : 'Monitoring & Review KRS Mahasiswa'
                        }
                        description="Tinjau mata kuliah pilihan mahasiswa, verifikasi ketersediaan kuota kelas, dan setujui atau tolak KRS."
                    />

                    <DataTableToolbar
                        search={tableFilters.search || ''}
                        searchPlaceholder="Cari nama atau NIM mahasiswa..."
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
                            </div>
                        }
                    />

                    <DataTable
                        columns={columns}
                        paginator={studyPlans}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada pengajuan KRS"
                        emptyDescription="Daftar pengajuan KRS mahasiswa akan tampil setelah mahasiswa mengirimkan rencana studinya."
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
