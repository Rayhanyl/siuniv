import ApplicationLogo from '@/Components/ApplicationLogo';
import { BRAND } from '@/lib/brand';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Home } from 'lucide-react';

export default function ErrorPageView({ code, title, description }) {
    const user = usePage().props.auth?.user;

    return (
        <>
            <Head title={`${code} - ${title}`} />
            <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
                <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-navy-950/5 sm:p-10">
                    <div className="flex justify-center">
                        <ApplicationLogo markClassName="h-12 w-12" />
                    </div>

                    <span className="mt-6 inline-flex rounded-full bg-gold-100 px-3.5 py-1 text-xs font-extrabold tracking-wider text-gold-800">
                        KODE {code}
                    </span>

                    <h1 className="mt-4 font-display text-2xl font-bold text-navy-950 sm:text-3xl">
                        {title}
                    </h1>

                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        {description}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 transition hover:bg-slate-50"
                        >
                            <Home className="h-4 w-4" />
                            <span>Beranda</span>
                        </Link>
                        {user && (
                            <Link
                                href={route('dashboard')}
                                className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                <span>Kembali ke Dasbor</span>
                            </Link>
                        )}
                    </div>

                    <p className="mt-8 text-xs text-slate-400">
                        {BRAND.name} &bull; {BRAND.subtitle}
                    </p>
                </div>
            </div>
        </>
    );
}
