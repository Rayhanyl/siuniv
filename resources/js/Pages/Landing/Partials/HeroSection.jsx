import { BRAND } from '@/lib/brand';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    CheckCircle2,
    CreditCard,
    GraduationCap,
    LayoutDashboard,
    Sparkles,
} from 'lucide-react';

const TRUST_METRICS = [
    { label: '4 Peran Civitas', detail: 'Admin, Operator, Dosen & Mahasiswa' },
    { label: 'Anti-Bentrok', detail: 'Validasi Ruang, Kelas & Dosen' },
    { label: 'Cicilan & UKT', detail: 'Gerbang KRS & KHS Otomatis' },
];

export default function HeroSection({ user }) {
    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-navy-950 via-navy-900 to-navy-800 pb-20 pt-16 text-white lg:pb-28 lg:pt-24">
            {/* Efek cahaya latar */}
            <div
                className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-gold-500/10 blur-3xl"
                aria-hidden="true"
            />
            <div
                className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-navy-400/15 blur-3xl"
                aria-hidden="true"
            />

            <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                {/* Kolom Kiri: Narasi & CTA */}
                <div className="lg:col-span-7">
                    <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-500/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-gold-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{BRAND.name} &bull; {BRAND.subtitle}</span>
                    </div>

                    <h1 className="mt-6 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">
                        Tata Kelola Akademik{' '}
                        <span className="text-gold-400">Lebih Presisi</span>,
                        Transparan, &amp; Terpadu.
                    </h1>

                    <p className="mt-5 max-w-2xl text-base leading-relaxed text-navy-200 sm:text-lg">
                        {BRAND.description}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                        <Link
                            href={user ? route('dashboard') : route('login')}
                            className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-6 py-3.5 text-sm font-bold text-navy-950 shadow-lg shadow-gold-500/20 transition hover:bg-gold-400"
                        >
                            {user ? (
                                <>
                                    <LayoutDashboard className="h-4 w-4" />
                                    <span>Buka Dasbor Saya</span>
                                </>
                            ) : (
                                <>
                                    <span>Masuk ke Portal {BRAND.name}</span>
                                    <ArrowRight className="h-4 w-4" />
                                </>
                            )}
                        </Link>

                        <a
                            href="#keunggulan"
                            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-gold-400/50 hover:bg-white/10"
                        >
                            <span>Pelajari Ekosistem</span>
                        </a>
                    </div>

                    <div className="mt-10 grid grid-cols-1 gap-4 border-t border-white/10 pt-8 sm:grid-cols-3">
                        {TRUST_METRICS.map((item) => (
                            <div key={item.label}>
                                <p className="text-sm font-bold text-gold-300">
                                    {item.label}
                                </p>
                                <p className="mt-0.5 text-xs text-navy-200">
                                    {item.detail}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Kolom Kanan: Kartu Pratinjau Portal */}
                <div className="lg:col-span-5">
                    <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-md sm:p-6">
                        <div className="flex items-center justify-between border-b border-white/10 pb-4">
                            <div>
                                <p className="text-xs font-medium text-navy-200">
                                    Tahun Akademik Aktif
                                </p>
                                <p className="mt-0.5 text-base font-bold text-white">
                                    2026/2027 &bull; Semester Ganjil
                                </p>
                            </div>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                KRS Terbuka
                            </span>
                        </div>

                        <div className="mt-5 space-y-3.5">
                            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-navy-950/60 p-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-500/15 text-gold-300">
                                        <CreditCard className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-navy-200">
                                            Status UKT Semester
                                        </p>
                                        <p className="text-sm font-bold text-white">
                                            Termin 1 &amp; Pelunasan Terpantau
                                        </p>
                                    </div>
                                </div>
                                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                            </div>

                            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-navy-950/60 p-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-500/25 text-navy-200">
                                        <GraduationCap className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-navy-200">
                                            Persetujuan KRS Prodi
                                        </p>
                                        <p className="text-sm font-bold text-white">
                                            Validasi Kuota &amp; Jadwal Presisi
                                        </p>
                                    </div>
                                </div>
                                <span className="rounded-md bg-gold-500/20 px-2.5 py-1 text-xs font-semibold text-gold-300">
                                    Disetujui
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-3 pt-1">
                                <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                                    <p className="text-xs text-navy-200">
                                        Konfigurasi Nilai
                                    </p>
                                    <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-white">
                                        <Award className="h-4 w-4 text-gold-400" />
                                        Bobot 100% Dinamis
                                    </p>
                                </div>
                                <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                                    <p className="text-xs text-navy-200">
                                        Pelaporan KHS
                                    </p>
                                    <p className="mt-1 text-sm font-bold text-gold-300">
                                        IPS &amp; IPK Otomatis
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
