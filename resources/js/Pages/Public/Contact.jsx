import InputError from '@/Components/InputError';
import PublicLayout from '@/Layouts/PublicLayout';
import { isValidGoogleMapsEmbedUrl } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import FaqAccordion from '@/Pages/Public/Partials/FaqAccordion';
import PublicPageBanner from '@/Pages/Public/Partials/PublicPageBanner';
import { Head, useForm, usePage } from '@inertiajs/react';
import {
    Clock,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    Send,
} from 'lucide-react';

export default function Contact({ faqs = [] }) {
    const { university_profile } = usePage().props;
    const universityName = university_profile?.university_name || 'Universitas Nusantara Digital';
    const hasMaps = isValidGoogleMapsEmbedUrl(university_profile?.maps_embed_url);
    const whatsappClean = String(university_profile?.whatsapp || '').replace(/\D/g, '');
    const whatsappHref = whatsappClean ? `https://wa.me/${whatsappClean}` : null;

    const { data, setData, post, processing, errors, reset, setError, clearErrors } = useForm({
        website: '',
        name: '',
        email: '',
        subject: '',
        message: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        clearErrors();

        let hasClientError = false;
        if (data.name.trim().length < 2) {
            setError('name', 'Nama lengkap minimal 2 karakter.');
            hasClientError = true;
        }
        if (!data.email.trim()) {
            setError('email', 'Alamat email wajib diisi.');
            hasClientError = true;
        }
        if (data.subject.trim().length < 3) {
            setError('subject', 'Subjek pesan minimal 3 karakter.');
            hasClientError = true;
        }
        if (data.message.trim().length < 10) {
            setError('message', 'Isi pesan minimal 10 karakter.');
            hasClientError = true;
        }

        if (hasClientError) {
            return;
        }

        post(route('public.contact.store'), {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    return (
        <PublicLayout>
            <Head title={`Kontak & FAQ — ${universityName}`} />

            <PublicPageBanner
                badge="Layanan Informasi"
                title="Hubungi Kami & Pusat Bantuan"
                description="Sampaikan pertanyaan seputar penerimaan mahasiswa baru, program studi, administrasi UKT, atau layanan akademik kampus."
                breadcrumbs={[{ label: 'Kontak' }]}
            />

            <section className="py-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-10 lg:grid-cols-12">
                        {/* Kolom Kiri: Info Kontak & Peta */}
                        <div className="space-y-6 lg:col-span-5">
                            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                                <h2 className="font-display text-xl font-bold text-navy-950">
                                    Informasi Kontak Kampus
                                </h2>
                                <ul className="mt-5 space-y-4 text-sm text-slate-600">
                                    <li className="flex items-start gap-3">
                                        <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
                                        <div>
                                            <p className="font-bold text-navy-950">Alamat Kampus</p>
                                            <p>
                                                {university_profile?.address ||
                                                    'Jl. Pendidikan Raya No. 10, Jakarta Selatan'}
                                            </p>
                                        </div>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
                                        <div>
                                            <p className="font-bold text-navy-950">Telepon</p>
                                            <p>{university_profile?.phone || '(021) 555-0192'}</p>
                                        </div>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
                                        <div>
                                            <p className="font-bold text-navy-950">Email Resmi</p>
                                            <p>{university_profile?.email || 'admisi@akadema.ac.id'}</p>
                                        </div>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
                                        <div>
                                            <p className="font-bold text-navy-950">Jam Layanan</p>
                                            <p>
                                                {university_profile?.service_hours ||
                                                    'Senin–Jumat, 08.00–16.00 WIB'}
                                            </p>
                                        </div>
                                    </li>
                                </ul>

                                {whatsappHref && (
                                    <a
                                        href={whatsappHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
                                    >
                                        <MessageCircle className="h-4 w-4" />
                                        <span>Hubungi via WhatsApp</span>
                                    </a>
                                )}
                            </div>

                            {hasMaps && (
                                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                                    <iframe
                                        title={`Peta Lokasi ${universityName}`}
                                        src={university_profile.maps_embed_url}
                                        className="h-64 w-full border-0"
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                        sandbox="allow-scripts allow-same-origin"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Kolom Kanan: Form Hubungi Kami */}
                        <div className="lg:col-span-7">
                            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
                                <h2 className="font-display text-2xl font-bold text-navy-950">
                                    Kirim Pesan Langsung
                                </h2>
                                <p className="mt-1.5 text-sm text-slate-600">
                                    Pesan Anda akan tercatat langsung ke kotak masuk Admin layanan kampus.
                                </p>

                                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                                    {/* Honeypot anti-spam */}
                                    <div className="hidden" aria-hidden="true">
                                        <label htmlFor="website">Website</label>
                                        <input
                                            id="website"
                                            type="text"
                                            name="website"
                                            tabIndex={-1}
                                            autoComplete="off"
                                            value={data.website}
                                            onChange={(e) => setData('website', e.target.value)}
                                        />
                                    </div>

                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <div>
                                            <label
                                                htmlFor="contact-name"
                                                className="block text-sm font-semibold text-navy-950"
                                            >
                                                Nama Lengkap
                                            </label>
                                            <input
                                                id="contact-name"
                                                type="text"
                                                required
                                                value={data.name}
                                                onChange={(e) => {
                                                    setData('name', e.target.value);
                                                    clearErrors('name');
                                                }}
                                                placeholder="Contoh: Budi Santoso"
                                                className={cn(
                                                    'mt-1.5 w-full rounded-xl border-slate-200 text-sm focus:border-navy-800 focus:ring-navy-800',
                                                    errors.name && 'border-red-500',
                                                )}
                                            />
                                            <InputError message={errors.name} className="mt-1" />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="contact-email"
                                                className="block text-sm font-semibold text-navy-950"
                                            >
                                                Alamat Email
                                            </label>
                                            <input
                                                id="contact-email"
                                                type="email"
                                                required
                                                value={data.email}
                                                onChange={(e) => {
                                                    setData('email', e.target.value);
                                                    clearErrors('email');
                                                }}
                                                placeholder="nama@email.com"
                                                className={cn(
                                                    'mt-1.5 w-full rounded-xl border-slate-200 text-sm focus:border-navy-800 focus:ring-navy-800',
                                                    errors.email && 'border-red-500',
                                                )}
                                            />
                                            <InputError message={errors.email} className="mt-1" />
                                        </div>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="contact-subject"
                                            className="block text-sm font-semibold text-navy-950"
                                        >
                                            Subjek Pesan
                                        </label>
                                        <input
                                            id="contact-subject"
                                            type="text"
                                            required
                                            value={data.subject}
                                            onChange={(e) => {
                                                setData('subject', e.target.value);
                                                clearErrors('subject');
                                            }}
                                            placeholder="Misal: Informasi Pendaftaran Jalur Prestasi"
                                            className={cn(
                                                'mt-1.5 w-full rounded-xl border-slate-200 text-sm focus:border-navy-800 focus:ring-navy-800',
                                                errors.subject && 'border-red-500',
                                            )}
                                        />
                                        <InputError message={errors.subject} className="mt-1" />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="contact-message"
                                            className="block text-sm font-semibold text-navy-950"
                                        >
                                            Isi Pesan
                                        </label>
                                        <textarea
                                            id="contact-message"
                                            rows={5}
                                            required
                                            value={data.message}
                                            onChange={(e) => {
                                                setData('message', e.target.value);
                                                clearErrors('message');
                                            }}
                                            placeholder="Tuliskan pertanyaan atau kebutuhan informasi Anda secara jelas (minimal 10 karakter)..."
                                            className={cn(
                                                'mt-1.5 w-full rounded-xl border-slate-200 text-sm focus:border-navy-800 focus:ring-navy-800',
                                                errors.message && 'border-red-500',
                                            )}
                                        />
                                        <InputError message={errors.message} className="mt-1" />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-navy-800 disabled:opacity-60"
                                    >
                                        <Send className="h-4 w-4 text-gold-300" />
                                        <span>{processing ? 'Mengirim Pesan...' : 'Kirim Pesan'}</span>
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>

                    {/* Daftar FAQ Lengkap */}
                    {faqs.length > 0 && (
                        <div className="mt-16 border-t border-slate-200 pt-14">
                            <div className="mx-auto max-w-2xl text-center">
                                <h2 className="font-display text-2xl font-bold text-navy-950 sm:text-3xl">
                                    Pertanyaan Umum (FAQ)
                                </h2>
                                <p className="mt-2 text-sm text-slate-600">
                                    Temukan jawaban cepat sebelum mengirimkan pesan.
                                </p>
                            </div>
                            <div className="mx-auto mt-8 max-w-4xl">
                                <FaqAccordion faqs={faqs} />
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
