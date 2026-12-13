import PublicLayout from '@/Layouts/PublicLayout';
import { formatRupiah } from '@/lib/formatters';
import FaqAccordion from '@/Pages/Public/Partials/FaqAccordion';
import PublicPageBanner from '@/Pages/Public/Partials/PublicPageBanner';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    CalendarCheck,
    CheckCircle2,
    FileCheck2,
    GraduationCap,
    MessageCircle,
    MessageSquare,
} from 'lucide-react';

const ADMISSION_STEPS = [
    {
        step: '01',
        title: 'Pilih Program Studi',
        description: 'Tentukan program studi pilihan sesuai minat akademik dan akreditasi yang tersedia.',
    },
    {
        step: '02',
        title: 'Siapkan Berkas Persyaratan',
        description: 'Lengkapi dokumen ijazah/SKL, rapor, identitas diri, dan bukti prestasi (jika jalur prestasi).',
    },
    {
        step: '03',
        title: 'Konsultasi & Verifikasi Admisi',
        description: 'Hubungi tim admisi PMB kampus untuk penjadwalan seleksi atau verifikasi jalur beasiswa.',
    },
    {
        step: '04',
        title: 'Aktivasi Mahasiswa & Akun',
        description: 'Setelah dinyatakan lolos, admin menerbitkan NIM, golongan UKT, dan akun portal AKADEMA.',
    },
];

const ADMISSION_TRACKS = [
    {
        title: 'Jalur Reguler',
        badge: 'Umum',
        description: 'Seleksi terbuka bagi lulusan SMA/SMK/MA sederajat melalui uji potensi akademik dan wawancara.',
    },
    {
        title: 'Jalur Prestasi',
        badge: 'Bebas Tes',
        description: 'Diperuntukkan bagi calon mahasiswa dengan nilai rapor unggul atau prestasi kejuaraan tingkat daerah hingga nasional.',
    },
    {
        title: 'Jalur Beasiswa Unggulan',
        badge: 'Potongan UKT',
        description: 'Program bantuan keringanan UKT mulai 50% hingga 100% bagi talenta digital dan mahasiswa berprestasi.',
    },
];

export default function Admission({ departments = [], feeGroups = [], faqs = [] }) {
    const { university_profile } = usePage().props;
    const universityName = university_profile?.university_name || 'Universitas Nusantara Digital';
    const pmbDescription =
        university_profile?.pmb_description ||
        'Informasi lengkap penerimaan mahasiswa baru jalur reguler, prestasi, dan beasiswa.';

    const scheduleLines = String(
        university_profile?.pmb_schedule ||
            'Gelombang 1: Januari–Maret | Gelombang 2: April–Juni | Gelombang 3: Juli–Agustus',
    )
        .split(/\r?\n|\s*\|\s*/)
        .map((item) => item.trim())
        .filter(Boolean);

    const requirementLines = String(
        university_profile?.pmb_requirements ||
            'Fotokopi ijazah/SKL terlegalisir, rapor semester 1–5, KTP/KK, dan pas foto terbaru.',
    )
        .split(/\r?\n/)
        .map((item) => item.replace(/^\d+\.\s*/, '').trim())
        .filter(Boolean);

    const whatsappClean = String(university_profile?.whatsapp || '').replace(/\D/g, '');
    const whatsappHref = whatsappClean ? `https://wa.me/${whatsappClean}` : null;

    return (
        <PublicLayout>
            <Head title={`Informasi PMB — ${universityName}`} />

            <PublicPageBanner
                badge="Admisi Mahasiswa Baru"
                title="Informasi Penerimaan Mahasiswa Baru (PMB)"
                description={pmbDescription}
                breadcrumbs={[{ label: 'Info PMB' }]}
            />

            {/* Jalur Masuk & Alur */}
            <section className="bg-white py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="max-w-2xl">
                        <span className="inline-flex rounded-full bg-navy-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy-800">
                            Jalur Penerimaan
                        </span>
                        <h2 className="mt-3 font-display text-2xl font-bold text-navy-950 sm:text-3xl">
                            Pilihan Jalur Masuk &amp; Beasiswa
                        </h2>
                    </div>

                    <div className="mt-8 grid gap-6 md:grid-cols-3">
                        {ADMISSION_TRACKS.map((track) => (
                            <div
                                key={track.title}
                                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6"
                            >
                                <span className="inline-flex items-center gap-1 rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-gold-900">
                                    <Award className="h-3.5 w-3.5 text-gold-600" />
                                    {track.badge}
                                </span>
                                <h3 className="mt-4 text-lg font-bold text-navy-950">
                                    {track.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                    {track.description}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Alur Pendaftaran */}
                    <div className="mt-14 border-t border-slate-200 pt-12">
                        <h2 className="font-display text-2xl font-bold text-navy-950">
                            Alur Pendaftaran Calon Mahasiswa
                        </h2>
                        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {ADMISSION_STEPS.map((item) => (
                                <div
                                    key={item.step}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                >
                                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-xs font-extrabold text-gold-300">
                                        {item.step}
                                    </span>
                                    <h3 className="mt-4 text-sm font-bold text-navy-950">
                                        {item.title}
                                    </h3>
                                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                        {item.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Jadwal Gelombang, Syarat Berkas & Informasi UKT */}
            <section className="bg-background py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-8 lg:grid-cols-12">
                        <div className="space-y-6 lg:col-span-6">
                            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                                <div className="flex items-center gap-2.5 text-navy-900">
                                    <CalendarCheck className="h-5 w-5 text-gold-600" />
                                    <h3 className="text-lg font-bold">Jadwal Gelombang Penerimaan</h3>
                                </div>
                                <ul className="mt-4 space-y-2.5">
                                    {scheduleLines.map((line) => (
                                        <li
                                            key={line}
                                            className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-navy-900"
                                        >
                                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold-500" />
                                            <span>{line}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                                <div className="flex items-center gap-2.5 text-navy-900">
                                    <FileCheck2 className="h-5 w-5 text-gold-600" />
                                    <h3 className="text-lg font-bold">Syarat Berkas Pendaftaran</h3>
                                </div>
                                <ul className="mt-4 space-y-3">
                                    {requirementLines.map((req) => (
                                        <li
                                            key={req}
                                            className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-600"
                                        >
                                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                            <span>{req}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        <div className="space-y-6 lg:col-span-6">
                            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                                <h3 className="text-lg font-bold text-navy-950">
                                    Transparansi Golongan UKT per Semester
                                </h3>
                                <p className="mt-1 text-sm text-slate-500">
                                    Besaran Uang Kuliah Tunggal (UKT) ditetapkan berdasarkan golongan dan dapat dibayarkan lunas atau cicilan bertahap.
                                </p>

                                {feeGroups.length > 0 ? (
                                    <div className="mt-5 grid grid-cols-2 gap-3">
                                        {feeGroups.map((fg) => (
                                            <div
                                                key={fg.id}
                                                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                                            >
                                                <p className="text-xs font-semibold text-slate-500">
                                                    Golongan UKT {fg.group}
                                                </p>
                                                <p className="mt-1 font-display text-lg font-extrabold text-navy-950">
                                                    {formatRupiah(fg.amount)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="mt-4 text-sm text-slate-500">
                                        Informasi rincian UKT tersedia melalui layanan admisi kampus.
                                    </p>
                                )}
                            </div>

                            {/* CTA Hubungi Admisi */}
                            <div className="rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-7 text-white shadow-xl">
                                <h3 className="font-display text-xl font-bold">
                                    Butuh Konsultasi Jurusan atau Pendaftaran?
                                </h3>
                                <p className="mt-2 text-sm text-navy-200">
                                    Tim Layanan PMB kami siap membantu informasi program studi ({departments.length} Prodi aktif), jadwal seleksi, dan jalur beasiswa.
                                </p>

                                <div className="mt-5 flex flex-wrap gap-3">
                                    {whatsappHref && (
                                        <a
                                            href={whatsappHref}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-400"
                                        >
                                            <MessageCircle className="h-4 w-4" />
                                            <span>Chat WhatsApp PMB</span>
                                        </a>
                                    )}
                                    <Link
                                        href={route('public.contact')}
                                        className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-4 py-3 text-sm font-bold text-navy-950 transition hover:bg-gold-400"
                                    >
                                        <MessageSquare className="h-4 w-4" />
                                        <span>Kirim Pesan ke Admisi</span>
                                    </Link>
                                    <Link
                                        href={route('public.programs.index')}
                                        className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                                    >
                                        <GraduationCap className="h-4 w-4" />
                                        <span>Lihat Daftar Prodi</span>
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ PMB */}
            {faqs.length > 0 && (
                <section className="border-t border-slate-200 bg-white py-16">
                    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                        <h2 className="text-center font-display text-2xl font-bold text-navy-950">
                            Tanya Jawab Seputar PMB &amp; UKT
                        </h2>
                        <div className="mt-8">
                            <FaqAccordion faqs={faqs} />
                        </div>
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
