import { formatDateID, storageUrl } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { ArrowRight, CalendarDays, Newspaper, User } from 'lucide-react';

const CATEGORY_STYLES = {
    Pengumuman: 'border-amber-200 bg-amber-50 text-amber-800',
    Berita: 'border-sky-200 bg-sky-50 text-sky-800',
    Prestasi: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    Beasiswa: 'border-purple-200 bg-purple-50 text-purple-800',
};

export default function ArticleSection({ articles = [] }) {
    return (
        <section id="artikel" className="border-t border-slate-200/80 bg-white py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                    <div className="max-w-2xl">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy-800">
                            <Newspaper className="h-3.5 w-3.5" />
                            Kabar &amp; Pengumuman Kampus
                        </span>
                        <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
                            Artikel, Prestasi &amp; Informasi Akademik Terbaru
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                            Ikuti pengumuman jadwal akademik, program beasiswa, kerja sama industri, dan capaian prestasi mahasiswa.
                        </p>
                    </div>

                    <Link
                        href={route('public.articles.index')}
                        className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-navy-200 bg-white px-5 py-3 text-sm font-bold text-navy-900 shadow-sm transition hover:border-navy-900 hover:bg-navy-900 hover:text-white"
                    >
                        <span>Lihat Semua Artikel</span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>

                {articles.length > 0 ? (
                    <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {articles.map((article) => {
                            const thumbUrl = storageUrl(article.thumbnail);
                            const badgeStyle =
                                CATEGORY_STYLES[article.category] ||
                                'border-slate-200 bg-slate-100 text-slate-700';

                            return (
                                <article
                                    key={article.id}
                                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-lg hover:shadow-navy-950/5"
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
                                            <div className="flex flex-wrap items-center justify-between gap-2">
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
                                                <h3 className="line-clamp-2 text-base font-bold text-navy-950 transition group-hover:text-navy-700">
                                                    {article.title}
                                                </h3>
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
                                                className="inline-flex items-center gap-1 font-bold text-navy-900 transition hover:text-gold-700"
                                            >
                                                <span>Baca Selengkapnya</span>
                                                <ArrowRight className="h-3.5 w-3.5" />
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-500">
                        Belum ada artikel atau pengumuman yang dipublikasikan.
                    </div>
                )}
            </div>
        </section>
    );
}
