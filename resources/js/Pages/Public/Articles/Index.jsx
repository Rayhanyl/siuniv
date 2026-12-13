import PublicLayout from '@/Layouts/PublicLayout';
import { formatDateID, storageUrl } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import PublicPageBanner from '@/Pages/Public/Partials/PublicPageBanner';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, CalendarDays, Search, User, X } from 'lucide-react';
import { useState } from 'react';

const CATEGORY_STYLES = {
    Pengumuman: 'border-amber-200 bg-amber-50 text-amber-800',
    Berita: 'border-sky-200 bg-sky-50 text-sky-800',
    Prestasi: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    Beasiswa: 'border-purple-200 bg-purple-50 text-purple-800',
};

export default function ArticlesIndex({ articles, categories = [], filters }) {
    const { university_profile } = usePage().props;
    const universityName = university_profile?.university_name || 'Universitas Nusantara Digital';

    const [search, setSearch] = useState(filters?.search ?? '');
    const selectedCategory = filters?.category ?? '';
    const items = articles?.data ?? [];

    const applyFilter = (nextSearch, nextCategory) => {
        router.get(
            route('public.articles.index'),
            {
                search: nextSearch || undefined,
                category: nextCategory || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        applyFilter(search, selectedCategory);
    };

    return (
        <PublicLayout>
            <Head title={`Artikel & Pengumuman — ${universityName}`} />

            <PublicPageBanner
                badge="Informasi & Publikasi"
                title="Artikel, Berita & Pengumuman Kampus"
                description="Kabar terbaru seputar kalender akademik, pengisian KRS, beasiswa prestasi, kerja sama industri, dan pencapaian civitas."
                breadcrumbs={[{ label: 'Artikel' }]}
            />

            <section className="py-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Filter & Pencarian */}
                    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center">
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => applyFilter(search, '')}
                                className={cn(
                                    'rounded-xl border px-3.5 py-2 text-xs font-bold transition',
                                    selectedCategory === ''
                                        ? 'border-navy-900 bg-navy-900 text-white'
                                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-gold-400',
                                )}
                            >
                                Semua Kategori
                            </button>
                            {categories.map((cat) => (
                                <button
                                    key={cat.value}
                                    type="button"
                                    onClick={() => applyFilter(search, cat.value)}
                                    className={cn(
                                        'rounded-xl border px-3.5 py-2 text-xs font-bold transition',
                                        selectedCategory === cat.value
                                            ? 'border-navy-900 bg-navy-900 text-white'
                                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-gold-400',
                                    )}
                                >
                                    {cat.label}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={handleSubmit} className="flex items-center gap-2">
                            <div className="relative flex-1 sm:w-64">
                                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari judul artikel..."
                                    className="w-full rounded-xl border-slate-200 pl-9 text-sm focus:border-navy-800 focus:ring-navy-800"
                                />
                            </div>
                            <button
                                type="submit"
                                className="rounded-xl bg-navy-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-navy-800"
                            >
                                Cari
                            </button>
                            {(search || selectedCategory) && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch('');
                                        applyFilter('', '');
                                    }}
                                    aria-label="Reset filter"
                                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </form>
                    </div>

                    {/* Grid Artikel */}
                    {items.length > 0 ? (
                        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {items.map((article) => {
                                const thumbUrl = storageUrl(article.thumbnail);
                                const badgeStyle =
                                    CATEGORY_STYLES[article.category] ||
                                    'border-slate-200 bg-slate-100 text-slate-700';

                                return (
                                    <article
                                        key={article.id}
                                        className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-lg"
                                    >
                                        <Link
                                            href={route('public.articles.show', article.slug)}
                                            className="relative block h-44 overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800"
                                        >
                                            {thumbUrl ? (
                                                <img
                                                    src={thumbUrl}
                                                    alt={article.title}
                                                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="flex h-full w-full flex-col justify-between p-5 text-white">
                                                    <span className="inline-flex w-fit rounded-md bg-gold-500/20 px-2.5 py-1 text-[11px] font-bold text-gold-300">
                                                        {article.category}
                                                    </span>
                                                    <p className="line-clamp-2 text-sm font-semibold text-navy-100">
                                                        {article.title}
                                                    </p>
                                                </div>
                                            )}
                                        </Link>

                                        <div className="flex flex-1 flex-col justify-between p-6">
                                            <div>
                                                <div className="flex items-center justify-between gap-2">
                                                    <span
                                                        className={cn(
                                                            'inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                                                            badgeStyle,
                                                        )}
                                                    >
                                                        {article.category}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                                                        <CalendarDays className="h-3.5 w-3.5" />
                                                        {formatDateID(article.published_at)}
                                                    </span>
                                                </div>

                                                <Link
                                                    href={route('public.articles.show', article.slug)}
                                                    className="mt-3 block"
                                                >
                                                    <h2 className="line-clamp-2 text-base font-bold text-navy-950 group-hover:text-navy-700">
                                                        {article.title}
                                                    </h2>
                                                </Link>

                                                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                                                    {article.excerpt}
                                                </p>
                                            </div>

                                            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <User className="h-3.5 w-3.5 text-slate-400" />
                                                    {article.author?.name || 'Humas Kampus'}
                                                </span>
                                                <Link
                                                    href={route('public.articles.show', article.slug)}
                                                    className="inline-flex items-center gap-1 font-bold text-navy-900 hover:text-gold-700"
                                                >
                                                    <span>Baca</span>
                                                    <ArrowRight className="h-3.5 w-3.5" />
                                                </Link>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                            <p className="text-base font-bold text-navy-950">
                                Tidak ada artikel yang sesuai
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Coba gunakan kata kunci lain atau pilih semua kategori.
                            </p>
                        </div>
                    )}

                    {/* Paginasi */}
                    {articles?.links?.length > 3 && (
                        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                            {articles.links.map((link, idx) =>
                                link.url ? (
                                    <Link
                                        key={`${link.label}-${idx}`}
                                        href={link.url}
                                        className={cn(
                                            'rounded-xl border px-3.5 py-2 text-xs font-bold transition',
                                            link.active
                                                ? 'border-navy-900 bg-navy-900 text-white'
                                                : 'border-slate-200 bg-white text-slate-700 hover:border-gold-400',
                                        )}
                                    >
                                        {link.label.replace('&laquo;', '«').replace('&raquo;', '»')}
                                    </Link>
                                ) : (
                                    <span
                                        key={`${link.label}-${idx}`}
                                        className="rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2 text-xs text-slate-400"
                                    >
                                        {link.label.replace('&laquo;', '«').replace('&raquo;', '»')}
                                    </span>
                                ),
                            )}
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
