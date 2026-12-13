import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { KeyRound } from 'lucide-react';

export default function ForceChangePassword() {
    const { data, setData, put, processing, errors, reset } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();

        put(route('password.force-change.update'), {
            onFinish: () => reset('current_password', 'password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout
            title="Wajib Ganti Kata Sandi Awal"
            subtitle="Demi keamanan akun, silakan ganti kata sandi awal Anda sebelum mengakses fitur akademik."
        >
            <Head title="Ganti Kata Sandi Awal" />

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <InputLabel
                        htmlFor="current_password"
                        value="Kata Sandi Awal / Saat Ini"
                    />
                    <TextInput
                        id="current_password"
                        type="password"
                        value={data.current_password}
                        className="mt-1.5 block w-full"
                        autoComplete="current-password"
                        isFocused={true}
                        onChange={(e) =>
                            setData('current_password', e.target.value)
                        }
                    />
                    <InputError
                        message={errors.current_password}
                        className="mt-2"
                    />
                </div>

                <div>
                    <InputLabel htmlFor="password" value="Kata Sandi Baru" />
                    <TextInput
                        id="password"
                        type="password"
                        value={data.password}
                        className="mt-1.5 block w-full"
                        autoComplete="new-password"
                        onChange={(e) => setData('password', e.target.value)}
                    />
                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div>
                    <InputLabel
                        htmlFor="password_confirmation"
                        value="Konfirmasi Kata Sandi Baru"
                    />
                    <TextInput
                        id="password_confirmation"
                        type="password"
                        value={data.password_confirmation}
                        className="mt-1.5 block w-full"
                        autoComplete="new-password"
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                    />
                    <InputError
                        message={errors.password_confirmation}
                        className="mt-2"
                    />
                </div>

                <PrimaryButton className="w-full py-3" disabled={processing}>
                    <KeyRound className="h-4 w-4" />
                    <span>Simpan &amp; Lanjutkan</span>
                </PrimaryButton>

                <div className="text-center">
                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="text-xs font-semibold text-slate-500 underline hover:text-navy-900"
                    >
                        Keluar dari sesi ini
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
