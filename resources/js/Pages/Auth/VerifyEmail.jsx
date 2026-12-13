import PrimaryButton from '@/Components/PrimaryButton';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { MailCheck } from 'lucide-react';

export default function VerifyEmail({ status }) {
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();

        post(route('verification.send'));
    };

    return (
        <GuestLayout
            title="Verifikasi Email"
            subtitle="Silakan verifikasi alamat email Anda melalui tautan yang kami kirimkan."
        >
            <Head title="Verifikasi Email" />

            <div className="mb-4 text-sm leading-relaxed text-slate-600">
                Sebelum melanjutkan, mohon periksa kotak masuk email Anda dan
                klik tautan verifikasi yang telah dikirim. Jika belum menerima
                email, Anda dapat mengirim ulang tautan verifikasi di bawah ini.
            </div>

            {status === 'verification-link-sent' && (
                <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                    Tautan verifikasi baru telah dikirim ke alamat email Anda.
                </div>
            )}

            <form onSubmit={submit} className="space-y-4">
                <PrimaryButton className="w-full py-3" disabled={processing}>
                    <MailCheck className="h-4 w-4" />
                    <span>Kirim Ulang Email Verifikasi</span>
                </PrimaryButton>

                <div className="text-center">
                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="text-sm font-semibold text-slate-600 underline transition hover:text-navy-900"
                    >
                        Keluar
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
