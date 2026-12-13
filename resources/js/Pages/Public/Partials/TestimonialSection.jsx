import { getInitials, storageUrl } from '@/lib/formatters';
import { Award, Quote } from 'lucide-react';

export default function TestimonialSection({ testimonials = [] }) {
    if (!testimonials.length) {
        return null;
    }

    return (
        <section className="bg-background py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-accent-foreground">
                        <Award className="h-3.5 w-3.5" />
                        Suara Alumni &amp; Mahasiswa
                    </span>
                    <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
                        Pengalaman Nyata Civitas Akademika
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                        Kisah alumni dan mahasiswa berprestasi yang bertumbuh bersama lingkungan akademik dan ekosistem digital kampus kami.
                    </p>
                </div>

                <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {testimonials.map((item) => {
                        const photoUrl = storageUrl(item.photo);
                        return (
                            <article
                                key={item.id}
                                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition hover:border-gold-300 hover:shadow-md"
                            >
                                <div>
                                    <Quote className="h-6 w-6 text-gold-500" />
                                    <p className="mt-4 text-sm leading-relaxed text-slate-700">
                                        &ldquo;{item.quote}&rdquo;
                                    </p>
                                </div>

                                <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4">
                                    {photoUrl ? (
                                        <img
                                            src={photoUrl}
                                            alt={item.name}
                                            className="h-11 w-11 rounded-xl border border-gold-300 object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-xs font-extrabold text-gold-300">
                                            {getInitials(item.name)}
                                        </div>
                                    )}
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-navy-950">
                                            {item.name}
                                        </p>
                                        <p className="truncate text-xs text-slate-500">
                                            {item.role_or_batch}
                                        </p>
                                        <p className="truncate text-[11px] font-semibold text-gold-700">
                                            {item.department_name}
                                        </p>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
