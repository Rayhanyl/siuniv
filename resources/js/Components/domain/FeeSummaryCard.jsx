import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import { formatRupiah } from '@/lib/formatters';
import { Download, Receipt } from 'lucide-react';

export default function FeeSummaryCard({ fee, routePrefix = 'student' }) {
    const totalAmount = Number(fee.total_amount || 0);
    const paidAmount = Number(fee.paid_amount || 0);
    const remainingAmount = Number(fee.remaining_amount || 0);
    const progressPercent =
        totalAmount > 0 ? Math.min(100, Math.round((paidAmount / totalAmount) * 100)) : 100;

    return (
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                        <Receipt className="h-5 w-5" />
                    </div>
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-navy-900">
                                {fee.fee_code}
                            </span>
                            <StatusBadge status={fee.status} />
                        </div>
                        <h3 className="mt-1 font-display text-lg font-extrabold text-navy-950">
                            {fee.student?.user?.name || 'Mahasiswa'}
                        </h3>
                        <p className="text-xs text-slate-500">
                            NIM {fee.student?.student_number || '-'} •{' '}
                            {fee.student?.department?.name || '-'} • Semester {fee.semester}
                            {fee.fee_group ? ` • Gol. ${fee.fee_group.group}` : ''}
                        </p>
                    </div>
                </div>

                <Button asChild variant="outline" size="sm" className="gap-1.5">
                    <a
                        href={route(`${routePrefix}.fees.receipt`, fee.id)}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <Download className="h-4 w-4" /> Unduh Kwitansi PDF
                    </a>
                </Button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                    <p className="text-xs font-semibold text-slate-500">Total Tagihan UKT</p>
                    <p className="mt-1 font-display text-xl font-extrabold text-navy-950">
                        {formatRupiah(totalAmount)}
                    </p>
                </div>

                <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
                    <p className="text-xs font-semibold text-emerald-700">Sudah Dibayar</p>
                    <p className="mt-1 font-display text-xl font-extrabold text-emerald-800">
                        {formatRupiah(paidAmount)}
                    </p>
                </div>

                <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-4">
                    <p className="text-xs font-semibold text-amber-800">Sisa Tagihan</p>
                    <p className="mt-1 font-display text-xl font-extrabold text-amber-900">
                        {formatRupiah(remainingAmount)}
                    </p>
                </div>
            </div>

            <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-600">Progres Pelunasan</span>
                    <span className="font-bold text-navy-900">{progressPercent}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                        className="h-full rounded-full bg-navy-900 transition-all"
                        style={{ width: `${progressPercent}%` }}
                    />
                </div>
            </div>
        </div>
    );
}
