import EmptyState from '@/Components/shared/EmptyState';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatGPA, formatRupiah } from '@/lib/formatters';
import { Head, Link } from '@inertiajs/react';
import { CreditCard, Download, Eye, Lock } from 'lucide-react';

export default function Index({
    department = null,
    results = [],
    cumulative = null,
}) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">KHS & Transkrip Nilai</h2>}
            skeleton={<TableSkeleton rows={5} columns={5} />}
        >
            <Head title="KHS & Transkrip Nilai" />
            <div className="py-6">
                <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={department ? `Prodi ${department.name}` : 'Portal Mahasiswa'}
                        title="Kartu Hasil Studi (KHS)"
                        description="Hasil studi per semester dapat dibuka dan dicetak apabila tagihan UKT semester terkait telah berstatus Lunas 100%."
                    />

                    {cumulative && (
                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-6 py-4">
                            <div>
                                <p className="text-xs font-semibold text-emerald-700">
                                    Indeks Prestasi Kumulatif (IPK)
                                </p>
                                <p className="font-display text-2xl font-extrabold text-emerald-900">
                                    {formatGPA(cumulative.ipk)}
                                </p>
                            </div>
                            <p className="text-xs font-semibold text-emerald-800">
                                Total {cumulative.total_credits} SKS Tempuh
                            </p>
                        </div>
                    )}

                    {results.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200/90 bg-white p-8 shadow-sm">
                            <EmptyState
                                title="Belum ada Kartu Hasil Studi"
                                description="KHS semester akan tersedia setelah dosen memfinalisasi nilai akhir perkuliahan Anda."
                            />
                        </div>
                    ) : (
                        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-100 text-sm">
                                    <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-5 py-3.5">Semester & Tahun</th>
                                            <th className="px-5 py-3.5">Jumlah MK</th>
                                            <th className="px-5 py-3.5">IPS</th>
                                            <th className="px-5 py-3.5">Syarat UKT</th>
                                            <th className="px-5 py-3.5 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {results.map((row) => (
                                            <tr key={row.id} className="hover:bg-slate-50/70">
                                                <td className="px-5 py-4">
                                                    <p className="font-bold text-navy-950">
                                                        Semester {row.semester}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {row.academic_year?.name || '-'} (
                                                        {row.academic_year?.semester || '-'})
                                                    </p>
                                                </td>
                                                <td className="px-5 py-4 text-xs font-semibold text-navy-900">
                                                    {row.grades_count} Mata Kuliah
                                                </td>
                                                <td className="px-5 py-4 font-display text-base font-extrabold text-navy-950">
                                                    {row.can_view_khs ? (
                                                        formatGPA(row.gpa)
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
                                                            <Lock className="h-3.5 w-3.5" /> Terkunci
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4">
                                                    {row.can_view_khs ? (
                                                        <StatusBadge status="Lunas" />
                                                    ) : (
                                                        <div>
                                                            <StatusBadge
                                                                status="Belum Bayar"
                                                                label="Belum Lunas"
                                                            />
                                                            {row.remaining_amount > 0 && (
                                                                <p className="mt-1 text-[11px] text-rose-700">
                                                                    Sisa: {formatRupiah(row.remaining_amount)}
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    {row.can_view_khs ? (
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                asChild
                                                                size="sm"
                                                                variant="outline"
                                                                className="h-8 gap-1 text-xs"
                                                            >
                                                                <a
                                                                    href={route(
                                                                        'student.study-results.pdf',
                                                                        row.id,
                                                                    )}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                >
                                                                    <Download className="h-3.5 w-3.5" />{' '}
                                                                    PDF
                                                                </a>
                                                            </Button>
                                                            <Button
                                                                asChild
                                                                size="sm"
                                                                className="h-8 gap-1 bg-navy-900 text-xs text-white hover:bg-navy-800"
                                                            >
                                                                <Link
                                                                    href={route(
                                                                        'student.study-results.show',
                                                                        row.id,
                                                                    )}
                                                                >
                                                                    <Eye className="h-3.5 w-3.5" />{' '}
                                                                    Detail KHS
                                                                </Link>
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <Button
                                                            asChild
                                                            size="sm"
                                                            variant="outline"
                                                            className="h-8 gap-1 text-xs"
                                                        >
                                                            <Link
                                                                href={
                                                                    row.fee_id
                                                                        ? route(
                                                                              'student.fees.show',
                                                                              row.fee_id,
                                                                          )
                                                                        : route('student.fees.index')
                                                                }
                                                            >
                                                                <CreditCard className="h-3.5 w-3.5" />{' '}
                                                                Lunasi UKT
                                                            </Link>
                                                        </Button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
