import Dropdown from '@/Components/Dropdown';
import { getInitials } from '@/lib/formatters';
import { CalendarDays, ChevronDown, LogOut, Menu, User } from 'lucide-react';

export default function AppTopbar({ user, academicYear, header, onOpenMobile }) {
    return (
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
            <div className="h-1 w-full bg-gradient-to-r from-navy-950 via-navy-800 to-gold-500" />
            <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={onOpenMobile}
                        aria-label="Buka menu navigasi"
                        className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 hover:text-navy-950 lg:hidden"
                    >
                        <Menu className="h-5 w-5" />
                    </button>

                    <div className="min-w-0 truncate">
                        {header || (
                            <h2 className="truncate text-lg font-bold text-navy-950">
                                Portal Akademik
                            </h2>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {academicYear && (
                        <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy-900 md:inline-flex">
                            <CalendarDays className="h-3.5 w-3.5 text-gold-600" />
                            <span>
                                TA {academicYear.name} &bull; {academicYear.semester}
                            </span>
                        </div>
                    )}

                    <Dropdown>
                        <Dropdown.Trigger>
                            <button
                                type="button"
                                className="inline-flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-navy-900 shadow-sm transition hover:border-navy-200 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-gold-500"
                            >
                                {user?.avatar ? (
                                    <img
                                        src={user.avatar}
                                        alt={user.name}
                                        className="h-7 w-7 rounded-lg object-cover"
                                    />
                                ) : (
                                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-gold-300">
                                        {getInitials(user?.name)}
                                    </span>
                                )}
                                <span className="hidden max-w-[140px] truncate text-xs font-semibold sm:inline">
                                    {user?.name}
                                </span>
                                <ChevronDown className="h-4 w-4 text-slate-400" />
                            </button>
                        </Dropdown.Trigger>

                        <Dropdown.Content>
                            <div className="border-b border-slate-100 px-4 py-2.5">
                                <p className="truncate text-xs font-bold text-navy-950">
                                    {user?.name}
                                </p>
                                <p className="truncate text-[11px] text-slate-500">
                                    {user?.email}
                                </p>
                                {user?.role_name && (
                                    <span className="mt-1 inline-flex rounded-md bg-navy-50 px-2 py-0.5 text-[10px] font-bold text-navy-800">
                                        {user.role_name}
                                    </span>
                                )}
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
        </header>
    );
}
