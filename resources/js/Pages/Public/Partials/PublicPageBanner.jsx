import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';

export default function PublicPageBanner({ badge, title, description, breadcrumbs = [] }) {
    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-navy-950 via-navy-900 to-navy-800 py-14 text-white sm:py-16">
            <div
                className="pointer-events-none absolute left-1/2 top-0 h-72 w-[620px] -translate-x-1/2 rounded-full bg-gold-500/10 blur-3xl"
                aria-hidden="true"
            />
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {breadcrumbs.length > 0 && (
                    <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-navy-200" aria-label="Breadcrumb">
                        <Link href={route('public.home')} className="hover:text-gold-300">
                            Beranda
                        </Link>
                        {breadcrumbs.map((item) => (
                            <span key={item.label} className="inline-flex items-center gap-1.5">
                                <ChevronRight className="h-3.5 w-3.5 text-navy-400" />
                                {item.href ? (
                                    <Link href={item.href} className="hover:text-gold-300">
                                        {item.label}
                                    </Link>
                                ) : (
                                    <span className="font-semibold text-gold-300">{item.label}</span>
                                )}
                            </span>
                        ))}
                    </nav>
                )}

                {badge && (
                    <span className="inline-flex rounded-full border border-gold-400/30 bg-gold-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-300">
                        {badge}
                    </span>
                )}

                <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    {title}
                </h1>

                {description && (
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-navy-200 sm:text-base">
                        {description}
                    </p>
                )}
            </div>
        </section>
    );
}
