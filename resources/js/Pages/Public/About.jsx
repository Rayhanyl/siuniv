import PublicLayout from '@/Layouts/PublicLayout';
import { BRAND } from '@/lib/brand';
import { formatNumberID } from '@/lib/formatters';
import FaqAccordion from '@/Pages/Public/Partials/FaqAccordion';
import PublicPageBanner from '@/Pages/Public/Partials/PublicPageBanner';
import RectorProfileSection from '@/Pages/Public/Partials/RectorProfileSection';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Award, Building2, History, Layers } from 'lucide-react';

export default function About({ stats, faculties = [], faqs = [] }) {
    const { university_profile } = usePage().props;
    const universityName = university_profile?.university_name || 'Universitas Nusantara Digital';
    const history =
        university_profile?.history ||
        'Didirikan sebagai institusi pendidikan tinggi berbasis riset dan teknologi, kami terus berinovasi dalam menyelenggarakan layanan akademik terpadu dan mencetak lulusan berdaya saing global.';

    return (
        <PublicLayout>
            <Head title={`Tentang Kami — ${universityName}`} />

            <PublicPageBanner
                badge="Profil Institusi"
                title={`Mengenal ${universityName}`}
                description={`Sejarah, visi misi, struktur fakultas, dan komitmen tata kelola akademik digital melalui platform ${BRAND.name}.`}
                breadcrumbs={[{ label: 'Tentang Kami' }]}
            />

            {/* Ringkasan Sejarah & Angka Institusi */}
            <section className="bg-white py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid items-center gap-10 lg:grid-cols-12">
                        <div className="lg:col-span-7">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy-800">
                                <History className="h-3.5 w-3.5" />
                                Sejarah &amp; Identitas
                            </span>
                            <h2 className="mt-3 font-display text-2xl font-bold text-navy-950 sm:text-3xl">
                                Tradisi Inovasi Pendidikan Tinggi Berbasis Teknologi
                            </h2>
                            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                                {history}
                            </p>

                            <div className="mt-6 flex flex-wrap items-center gap-3">
                                <span className="inline-flex items-center gap-2 rounded-xl border border-gold-300 bg-gold-50 px-4 py-2 text-xs font-bold text-gold-900">
                                    <Award className="h-4 w-4 text-gold-600" />
                                    {university_profile?.accreditation || 'Akreditasi Institusi Unggul'}
                                </span>
                                <Link
                                    href={route('public.programs.index')}
                                    className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-navy-800"
                                >
                                    <span>Jelajahi Program Studi</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 lg:col-span-5">
                            {[
                                { label: 'Fakultas', value: stats?.faculties ?? 0 },
                                { label: 'Program Studi', value: stats?.departments ?? 0 },
                                { label: 'Dosen Tetap', value: stats?.teachers ?? 0 },
                                { label: 'Mahasiswa Aktif', value: stats?.active_students ?? 0 },
                            ].map((item) => (
                                <div
                                    key={item.label}
                                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
                                >
                                    <p className="font-display text-3xl font-extrabold text-navy-950">
                                        {formatNumberID(item.value)}
                                    </p>
                                    <p className="mt-1 text-xs font-semibold text-slate-600">
                                        {item.label}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Sambutan Rektor & Visi Misi */}
            <RectorProfileSection universityProfile={university_profile} />

            {/* Daftar Fakultas */}
            <section className="border-t border-slate-200/80 bg-white py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy-800">
                            <Layers className="h-3.5 w-3.5" />
                            Struktur Akademik
                        </span>
                        <h2 className="mt-3 font-display text-2xl font-bold text-navy-950 sm:text-3xl">
                            Fakultas di Lingkungan Universitas
                        </h2>
                    </div>

                    <div className="mt-8 grid gap-6 md:grid-cols-3">
                        {faculties.map((faculty) => (
                            <div
                                key={faculty.id}
                                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-6"
                            >
                                <div>
                                    <div className="flex items-center justify-between">
                                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-bold text-gold-300">
                                            <Building2 className="h-3.5 w-3.5" />
                                            {faculty.code}
                                        </span>
                                        <span className="text-xs font-semibold text-slate-500">
                                            {faculty.departments_count ?? 0} Program Studi
                                        </span>
                                    </div>
                                    <h3 className="mt-4 text-lg font-bold text-navy-950">
                                        {faculty.name}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                        {faculty.description ||
                                            'Menyelenggarakan pendidikan tinggi berkualitas dan riset terapan sesuai standar mutu nasional.'}
                                    </p>
                                </div>

                                <div className="mt-5 border-t border-slate-200/80 pt-4">
                                    <Link
                                        href={route('public.programs.index', { faculty: faculty.slug })}
                                        className="inline-flex items-center gap-1 text-xs font-bold text-navy-900 hover:text-gold-700"
                                    >
                                        <span>Telusuri Program Studi</span>
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section className="bg-background py-16">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <h2 className="font-display text-2xl font-bold text-navy-950 sm:text-3xl">
                            Pertanyaan yang Sering Diajukan
                        </h2>
                        <p className="mt-2 text-sm text-slate-600">
                            Jawaban ringkas seputar kehidupan kampus, pendaftaran, KRS, dan pembayaran UKT.
                        </p>
                    </div>
                    <div className="mt-8">
                        <FaqAccordion faqs={faqs} />
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
