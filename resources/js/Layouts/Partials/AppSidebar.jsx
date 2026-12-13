import ApplicationLogo from '@/Components/ApplicationLogo';
import { BRAND } from '@/lib/brand';
import { storageUrl } from '@/lib/formatters';
import { NAVIGATION_BY_ROLE } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { ExternalLink, X } from 'lucide-react';

const ROLE_LABELS = {
    Admin: 'Admin Universitas',
    Operator: 'Operator Prodi',
    Teacher: 'Dosen Pengampu',
    Student: 'Mahasiswa',
};

export default function AppSidebar({
    user,
    universityProfile,
    mobileOpen = false,
    onCloseMobile,
}) {
    const roleName = user?.role_name || 'Student';
    const groups = NAVIGATION_BY_ROLE[roleName] ?? NAVIGATION_BY_ROLE.Student;
    const logoUrl = storageUrl(universityProfile?.logo);
    const universityName = universityProfile?.university_name || BRAND.name;

    const sidebarContent = (
        <div className="flex h-full flex-col bg-navy-950 text-white">
            {/* Header Brand */}
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
                <Link
                    href={route('dashboard')}
                    className="flex items-center gap-2.5 overflow-hidden focus:outline-none"
                >
                    {logoUrl ? (
                        <img
                            src={logoUrl}
                            alt={universityName}
                            className="h-9 w-9 shrink-0 rounded-lg border border-gold-400/30 bg-white object-contain p-0.5"
                        />
                    ) : (
                        <ApplicationLogo inverted markClassName="h-9 w-9" />
                    )}
                    <div className="min-w-0 leading-tight">
                        <p className="truncate text-sm font-extrabold tracking-tight text-white">
                            {BRAND.name}
                        </p>
                        <p className="truncate text-[11px] font-medium text-gold-300">
                            {ROLE_LABELS[roleName] || roleName}
                        </p>
                    </div>
                </Link>

                {onCloseMobile && (
                    <button
                        type="button"
                        onClick={onCloseMobile}
                        aria-label="Tutup menu samping"
                        className="rounded-lg p-1.5 text-navy-200 hover:bg-white/10 hover:text-white lg:hidden"
                    >
                        <X className="h-5 w-5" />
                    </button>
                )}
            </div>

            {/* Daftar Menu Navigasi */}
            <nav
                className="flex-1 space-y-5 overflow-y-auto px-3 py-5"
                aria-label="Menu Portal Akademik"
            >
                {groups.map((group) => (
                    <div key={group.group}>
                        <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-navy-300/80">
                            {group.group}
                        </p>
                        <div className="mt-2 space-y-1">
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                const isAvailable = route().has(item.routeName);
                                const isActive = isAvailable && route().current(item.activePattern);

                                if (!isAvailable) {
                                    return (
                                        <div
                                            key={item.label}
                                            title="Modul tersedia pada tahap implementasi berikutnya"
                                            className="flex cursor-not-allowed items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium text-navy-300/55"
                                        >
                                            <span className="flex items-center gap-2.5 truncate">
                                                <Icon className="h-4 w-4 shrink-0 text-navy-400/60" />
                                                <span className="truncate">{item.label}</span>
                                            </span>
                                            <span className="shrink-0 rounded bg-white/5 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-navy-300/70">
                                                Segera
                                            </span>
                                        </div>
                                    );
                                }

                                return (
                                    <Link
                                        key={item.routeName}
                                        href={route(item.routeName)}
                                        onClick={onCloseMobile}
                                        className={cn(
                                            'flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition',
                                            isActive
                                                ? 'border-gold-400/35 bg-gold-500/15 text-gold-300 shadow-sm'
                                                : 'border-transparent text-navy-100 hover:bg-white/5 hover:text-white',
                                        )}
                                    >
                                        <Icon
                                            className={cn(
                                                'h-4 w-4 shrink-0',
                                                isActive ? 'text-gold-300' : 'text-navy-300',
                                            )}
                                        />
                                        <span className="truncate">{item.label}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Footer Sidebar */}
            <div className="shrink-0 border-t border-white/10 p-3">
                <Link
                    href={route('public.home')}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-navy-200 transition hover:bg-white/5 hover:text-gold-300"
                >
                    <span>Portal Publik Kampus</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                </Link>
            </div>
        </div>
    );

    return (
        <>
            {/* Sidebar Desktop */}
            <aside className="hidden w-64 shrink-0 border-r border-navy-900/10 lg:block">
                <div className="sticky top-0 h-screen">{sidebarContent}</div>
            </aside>

            {/* Drawer Mobile */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm"
                        onClick={onCloseMobile}
                        aria-hidden="true"
                    />
                    <div className="relative z-10 w-72 max-w-[85vw] shadow-2xl">
                        {sidebarContent}
                    </div>
                </div>
            )}
        </>
    );
}
