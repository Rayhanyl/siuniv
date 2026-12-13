import ApplicationLogo from '@/Components/ApplicationLogo';
import { AuthFormSkeleton } from '@/Components/shared/PageSkeletons';
import { useInertiaLoading } from '@/hooks/useInertiaLoading';
import { BRAND } from '@/lib/brand';
import { Link } from '@inertiajs/react';
import { ArrowLeft, BookOpenCheck, CreditCard, ShieldCheck } from 'lucide-react';

const HIGHLIGHTS = [
    {
        icon: BookOpenCheck,
        title: 'Siklus Akademik Terintegrasi',
        description:
            'Pengelolaan jadwal kuliah, KRS, presensi pertemuan, hingga perhitungan IPS/IPK otomatis.',
    },
    {
        icon: CreditCard,
        title: 'Transparansi Tagihan & UKT',
        description:
            'Pemantauan pembayaran lunas maupun cicilan UKT yang terhubung langsung dengan gerbang akademik.',
    },
    {
        icon: ShieldCheck,
        title: 'Akses Berbasis Peran Civitas',
        description:
            'Satu portal aman bagi Admin, Operator Prodi, Dosen, dan Mahasiswa sesuai hak akses masing-masing.',
    },
];

export default function GuestLayout({ children, title, subtitle }) {
    const isNavigating = useInertiaLoading();

    return (
        <div className="min-h-screen bg-background lg:grid lg:grid-cols-12">
            {/* Panel Identitas Brand (Desktop) */}
            <aside className="relative hidden overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-10 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:p-12">
                {/* Dekorasi Latar Geometris */}
                <div
                    className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gold-500/10 blur-3xl"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-navy-400/15 blur-3xl"
                    aria-hidden="true"
                />

                <div className="relative z-10">
                    <Link href="/" className="inline-block focus:outline-none">
                        <ApplicationLogo
                            showWordmark
                            showSubtitle
                            inverted
                            markClassName="h-11 w-11"
                        />
                    </Link>

                    <div className="mt-12">
                        <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-500/10 px-3 py-1 text-xs font-semibold tracking-wide text-gold-300">
                            Portal Akademik Digital
                        </span>
                        <h1 className="mt-4 font-display text-3xl font-bold leading-snug tracking-tight text-white xl:text-4xl">
                            {BRAND.tagline}
                        </h1>
                        <p className="mt-4 max-w-md text-sm leading-relaxed text-navy-200">
                            {BRAND.description}
                        </p>
                    </div>

                    <div className="mt-10 space-y-5 border-t border-white/10 pt-8">
                        {HIGHLIGHTS.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div key={item.title} className="flex items-start gap-3.5">
                                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold-400/25 bg-white/5 text-gold-300">
                                        <Icon className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <h2 className="text-sm font-semibold text-white">
                                            {item.title}
                                        </h2>
                                        <p className="mt-0.5 text-xs leading-relaxed text-navy-200">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-navy-300">
                    <span>
                        &copy; {BRAND.copyrightYear} {BRAND.name}
                    </span>
                    <span>{BRAND.subtitle}</span>
                </div>
            </aside>

            {/* Panel Form Autentikasi */}
            <main className="flex min-h-screen flex-col justify-between px-4 py-8 sm:px-6 lg:col-span-7 lg:px-12 lg:py-10">
                <div className="flex items-center justify-between">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-navy-900"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Kembali ke Beranda</span>
                    </Link>

                    <div className="lg:hidden">
                        <Link href="/">
                            <ApplicationLogo showWordmark markClassName="h-8 w-8" />
                        </Link>
                    </div>
                </div>

                <div className="mx-auto my-auto w-full max-w-md py-8">
                    {(title || subtitle) && (
                        <div className="mb-6">
                            {title && (
                                <h2 className="text-2xl font-bold tracking-tight text-navy-950">
                                    {title}
                                </h2>
                            )}
                            {subtitle && (
                                <p className="mt-1.5 text-sm text-slate-600">
                                    {subtitle}
                                </p>
                            )}
                        </div>
                    )}

                    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-navy-950/5 sm:p-8">
                        {isNavigating ? <AuthFormSkeleton /> : children}
                    </div>
                </div>

                <footer className="text-center text-xs text-slate-500 lg:text-left">
                    Butuh bantuan akses akun? Hubungi operator program studi atau admin akademik kampus Anda.
                </footer>
            </main>
        </div>
    );
}
