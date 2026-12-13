import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';
import { ArrowRight, LayoutDashboard, LogIn, Menu, X } from 'lucide-react';
import { useState } from 'react';

const NAV_ITEMS = [
    { label: 'Keunggulan', href: '#keunggulan' },
    { label: 'Peran Civitas', href: '#peran' },
    { label: 'Alur Akademik', href: '#alur' },
];

export default function LandingNavbar({ user }) {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-950/90 text-white backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <Link href="/" className="focus:outline-none">
                    <ApplicationLogo
                        showWordmark
                        showSubtitle
                        inverted
                        markClassName="h-9 w-9"
                    />
                </Link>

                <nav className="hidden items-center gap-8 md:flex">
                    {NAV_ITEMS.map((item) => (
                        <a
                            key={item.href}
                            href={item.href}
                            className="text-sm font-medium text-navy-200 transition hover:text-gold-300"
                        >
                            {item.label}
                        </a>
                    ))}
                </nav>

                <div className="hidden items-center gap-3 md:flex">
                    {user ? (
                        <Link
                            href={route('dashboard')}
                            className="inline-flex items-center gap-2 rounded-lg bg-gold-500 px-4 py-2 text-sm font-bold text-navy-950 shadow-sm transition hover:bg-gold-400"
                        >
                            <LayoutDashboard className="h-4 w-4" />
                            <span>Buka Dasbor</span>
                        </Link>
                    ) : (
                        <Link
                            href={route('login')}
                            className="inline-flex items-center gap-2 rounded-lg bg-gold-500 px-4 py-2 text-sm font-bold text-navy-950 shadow-sm transition hover:bg-gold-400"
                        >
                            <LogIn className="h-4 w-4" />
                            <span>Masuk Portal</span>
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    aria-label="Buka menu"
                    className="inline-flex items-center justify-center rounded-lg p-2 text-navy-200 transition hover:bg-white/10 hover:text-white md:hidden"
                >
                    {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
            </div>

            {mobileOpen && (
                <div className="border-t border-white/10 bg-navy-950 px-4 py-4 md:hidden">
                    <div className="flex flex-col space-y-3">
                        {NAV_ITEMS.map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className="rounded-lg px-3 py-2 text-sm font-medium text-navy-100 hover:bg-white/5 hover:text-gold-300"
                            >
                                {item.label}
                            </a>
                        ))}
                        <div className="border-t border-white/10 pt-3">
                            {user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-gold-500 px-4 py-2.5 text-sm font-bold text-navy-950"
                                >
                                    <LayoutDashboard className="h-4 w-4" />
                                    <span>Buka Dasbor</span>
                                </Link>
                            ) : (
                                <Link
                                    href={route('login')}
                                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-gold-500 px-4 py-2.5 text-sm font-bold text-navy-950"
                                >
                                    <LogIn className="h-4 w-4" />
                                    <span>Masuk Portal</span>
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
