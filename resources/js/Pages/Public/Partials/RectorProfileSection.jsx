import { getInitials, storageUrl } from '@/lib/formatters';
import { Link } from '@inertiajs/react';
import { ArrowRight, Award, CheckCircle2, Compass, Quote, Target } from 'lucide-react';

export default function RectorProfileSection({ universityProfile }) {
    const universityName = universityProfile?.university_name || 'Universitas Nusantara Digital';
    const accreditation = universityProfile?.accreditation || 'Akreditasi Institusi Unggul';
    const rectorName = universityProfile?.rector_name || 'Prof. Dr. Hendra Wijaya, M.Sc.';
    const rectorMessage =
        universityProfile?.rector_message ||
        'Kami berkomitmen menghadirkan pendidikan tinggi berkualitas dengan dukungan tata kelola akademik digital yang transparan, presisi, dan berorientasi masa depan.';
    const rectorPhoto = storageUrl(universityProfile?.rector_photo);
    const vision =
        universityProfile?.vision ||
        'Menjadi universitas unggul berdaya saing global yang berlandaskan integritas dan inovasi teknologi.';
    const missionLines = String(
        universityProfile?.mission ||
            "1. Menyelenggarakan pendidikan tinggi berkualitas.\n2. Mengembangkan riset terapan yang berdampak.\n3. Mengimplementasikan tata kelola akademik digital yang akuntabel.",
    )
        .split(/\r?\n/)
        .map((line) => line.replace(/^\d+\.\s*/, '').trim())
        .filter(Boolean);

    return (
        <section className="bg-background py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid items-stretch gap-8 lg:grid-cols-12">
                    {/* Kartu Sambutan Rektor */}
                    <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-7 shadow-sm sm:p-9 lg:col-span-6">
                        <div>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-accent-foreground">
                                <Award className="h-3.5 w-3.5" />
                                Sambutan Rektor
                            </span>

                            <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-navy-950 sm:text-3xl">
                                Komitmen Mutu &amp; Transformasi Pendidikan Tinggi
                            </h2>

                            <div className="relative mt-6 rounded-2xl border border-slate-100 bg-slate-50/80 p-5 sm:p-6">
                                <Quote className="mb-2 h-6 w-6 text-gold-500" />
                                <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
                                    &ldquo;{rectorMessage}&rdquo;
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
                            <div className="flex items-center gap-3.5">
                                {rectorPhoto ? (
                                    <img
                                        src={rectorPhoto}
                                        alt={rectorName}
                                        className="h-14 w-14 rounded-2xl border border-gold-300 object-cover"
                                    />
                                ) : (
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900 text-base font-extrabold text-gold-300">
                                        {getInitials(rectorName)}
                                    </div>
                                )}
                                <div>
                                    <p className="text-sm font-bold text-navy-950">
                                        {rectorName}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        Rektor {universityName}
                                    </p>
                                    <p className="mt-0.5 text-[11px] font-semibold text-gold-700">
                                        {accreditation}
                                    </p>
                                </div>
                            </div>

                            <Link
                                href={route('public.about')}
                                className="inline-flex items-center gap-2 rounded-xl border border-navy-200 bg-navy-50/60 px-4 py-2.5 text-xs font-bold text-navy-900 transition hover:border-navy-900 hover:bg-navy-900 hover:text-white"
                            >
                                <span>Profil &amp; Sejarah Kampus</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                    </div>

                    {/* Kartu Visi & Misi */}
                    <div className="flex flex-col gap-6 lg:col-span-6">
                        <div className="rounded-3xl border border-navy-900/10 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-7 text-white shadow-xl sm:p-8">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-500/15 text-gold-300">
                                    <Compass className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-gold-300">
                                        Visi Institusi
                                    </p>
                                    <h3 className="text-lg font-bold text-white">
                                        Arah Strategis {universityName}
                                    </h3>
                                </div>
                            </div>
                            <p className="mt-4 text-sm leading-relaxed text-navy-100 sm:text-base">
                                {vision}
                            </p>
                        </div>

                        <div className="flex-1 rounded-3xl border border-slate-200/90 bg-white p-7 shadow-sm sm:p-8">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy-900">
                                    <Target className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-gold-700">
                                        Misi Utama
                                    </p>
                                    <h3 className="text-lg font-bold text-navy-950">
                                        Tri Dharma &amp; Tata Kelola Digital
                                    </h3>
                                </div>
                            </div>

                            <ul className="mt-5 space-y-3">
                                {missionLines.map((missionItem) => (
                                    <li
                                        key={missionItem}
                                        className="flex items-start gap-3 text-sm leading-relaxed text-slate-600"
                                    >
                                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                                        <span>{missionItem}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
