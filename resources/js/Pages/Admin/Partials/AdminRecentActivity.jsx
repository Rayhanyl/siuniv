import EmptyState from '@/Components/shared/EmptyState';
import StatusBadge from '@/Components/shared/StatusBadge';
import { formatDateID } from '@/lib/formatters';
import { Link } from '@inertiajs/react';
import { ExternalLink, Mail, Newspaper } from 'lucide-react';

export default function AdminRecentActivity({ recentMessages = [], recentArticles = [] }) {
    return (
        <section className="grid gap-6 lg:grid-cols-12">
            {/* Kotak Masuk Pesan Kontak Publik */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm lg:col-span-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-700">
                            <Mail className="h-3.5 w-3.5" />
                            Inbox Layanan Publik
                        </span>
                        <h3 className="mt-1 font-display text-lg font-bold text-navy-950">
                            Pesan Kontak Masuk Terbaru
                        </h3>
                    </div>
                    <Link
                        href={route('public.contact')}
                        className="inline-flex items-center gap-1 text-xs font-bold text-navy-800 hover:text-gold-700"
                    >
                        <span>Halaman Kontak</span>
                        <ExternalLink className="h-3 w-3" />
                    </Link>
                </div>

                {recentMessages.length > 0 ? (
                    <div className="mt-5 divide-y divide-slate-100">
                        {recentMessages.map((msg) => (
                            <div
                                key={msg.id}
                                className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                            >
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-bold text-navy-950">
                                        {msg.subject}
                                    </p>
                                    <p className="mt-0.5 truncate text-xs text-slate-500">
                                        {msg.name} &bull; {msg.email}
                                    </p>
                                    <p className="mt-1 text-[11px] text-slate-400">
                                        {formatDateID(msg.created_at)}
                                    </p>
                                </div>
                                <StatusBadge
                                    status={msg.is_read ? 'Sudah Dibaca' : 'Belum Dibaca'}
                                />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="mt-5">
                        <EmptyState
                            icon={Mail}
                            title="Kotak masuk masih kosong"
                            description="Pesan yang dikirim pengunjung melalui halaman Kontak & FAQ akan tampil di sini."
                        />
                    </div>
                )}
            </div>

            {/* Publikasi Artikel & Pengumuman */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm lg:col-span-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-700">
                            <Newspaper className="h-3.5 w-3.5" />
                            CMS Portal Kampus
                        </span>
                        <h3 className="mt-1 font-display text-lg font-bold text-navy-950">
                            Artikel &amp; Pengumuman Terbaru
                        </h3>
                    </div>
                    <Link
                        href={route('public.articles.index')}
                        className="inline-flex items-center gap-1 text-xs font-bold text-navy-800 hover:text-gold-700"
                    >
                        <span>Lihat di Portal</span>
                        <ExternalLink className="h-3 w-3" />
                    </Link>
                </div>

                {recentArticles.length > 0 ? (
                    <div className="mt-5 divide-y divide-slate-100">
                        {recentArticles.map((article) => (
                            <div
                                key={article.id}
                                className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                            >
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="rounded bg-navy-50 px-2 py-0.5 text-[10px] font-bold text-navy-800">
                                            {article.category}
                                        </span>
                                        <span className="text-[11px] text-slate-400">
                                            {formatDateID(article.published_at)}
                                        </span>
                                    </div>
                                    <p className="mt-1 truncate text-sm font-bold text-navy-950">
                                        {article.title}
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Penulis: {article.author?.name || 'Admin'}
                                    </p>
                                </div>
                                <div className="flex shrink-0 flex-col items-end gap-1.5">
                                    <StatusBadge status={article.status} />
                                    {article.status === 'Published' && (
                                        <Link
                                            href={route('public.articles.show', article.slug)}
                                            className="text-[11px] font-semibold text-navy-700 hover:text-gold-700"
                                        >
                                            Buka
                                        </Link>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="mt-5">
                        <EmptyState
                            icon={Newspaper}
                            title="Belum ada artikel"
                            description="Publikasikan berita, pengumuman KRS, atau informasi beasiswa untuk civitas."
                        />
                    </div>
                )}
            </div>
        </section>
    );
}
