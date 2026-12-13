import ApplicationLogo from '@/Components/ApplicationLogo';
import { BRAND } from '@/lib/brand';
import { isSafeHttpsUrl, storageUrl } from '@/lib/formatters';
import { Link } from '@inertiajs/react';
import {
    Award,
    Clock,
    Globe,
    Instagram,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    Youtube,
} from 'lucide-react';

export default function PublicFooter({ universityProfile }) {
    const universityName = universityProfile?.university_name || BRAND.name;
    const tagline = universityProfile?.tagline || BRAND.tagline;
    const accreditation = universityProfile?.accreditation || 'Terakreditasi Institusi';
    const logoUrl = storageUrl(universityProfile?.logo);

    const socialLinks = [
        {
            label: 'Instagram',
            url: universityProfile?.instagram_url,
            icon: Instagram,
        },
        {
            label: 'YouTube',
            url: universityProfile?.youtube_url,
            icon: Youtube,
        },
        {
            label: 'Website',
            url: universityProfile?.website_url,
            icon: Globe,
        },
    ].filter((item) => isSafeHttpsUrl(item.url));

    const whatsappClean = String(universityProfile?.whatsapp || '').replace(/\D/g, '');
    const whatsappHref = whatsappClean ? `https://wa.me/${whatsappClean}` : null;

    return (
        <footer className="border-t border-white/10 bg-navy-950 text-white">
            <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
                    {/* Kolom 1: Identitas Kampus */}
                    <div className="lg:col-span-4">
                        <Link href={route('public.home')} className="inline-flex items-center gap-3">
                            {logoUrl ? (
                                <img
                                    src={logoUrl}
                                    alt={universityName}
                                    className="h-10 w-10 rounded-lg border border-gold-400/30 bg-white object-contain p-0.5"
                                />
                            ) : (
                                <ApplicationLogo inverted markClassName="h-10 w-10" />
                            )}
                            <div>
                                <p className="text-base font-extrabold tracking-tight text-white">
                                    {universityName}
                                </p>
                                <p className="text-xs font-medium text-gold-300">
                                    {BRAND.name} &bull; {BRAND.subtitle}
                                </p>
                            </div>
                        </Link>

                        <p className="mt-4 text-sm leading-relaxed text-navy-200">
                            {tagline}
                        </p>

                        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-500/10 px-3 py-1 text-xs font-semibold text-gold-300">
                            <Award className="h-3.5 w-3.5" />
                            <span>{accreditation}</span>
                        </div>

                        {socialLinks.length > 0 && (
                            <div className="mt-5 flex items-center gap-2.5">
                                {socialLinks.map((social) => {
                                    const Icon = social.icon;
                                    return (
                                        <a
                                            key={social.label}
                                            href={social.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={social.label}
                                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-navy-200 transition hover:border-gold-400/50 hover:bg-gold-500/15 hover:text-gold-300"
                                        >
                                            <Icon className="h-4 w-4" />
                                        </a>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Kolom 2: Navigasi Kampus */}
                    <div className="lg:col-span-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-gold-300">
                            Informasi Kampus
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm text-navy-200">
                            <li>
                                <Link href={route('public.home')} className="transition hover:text-white">
                                    Beranda
                                </Link>
                            </li>
                            <li>
                                <Link href={route('public.about')} className="transition hover:text-white">
                                    Tentang Kami
                                </Link>
                            </li>
                            <li>
                                <Link href={route('public.programs.index')} className="transition hover:text-white">
                                    Fakultas &amp; Prodi
                                </Link>
                            </li>
                            <li>
                                <Link href={route('public.admission')} className="transition hover:text-white">
                                    Informasi PMB
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Kolom 3: Portal & Layanan */}
                    <div className="lg:col-span-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-gold-300">
                            Portal &amp; Berita
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm text-navy-200">
                            <li>
                                <Link href={route('public.articles.index')} className="transition hover:text-white">
                                    Artikel &amp; Pengumuman
                                </Link>
                            </li>
                            <li>
                                <Link href={route('public.contact')} className="transition hover:text-white">
                                    Kontak &amp; FAQ
                                </Link>
                            </li>
                            <li>
                                <Link href={route('login')} className="transition hover:text-white">
                                    Masuk Portal SIAKAD
                                </Link>
                            </li>
                            <li>
                                <Link href={route('password.request')} className="transition hover:text-white">
                                    Lupa Kata Sandi
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Kolom 4: Kontak & Lokasi */}
                    <div className="lg:col-span-4">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-gold-300">
                            Layanan &amp; Kontak Resmi
                        </h3>
                        <ul className="mt-4 space-y-3 text-sm text-navy-200">
                            <li className="flex items-start gap-2.5">
                                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                                <span>
                                    {universityProfile?.address || 'Jl. Pendidikan Raya No. 10, Jakarta Selatan'}
                                </span>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <Phone className="h-4 w-4 shrink-0 text-gold-400" />
                                <span>{universityProfile?.phone || '(021) 555-0192'}</span>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <Mail className="h-4 w-4 shrink-0 text-gold-400" />
                                <span>{universityProfile?.email || 'admisi@akadema.ac.id'}</span>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <Clock className="h-4 w-4 shrink-0 text-gold-400" />
                                <span>{universityProfile?.service_hours || 'Senin–Jumat, 08.00–16.00 WIB'}</span>
                            </li>
                            {whatsappHref && (
                                <li className="pt-1">
                                    <a
                                        href={whatsappHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                                    >
                                        <MessageCircle className="h-3.5 w-3.5" />
                                        <span>Chat WhatsApp Admisi</span>
                                    </a>
                                </li>
                            )}
                        </ul>
                    </div>
                </div>

                <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-navy-300 sm:flex-row">
                    <p>
                        &copy; {BRAND.copyrightYear} {universityName}. Didukung oleh {BRAND.name}.
                    </p>
                    <p>
                        Sistem Informasi Akademik &amp; Layanan Publik Terpadu
                    </p>
                </div>
            </div>
        </footer>
    );
}
