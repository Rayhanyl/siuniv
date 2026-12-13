import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { BRAND } from '@/lib/brand';
import { Link, usePage } from '@inertiajs/react';
import { ChevronDown, LayoutDashboard, LogOut, Menu, User, X } from 'lucide-react';
import { useState } from 'react';

function getInitials(name = '') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || 'AK';
}

export default function AuthenticatedLayout({ header, children }) {
    const user = usePage().props.auth.user;

    const [showingNavigationDropdown, setShowingNavigationDropdown] =
        useState(false);

    return (
        <div className="min-h-screen bg-background">
            <nav className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
                <div className="h-1 w-full bg-gradient-to-r from-navy-950 via-navy-800 to-gold-500" />
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 justify-between">
                        <div className="flex items-center">
                            <div className="flex shrink-0 items-center">
                                <Link href="/" className="focus:outline-none">
                                    <ApplicationLogo
                                        showWordmark
                                        markClassName="h-9 w-9"
                                    />
                                </Link>
                            </div>

                            <div className="hidden h-full space-x-6 sm:ms-10 sm:flex">
                                <NavLink
                                    href={route('dashboard')}
                                    active={route().current('dashboard')}
                                    className="gap-2"
                                >
                                    <LayoutDashboard className="h-4 w-4" />
                                    <span>Dasbor</span>
                                </NavLink>
                            </div>
                        </div>

                        <div className="hidden sm:ms-6 sm:flex sm:items-center">
                            <div className="relative ms-3">
                                <Dropdown>
                                    <Dropdown.Trigger>
                                        <span className="inline-flex rounded-lg">
                                            <button
                                                type="button"
                                                className="inline-flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-navy-900 shadow-sm transition hover:border-navy-200 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-gold-500"
                                            >
                                                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-navy-900 text-xs font-bold text-gold-300">
                                                    {getInitials(user?.name)}
                                                </span>
                                                <span className="max-w-[140px] truncate">
                                                    {user?.name}
                                                </span>
                                                <ChevronDown className="h-4 w-4 text-slate-400" />
                                            </button>
                                        </span>
                                    </Dropdown.Trigger>

                                    <Dropdown.Content>
                                        <div className="border-b border-slate-100 px-4 py-2.5">
                                            <p className="text-xs font-semibold text-navy-900">
                                                {user?.name}
                                            </p>
                                            <p className="truncate text-xs text-slate-500">
                                                {user?.email}
                                            </p>
                                        </div>
                                        <Dropdown.Link
                                            href={route('profile.edit')}
                                            className="flex items-center gap-2"
                                        >
                                            <User className="h-4 w-4 text-slate-400" />
                                            <span>Profil Akun</span>
                                        </Dropdown.Link>
                                        <Dropdown.Link
                                            href={route('logout')}
                                            method="post"
                                            as="button"
                                            className="flex items-center gap-2 text-red-600 hover:text-red-700"
                                        >
                                            <LogOut className="h-4 w-4" />
                                            <span>Keluar</span>
                                        </Dropdown.Link>
                                    </Dropdown.Content>
                                </Dropdown>
                            </div>
                        </div>

                        <div className="-me-2 flex items-center sm:hidden">
                            <button
                                type="button"
                                onClick={() =>
                                    setShowingNavigationDropdown(
                                        (previousState) => !previousState,
                                    )
                                }
                                aria-label="Buka menu navigasi"
                                className="inline-flex items-center justify-center rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-navy-900 focus:outline-none"
                            >
                                {showingNavigationDropdown ? (
                                    <X className="h-6 w-6" />
                                ) : (
                                    <Menu className="h-6 w-6" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {showingNavigationDropdown && (
                    <div className="border-t border-slate-200 bg-white sm:hidden">
                        <div className="space-y-1 pb-3 pt-2">
                            <ResponsiveNavLink
                                href={route('dashboard')}
                                active={route().current('dashboard')}
                            >
                                Dasbor
                            </ResponsiveNavLink>
                        </div>

                        <div className="border-t border-slate-200 pb-3 pt-4">
                            <div className="flex items-center gap-3 px-4">
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-gold-300">
                                    {getInitials(user?.name)}
                                </span>
                                <div>
                                    <div className="text-sm font-semibold text-navy-950">
                                        {user?.name}
                                    </div>
                                    <div className="text-xs text-slate-500">
                                        {user?.email}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-3 space-y-1">
                                <ResponsiveNavLink href={route('profile.edit')}>
                                    Profil Akun
                                </ResponsiveNavLink>
                                <ResponsiveNavLink
                                    method="post"
                                    href={route('logout')}
                                    as="button"
                                >
                                    Keluar
                                </ResponsiveNavLink>
                            </div>
                        </div>
                    </div>
                )}
            </nav>

            {header && (
                <header className="border-b border-slate-200/80 bg-white">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
                        <div>{header}</div>
                        <span className="hidden text-xs font-medium text-slate-400 sm:inline">
                            {BRAND.name} &bull; {BRAND.subtitle}
                        </span>
                    </div>
                </header>
            )}

            <main>{children}</main>
        </div>
    );
}
