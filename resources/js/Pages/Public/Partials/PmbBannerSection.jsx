import FaqAccordion from '@/Pages/Public/Partials/FaqAccordion';
import { Link } from '@inertiajs/react';
import { ArrowRight, CalendarCheck, HelpCircle, MessageSquare, Sparkles } from 'lucide-react';

export default function PmbBannerSection({ universityProfile, faqs = [] }) {
    const pmbDescription =
        universityProfile?.pmb_description ||
        'Informasi lengkap penerimaan mahasiswa baru jalur reguler, prestasi, dan beasiswa dengan dukungan skema UKT berkeadilan.';
    const scheduleLines = String(
        universityProfile?.pmb_schedule ||
            'Gelombang 1: Januari–Maret | Gelombang 2: April–Juni | Gelombang 3: Juli–Agustus',
    )
        .split(/\r?\n|\s*\|\s*/)
        .map((line) => line.trim())
        .filter(Boolean);

    return (
        <section className="bg-background py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid items-start gap-10 lg:grid-cols-12">
                    {/* Kolom Kiri: FAQ Ringkas */}
                    <div className="lg:col-span-6">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-accent-foreground">
                                    <HelpCircle className="h-3.5 w-3.5" />
                                    Pertanyaan Umum
                                </span>
                                <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-navy-950 sm:text-3xl">
                                    Informasi Seputar Akademik &amp; UKT
                                </h2>
                            </div>
                        </div>

                        <div className="mt-6">
                            <FaqAccordion faqs={faqs} />
                        </div>
                    </div>

                    {/* Kolom Kanan: Banner Info PMB */}
                    <div className="lg:col-span-6">
                        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-7 text-white shadow-xl sm:p-10">
                            <div
                                className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gold-500/15 blur-2xl"
                                aria-hidden="true"
                            />

                            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/35 bg-gold-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-gold-300">
                                <Sparkles className="h-3.5 w-3.5" />
                                Penerimaan Mahasiswa Baru
                            </span>

                            <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                Bergabung Bersama Civitas Akademika 2026/2027
                            </h3>

                            <p className="mt-3 text-sm leading-relaxed text-navy-200 sm:text-base">
                                {pmbDescription}
                            </p>

                            <div className="mt-6 space-y-2.5 rounded-2xl border border-white/10 bg-white/5 p-5">
                                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-300">
                                    <CalendarCheck className="h-4 w-4" />
                                    Jadwal Gelombang Pendaftaran
                                </p>
                                <ul className="space-y-2 text-sm text-navy-100">
                                    {scheduleLines.map((line) => (
                                        <li key={line} className="flex items-start gap-2.5">
                                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
                                            <span>{line}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="mt-7 flex flex-wrap items-center gap-3">
                                <Link
                                    href={route('public.admission')}
                                    className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-3 text-sm font-bold text-navy-950 shadow-lg transition hover:bg-gold-400"
                                >
                                    <span>Panduan &amp; Syarat PMB</span>
                                    <ArrowRight className="h-4 w-4" />
                                </Link>

                                <Link
                                    href={route('public.contact')}
                                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:border-gold-400/50 hover:bg-white/10"
                                >
                                    <MessageSquare className="h-4 w-4" />
                                    <span>Hubungi Layanan Admisi</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
