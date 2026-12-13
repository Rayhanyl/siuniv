import { BRAND } from '@/lib/brand';
import { storageUrl } from '@/lib/formatters';
import {
    ArrowDown,
    Award,
    BookOpen,
    CheckCircle2,
    CreditCard,
    GraduationCap,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';

const HIGHLIGHTS = [
    {
        icon: GraduationCap,
        title: 'Kurikulum Berbasis Industri',
        detail: 'Terstruktur per semester dengan dosen praktisi & akademisi',
    },
    {
        icon: CreditCard,
        title: 'Skema UKT & Cicilan Fleksibel',
        detail: 'Transparan, terpantau daring, dan terintegrasi ke KRS & KHS',
    },
    {
        icon: ShieldCheck,
        title: 'Layanan Akademik Satu Pintu',
        detail: 'KRS, presensi, jadwal bebas bentrok, hingga transkrip digital',
    },
];

export default function HeroSection({ user, universityProfile, academicYear, stats }) {
    const universityName = universityProfile?.university_name || 'Universitas Nusantara Digital';
    const accreditation = universityProfile?.accreditation || 'Akreditasi Institusi Unggul';
    const tagline = universityProfile?.tagline || BRAND.description;
    const heroImageUrl = storageUrl(universityProfile?.hero_image);

    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-navy-950 via-navy-900 to-navy-800 pb-24 pt-14 text-white lg:pb-32 lg:pt-20">
            {/* Dekorasi Cahaya & Pola Latar */}
            <div
                className="pointer-events-none absolute left-1/2 top-0 h-[440px] w-[760px] -translate-x-1/2 rounded-full bg-gold-500/10 blur-3xl"
                aria-hidden="true"
            />
            <div
                className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-navy-400/15 blur-3xl"
                aria-hidden="true"
            />

            <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                {/* Kolom Kiri: Identitas Kampus & CTA */}
                <div className="lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/35 bg-gold-500/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-gold-300">
                            <Award className="h-3.5 w-3.5" />
                            <span>{accreditation}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-navy-100">
                            <Sparkles className="h-3.5 w-3.5 text-gold-300" />
                            <span>Portal {BRAND.name}</span>
                        </span>
                    </div>

                    <h1 className="mt-6 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-[3.2rem]">
                        Membangun Generasi Unggul di{' '}
                        <span className="text-gold-400">{universityName}</span>
                    </h1>

                    <p className="mt-5 max-w-2xl text-base leading-relaxed text-navy-200 sm:text-lg">
                        {tagline}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-3.5">
                        <a
                            href="#program-studi"
                            className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-6 py-3.5 text-sm font-bold text-navy-950 shadow-lg shadow-gold-500/20 transition hover:bg-gold-400"
                        >
                            <BookOpen className="h-4 w-4" />
                            <span>Jelajahi Fakultas &amp; Prodi</span>
                            <ArrowDown className="h-4 w-4" />
                        </a>
                    </div>

                    <div className="mt-10 grid grid-cols-1 gap-5 border-t border-white/10 pt-8 sm:grid-cols-3">
                        {HIGHLIGHTS.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div key={item.title} className="flex items-start gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold-400/25 bg-white/5 text-gold-300">
                                        <Icon className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-white">
                                            {item.title}
                                        </p>
                                        <p className="mt-0.5 text-xs leading-relaxed text-navy-200">
                                            {item.detail}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Kolom Kanan: Visual Kampus & Ringkasan Layanan Akademik */}
                <div className="lg:col-span-5">
                    <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] shadow-2xl backdrop-blur-md">
                        {heroImageUrl && (
                            <div className="relative h-48 w-full overflow-hidden border-b border-white/10">
                                <img
                                    src={heroImageUrl}
                                    alt={universityName}
                                    className="h-full w-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent" />
                                <span className="absolute bottom-3 left-4 rounded-full bg-navy-950/80 px-3 py-1 text-xs font-semibold text-gold-300 backdrop-blur">
                                    Kampus Terpadu &amp; Inovasi Digital
                                </span>
                            </div>
                        )}

                        <div className="p-5 sm:p-6">
                            <div className="flex items-center justify-between border-b border-white/10 pb-4">
                                <div>
                                    <p className="text-xs font-medium text-navy-200">
                                        Tahun Akademik Berjalan
                                    </p>
                                    <p className="mt-0.5 text-base font-bold text-white">
                                        {academicYear
                                            ? `${academicYear.name} • Semester ${academicYear.semester}`
                                            : '2026/2027 • Semester Ganjil'}
                                    </p>
                                </div>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                    {academicYear?.is_krs_open ? 'Masa KRS Dibuka' : 'Portal Aktif'}
                                </span>
                            </div>

                            <div className="mt-5 space-y-3">
                                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-navy-950/60 p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-500/15 text-gold-300">
                                            <GraduationCap className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-navy-200">
                                                Pilihan Program Studi
                                            </p>
                                            <p className="text-sm font-bold text-white">
                                                {stats?.departments ?? 0} Prodi di {stats?.faculties ?? 0} Fakultas
                                            </p>
                                        </div>
                                    </div>
                                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                                </div>

                                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-navy-950/60 p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-500/25 text-navy-200">
                                            <CreditCard className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-navy-200">
                                                Fleksibilitas UKT
                                            </p>
                                            <p className="text-sm font-bold text-white">
                                                Lunas atau Cicilan Bertahap
                                            </p>
                                        </div>
                                    </div>
                                    <span className="rounded-md bg-gold-500/20 px-2.5 py-1 text-xs font-semibold text-gold-300">
                                        Midtrans &amp; Loket
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-3 pt-1">
                                    <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                                        <p className="text-xs text-navy-200">Layanan KRS</p>
                                        <p className="mt-1 text-sm font-bold text-gold-300">
                                            Validasi Jadwal Presisi
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                                        <p className="text-xs text-navy-200">Pelaporan KHS</p>
                                        <p className="mt-1 text-sm font-bold text-white">
                                            IPS &amp; IPK Otomatis
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
