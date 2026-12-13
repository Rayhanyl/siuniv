import StatusBadge from '@/Components/shared/StatusBadge';
import { BRAND } from '@/lib/brand';
import { formatDateID } from '@/lib/formatters';
import { CalendarDays, ShieldCheck } from 'lucide-react';

export default function AdminWelcomeBanner({ user, universityProfile, academicYear }) {
    const universityName = universityProfile?.university_name || 'Universitas Nusantara Digital';

    return (
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 p-6 text-white shadow-xl sm:p-8">
            <div
                className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-gold-500/15 blur-3xl"
                aria-hidden="true"
            />
            <div
                className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-navy-400/15 blur-3xl"
                aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/35 bg-gold-500/15 px-3 py-1 text-xs font-bold text-gold-300">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span>{BRAND.name} &bull; Admin Universitas</span>
                        </span>
                        <span className="text-xs font-medium text-navy-200">
                            {universityName}
                        </span>
                    </div>

                    <h1 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                        Selamat datang, {user?.name}
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-navy-200">
                        Pantau seluruh indikator akademik, realisasi pembayaran UKT, status pengajuan KRS, serta publikasi portal kampus secara terpusat.
                    </p>
                </div>

                {/* Panel Status Tahun Akademik Aktif */}
                <div className="w-full shrink-0 rounded-2xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur-md lg:w-80">
                    <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-300">
                            <CalendarDays className="h-4 w-4" />
                            Tahun Akademik Aktif
                        </span>
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    </div>

                    {academicYear ? (
                        <div className="mt-3 space-y-3">
                            <div>
                                <p className="font-display text-lg font-bold text-white">
                                    {academicYear.name} &bull; {academicYear.semester}
                                </p>
                                <p className="mt-0.5 text-[11px] text-navy-200">
                                    {formatDateID(academicYear.start_date)} &ndash;{' '}
                                    {formatDateID(academicYear.end_date)}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-1">
                                <div className="rounded-xl border border-white/10 bg-navy-950/50 p-2.5">
                                    <p className="text-[10px] font-medium text-navy-200">
                                        Masa KRS
                                    </p>
                                    <div className="mt-1">
                                        <StatusBadge
                                            status={academicYear.is_krs_open ? 'Dibuka' : 'Ditutup'}
                                        />
                                    </div>
                                </div>
                                <div className="rounded-xl border border-white/10 bg-navy-950/50 p-2.5">
                                    <p className="text-[10px] font-medium text-navy-200">
                                        Input Nilai
                                    </p>
                                    <div className="mt-1">
                                        <StatusBadge
                                            status={academicYear.is_grade_open ? 'Dibuka' : 'Ditutup'}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <p className="mt-3 text-xs text-navy-200">
                            Belum ada tahun akademik yang diaktifkan.
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
}
