import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Mail, Send } from 'lucide-react';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('password.email'));
    };

    return (
        <GuestLayout
            title="Atur Ulang Kata Sandi"
            subtitle="Masukkan alamat email terdaftar untuk menerima tautan pemulihan kata sandi."
        >
            <Head title="Lupa Kata Sandi" />

            {status && (
                <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-5">
                <div>
                    <InputLabel htmlFor="email" value="Alamat Email" />
                    <div className="relative mt-1.5">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            placeholder="nama@kampus.ac.id"
                            className="block w-full pl-10"
                            isFocused={true}
                            onChange={(e) => setData('email', e.target.value)}
                        />
                    </div>
                    <InputError message={errors.email} className="mt-2" />
                </div>

                <PrimaryButton className="w-full py-3" disabled={processing}>
                    <Send className="h-4 w-4" />
                    <span>
                        {processing
                            ? 'Mengirim Tautan...'
                            : 'Kirim Tautan Reset Kata Sandi'}
                    </span>
                </PrimaryButton>

                <div className="text-center">
                    <Link
                        href={route('login')}
                        className="text-sm font-semibold text-navy-700 transition hover:text-gold-600"
                    >
                        Kembali ke halaman Masuk
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
