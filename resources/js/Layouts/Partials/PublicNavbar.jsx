import ApplicationLogo from '@/Components/ApplicationLogo';
import { BRAND } from '@/lib/brand';
import { storageUrl } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Clock,
    LayoutDashboard,
    LogIn,
    Mail,
    Menu,
    Phone,
    X,
} from 'lucide-react';
import { useState } from 'react';

const NAV_ITEMS = [
    { label: 'Beranda', routeName: 'public.home', activePattern: 'public.home' },
    { label: 'Tentang Kami', routeName: 'public.about', activePattern: 'public.about' },
    { label: 'Fakultas & Prodi', routeName: 'public.programs.index', activePattern: 'public.programs.*' },
    { label: 'Info PMB', routeName: 'public.admission', activePattern: 'public.admission' },
    { label: 'Artikel', routeName: 'public.articles.index', activePattern: 'public.articles.*' },
    { label: 'Kontak', routeName: 'public.contact', activePattern: 'public.contact' },
];

export default function PublicNavbar({ user, universityProfile, academicYear }) {
    const [mobileOpen, setMobileOpen] = useState(false);

    const universityName = universityProfile?.university_name || BRAND.name;
    const logoUrl = storageUrl(universityProfile?.logo);

    return (
        <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-950/95 text-white backdrop-blur-md">
            {/* Bar Informasi Kampus Ringkas (Desktop) */}
            <div className="hidden border-b border-white/10 bg-navy-950/80 text-[11px] text-navy-200 lg:block">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-5">
                        {universityProfile?.phone && (
                            <span className="inline-flex items-center gap-1.5">
                                <Phone className="h-3 w-3 text-gold-400" />
                                {universityProfile.phone}
                            </span>
                        )}
                        {universityProfile?.email && (
                            <span className="inline-flex items-center gap-1.5">
                                <Mail className="h-3 w-3 text-gold-400" />
                                {universityProfile.email}
                            </span>
                        )}
                        {universityProfile?.service_hours && (
                            <span className="inline-flex items-center gap-1.5">
                                <Clock className="h-3 w-3 text-gold-400" />
                                {universityProfile.service_hours}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-3">
                        {academicYear ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-0.5 font-medium text-gold-300">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                TA {academicYear.name} &bull; Semester {academicYear.semester}
                            </span>
                        ) : (
                            <span className="text-navy-300">{BRAND.subtitle}</span>
                        )}
                    </div>
                </div>
            </div>

            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <Link
                    href={route('public.home')}
                    className="flex items-center gap-3 focus:outline-none"
                >
                    {logoUrl ? (
                        <>
                            <img
                                src={logoUrl}
                                alt={universityName}
                                className="h-9 w-9 rounded-lg border border-gold-400/30 bg-white object-contain p-0.5"
                            />
                            <div className="flex flex-col leading-none">
                                <span className="text-sm font-extrabold tracking-tight text-white sm:text-base">
                                    {universityName}
                                </span>
                                <span className="mt-0.5 text-[11px] font-medium text-gold-300">
                                    Portal {BRAND.name}
                                </span>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center gap-3">
                            <ApplicationLogo inverted markClassName="h-9 w-9" />
                            <div className="flex flex-col leading-none">
                                <span className="text-sm font-extrabold tracking-tight text-white sm:text-base">
                                    {universityName}
                                </span>
                                <span className="mt-0.5 text-[11px] font-medium text-gold-300">
                                    {BRAND.name} &bull; {BRAND.subtitle}
                                </span>
                            </div>
                        </div>
                    )}
                </Link>

                <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi Utama">
                    {NAV_ITEMS.map((item) => {
                        const active = route().current(item.activePattern);
                        return (
                            <Link
                                key={item.routeName}
                                href={route(item.routeName)}
                                className={cn(
                                    'rounded-lg px-3 py-2 text-sm font-medium transition',
                                    active
                                        ? 'bg-white/10 text-gold-300'
                                        : 'text-navy-100 hover:bg-white/5 hover:text-gold-300',
                                )}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="hidden items-center gap-3 lg:flex">
                    {user ? (
                        <Link
                            href={route('dashboard')}
                            className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-4 py-2 text-sm font-bold text-navy-950 shadow-sm transition hover:bg-gold-400"
                        >
                            <LayoutDashboard className="h-4 w-4" />
                            <span>Buka Dasbor</span>
                        </Link>
                    ) : (
                        <Link
                            href={route('login')}
                            className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-4 py-2 text-sm font-bold text-navy-950 shadow-sm transition hover:bg-gold-400"
                        >
                            <LogIn className="h-4 w-4" />
                            <span>Portal SIAKAD</span>
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    aria-label="Buka menu navigasi"
                    aria-expanded={mobileOpen}
                    className="inline-flex items-center justify-center rounded-lg p-2 text-navy-100 transition hover:bg-white/10 hover:text-white lg:hidden"
                >
                    {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
            </div>

            {mobileOpen && (
                <div className="border-t border-white/10 bg-navy-950 px-4 py-4 lg:hidden">
                    <div className="flex flex-col space-y-1.5">
                        {NAV_ITEMS.map((item) => {
                            const active = route().current(item.activePattern);
                            return (
                                <Link
                                    key={item.routeName}
                                    href={route(item.routeName)}
                                    onClick={() => setMobileOpen(false)}
                                    className={cn(
                                        'rounded-lg px-3 py-2.5 text-sm font-medium transition',
                                        active
                                            ? 'bg-white/10 text-gold-300'
                                            : 'text-navy-100 hover:bg-white/5 hover:text-gold-300',
                                    )}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}

                        <div className="border-t border-white/10 pt-3">
                            {user ? (
                                <Link
                                    href={route('dashboard')}
                                    onClick={() => setMobileOpen(false)}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 px-4 py-2.5 text-sm font-bold text-navy-950"
                                >
                                    <LayoutDashboard className="h-4 w-4" />
                                    <span>Buka Dasbor</span>
                                </Link>
                            ) : (
                                <Link
                                    href={route('login')}
                                    onClick={() => setMobileOpen(false)}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 px-4 py-2.5 text-sm font-bold text-navy-950"
                                >
                                    <LogIn className="h-4 w-4" />
                                    <span>Portal SIAKAD / Masuk</span>
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
