import PublicLayout from '@/Layouts/PublicLayout';
import { formatDateID, storageUrl } from '@/lib/formatters';
import PublicPageBanner from '@/Pages/Public/Partials/PublicPageBanner';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, CalendarDays, User } from 'lucide-react';

export default function ArticleShow({ article, relatedArticles = [] }) {
    const { university_profile } = usePage().props;
    const universityName = university_profile?.university_name || 'Universitas Nusantara Digital';
    const thumbUrl = storageUrl(article?.thumbnail);

    const paragraphs = String(article?.content || '')
        .split(/\r?\n\r?\n/)
        .map((part) => part.trim())
        .filter(Boolean);

    return (
        <PublicLayout>
            <Head title={`${article.title} — ${universityName}`} />

            <PublicPageBanner
                badge={article.category}
                title={article.title}
                description={article.excerpt}
                breadcrumbs={[
                    { label: 'Artikel', href: route('public.articles.index') },
                    { label: article.category },
                ]}
            />

            <section className="py-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-10 lg:grid-cols-12">
                        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 lg:col-span-8">
                            <div className="flex flex-wrap items-center gap-4 border-b border-slate-100 pb-5 text-xs text-slate-500">
                                <span className="inline-flex items-center gap-1.5 font-medium text-navy-900">
                                    <User className="h-4 w-4 text-gold-600" />
                                    {article.author?.name || 'Humas Kampus'}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <CalendarDays className="h-4 w-4 text-gold-600" />
                                    {formatDateID(article.published_at)}
                                </span>
                            </div>

                            {thumbUrl && (
                                <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
                                    <img
                                        src={thumbUrl}
                                        alt={article.title}
                                        className="max-h-96 w-full object-cover"
                                    />
                                </div>
                            )}

                            <div className="mt-6 space-y-5 text-base leading-relaxed text-slate-700">
                                {paragraphs.map((paragraph, index) => (
                                    <p key={index} className="whitespace-pre-line">
                                        {paragraph}
                                    </p>
                                ))}
                            </div>

                            <div className="mt-10 border-t border-slate-100 pt-6">
                                <Link
                                    href={route('public.articles.index')}
                                    className="inline-flex items-center gap-2 text-sm font-bold text-navy-900 hover:text-gold-700"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                    <span>Kembali ke Daftar Artikel</span>
                                </Link>
                            </div>
                        </article>

                        <aside className="space-y-6 lg:col-span-4">
                            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                                <h2 className="font-display text-lg font-bold text-navy-950">
                                    Artikel Terkait
                                </h2>
                                {relatedArticles.length > 0 ? (
                                    <div className="mt-4 space-y-4">
                                        {relatedArticles.map((rel) => (
                                            <Link
                                                key={rel.id}
                                                href={route('public.articles.show', rel.slug)}
                                                className="block rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-gold-400 hover:bg-white"
                                            >
                                                <span className="text-[11px] font-bold text-gold-700">
                                                    {rel.category} &bull; {formatDateID(rel.published_at)}
                                                </span>
                                                <p className="mt-1 line-clamp-2 text-sm font-bold text-navy-950">
                                                    {rel.title}
                                                </p>
                                                <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-navy-800">
                                                    <span>Baca artikel</span>
                                                    <ArrowRight className="h-3 w-3" />
                                                </span>
                                            </Link>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="mt-3 text-sm text-slate-500">
                                        Belum ada artikel terkait lainnya.
                                    </p>
                                )}
                            </div>
                        </aside>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
