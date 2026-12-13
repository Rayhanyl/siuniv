import { Skeleton } from '@/Components/ui/skeleton';
import { formatNumberID, formatRupiah } from '@/lib/formatters';
import { CreditCard, FileCheck2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

export default function AdminChartsSection({ kpis, charts }) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const feeData = charts?.fee_distribution ?? [];
    const studyPlanData = charts?.study_plan_distribution ?? [];

    const totalFeeInvoices = feeData.reduce((acc, item) => acc + Number(item.count || 0), 0);
    const totalStudyPlans = studyPlanData.reduce((acc, item) => acc + Number(item.count || 0), 0);

    return (
        <section className="grid gap-6 lg:grid-cols-12">
            {/* Grafik Distribusi Pembayaran UKT */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm lg:col-span-6">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-700">
                            <CreditCard className="h-3.5 w-3.5" />
                            Keuangan Semester Aktif
                        </span>
                        <h3 className="mt-1 font-display text-lg font-bold text-navy-950">
                            Distribusi Status Pembayaran UKT
                        </h3>
                    </div>
                    <span className="rounded-xl bg-navy-50 px-3 py-1 text-xs font-bold text-navy-900">
                        {kpis?.ukt_collection_rate ?? 0}% Tertagih
                    </span>
                </div>

                {/* Progress Bar Realisasi UKT */}
                <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-600">
                            Terkumpul: <strong className="text-navy-950">{formatRupiah(kpis?.ukt_collected)}</strong>
                        </span>
                        <span className="text-slate-500">
                            Target: {formatRupiah(kpis?.ukt_billed)}
                        </span>
                    </div>
                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-navy-800 to-gold-500 transition-all"
                            style={{ width: `${Math.min(100, Number(kpis?.ukt_collection_rate || 0))}%` }}
                        />
                    </div>
                </div>

                <div className="mt-5 grid items-center gap-4 sm:grid-cols-12">
                    <div className="h-52 sm:col-span-6">
                        {!mounted ? (
                            <Skeleton className="h-full w-full rounded-2xl" />
                        ) : totalFeeInvoices > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={feeData}
                                        dataKey="count"
                                        nameKey="name"
                                        innerRadius={48}
                                        outerRadius={78}
                                        paddingAngle={3}
                                    >
                                        {feeData.map((entry) => (
                                            <Cell key={entry.name} fill={entry.fill} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        formatter={(value) => [`${formatNumberID(value)} Tagihan`, 'Jumlah']}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center">
                                <p className="text-xs font-bold text-navy-950">
                                    Belum Ada Tagihan UKT
                                </p>
                                <p className="mt-1 text-[11px] text-slate-500">
                                    Grafik akan terisi otomatis saat tagihan UKT semester aktif diterbitkan.
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="space-y-2.5 sm:col-span-6">
                        {feeData.map((item) => (
                            <div
                                key={item.name}
                                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5"
                            >
                                <div className="flex items-center gap-2.5">
                                    <span
                                        className="h-3 w-3 shrink-0 rounded-full"
                                        style={{ backgroundColor: item.fill }}
                                    />
                                    <div>
                                        <p className="text-xs font-bold text-navy-950">{item.name}</p>
                                        <p className="text-[11px] text-slate-500">
                                            {formatRupiah(item.paid)}
                                        </p>
                                    </div>
                                </div>
                                <span className="text-xs font-extrabold text-navy-900">
                                    {formatNumberID(item.count)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Grafik Distribusi Status KRS */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm lg:col-span-6">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-700">
                            <FileCheck2 className="h-3.5 w-3.5" />
                            Validasi Akademik
                        </span>
                        <h3 className="mt-1 font-display text-lg font-bold text-navy-950">
                            Distribusi Status Pengajuan KRS
                        </h3>
                    </div>
                    <span className="rounded-xl bg-navy-50 px-3 py-1 text-xs font-bold text-navy-900">
                        {formatNumberID(totalStudyPlans)} Pengajuan
                    </span>
                </div>

                <div className="mt-5 h-56">
                    {!mounted ? (
                        <Skeleton className="h-full w-full rounded-2xl" />
                    ) : totalStudyPlans > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={studyPlanData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                <XAxis
                                    dataKey="label"
                                    tick={{ fontSize: 12, fill: '#334155' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    allowDecimals={false}
                                    tick={{ fontSize: 11, fill: '#64748b' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip
                                    formatter={(value) => [`${formatNumberID(value)} Mahasiswa`, 'Jumlah KRS']}
                                />
                                <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={56}>
                                    {studyPlanData.map((entry) => (
                                        <Cell key={entry.status} fill={entry.fill} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center">
                            <p className="text-xs font-bold text-navy-950">
                                Belum Ada Pengajuan KRS Semester Ini
                            </p>
                            <p className="mt-1 max-w-xs text-[11px] text-slate-500">
                                Data distribusi KRS Disetujui, Menunggu, dan Ditolak akan muncul setelah mahasiswa mengajukan KRS.
                            </p>
                        </div>
                    )}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4">
                    {studyPlanData.map((item) => (
                        <div
                            key={item.status}
                            className="rounded-xl border border-slate-100 bg-slate-50/60 p-3 text-center"
                        >
                            <p className="text-[11px] font-semibold text-slate-500">
                                {item.label}
                            </p>
                            <p className="mt-1 font-display text-lg font-extrabold text-navy-950">
                                {formatNumberID(item.count)}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
