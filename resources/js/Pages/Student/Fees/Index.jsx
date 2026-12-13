import DataTable from '@/Components/shared/DataTable';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import { useTableFilters } from '@/hooks/useTableFilters';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatRupiah } from '@/lib/formatters';
import { Head, Link } from '@inertiajs/react';
import { CreditCard } from 'lucide-react';

export default function Index({ fees, filters = {} }) {
    const { filters: tableFilters, toggleSort } = useTableFilters({
        routeName: 'student.fees.index',
        initialFilters: filters,
    });

    const columns = [
        {
            key: 'fee_code',
            sortKey: 'fee_code',
            sortable: true,
            label: 'Tagihan UKT',
            render: (row) => (
                <div>
                    <span className="font-mono text-xs font-bold text-navy-900">
                        {row.fee_code}
                    </span>
                    <p className="mt-0.5 text-xs text-slate-500">
                        TA {row.academic_year?.name || '-'} ({row.academic_year?.semester || '-'}) • Semester {row.semester}
                    </p>
                </div>
            ),
        },
        {
            key: 'total_amount',
            sortKey: 'total_amount',
            sortable: true,
            label: 'Total Tagihan',
            render: (row) => (
                <span className="font-bold text-navy-950">
                    {formatRupiah(row.total_amount)}
                </span>
            ),
        },
        {
            key: 'paid_amount',
            sortKey: 'paid_amount',
            sortable: true,
            label: 'Terbayar / Sisa',
            render: (row) => (
                <div>
                    <p className="text-xs font-semibold text-emerald-700">
                        Lunas: {formatRupiah(row.paid_amount)}
                    </p>
                    <p className="text-[11px] text-amber-800">
                        Sisa: {formatRupiah(row.remaining_amount)}
                    </p>
                </div>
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
            key: 'actions',
            label: 'Aksi',
            headerClassName: 'text-right',
            cellClassName: 'text-right',
            render: (row) => (
                <Button asChild size="sm" className="h-8 gap-1.5 bg-navy-900 text-xs text-white hover:bg-navy-800">
                    <Link href={route('student.fees.show', row.id)}>
                        <CreditCard className="h-3.5 w-3.5" />
                        {Number(row.remaining_amount) > 0 ? 'Bayar / Detail' : 'Detail & Kwitansi'}
                    </Link>
                </Button>
            ),
        },
    ];

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Tagihan & Cicilan UKT</h2>}
            skeleton={<TableSkeleton rows={5} columns={5} />}
        >
            <Head title="Tagihan & Cicilan UKT" />
            <div className="py-6">
                <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Portal Mahasiswa"
                        title="Tagihan UKT Anda"
                        description="Pantau tagihan UKT per semester, lakukan pembayaran lunas/cicilan, atau unduh kwitansi PDF."
                    />

                    <DataTable
                        columns={columns}
                        paginator={fees}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Belum ada tagihan UKT"
                        emptyDescription="Tagihan UKT akan tampil setelah diterbitkan oleh bagian keuangan atau operator prodi."
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
