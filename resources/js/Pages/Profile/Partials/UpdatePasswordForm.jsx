import InputError from '@/Components/InputError';
import { cn } from '@/lib/utils';
import { useForm } from '@inertiajs/react';
import { CheckCircle2, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { useRef, useState } from 'react';

export default function UpdatePasswordForm() {
    const passwordInput = useRef();
    const currentPasswordInput = useRef();

    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const {
        data,
        setData,
        errors,
        clearErrors,
        put,
        reset,
        processing,
        recentlySuccessful,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const passwordTooShort = data.password.length > 0 && data.password.length < 8;
    const confirmationMismatch =
        data.password_confirmation.length > 0 &&
        data.password !== data.password_confirmation;

    const updatePassword = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (err) => {
                if (err.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }

                if (err.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <section className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
            <header className="flex items-start gap-3.5 border-b border-slate-100 pb-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-500/15 text-gold-700">
                    <KeyRound className="h-5 w-5" />
                </div>
                <div>
                    <h2 className="font-display text-lg font-bold text-navy-950">
                        Keamanan &amp; Kata Sandi
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-600">
                        Gunakan kata sandi minimal 8 karakter yang unik dan sulit ditebak.
                    </p>
                </div>
            </header>

            <form onSubmit={updatePassword} className="mt-6 space-y-5">
                <div>
                    <label
                        htmlFor="current_password"
                        className="block text-sm font-semibold text-navy-950"
                    >
                        Kata Sandi Saat Ini
                    </label>
                    <div className="relative mt-1.5">
                        <input
                            id="current_password"
                            ref={currentPasswordInput}
                            value={data.current_password}
                            onChange={(e) => {
                                clearErrors('current_password');
                                setData('current_password', e.target.value);
                            }}
                            type={showCurrent ? 'text' : 'password'}
                            autoComplete="current-password"
                            required
                            className={cn(
                                'w-full rounded-xl border-slate-200 pr-11 text-sm focus:border-navy-800 focus:ring-navy-800',
                                errors.current_password && 'border-red-500',
                            )}
                        />
                        <button
                            type="button"
                            onClick={() => setShowCurrent((prev) => !prev)}
                            aria-label={showCurrent ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy-900"
                        >
                            {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </div>
                    <InputError message={errors.current_password} className="mt-1.5" />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="password"
                            className="block text-sm font-semibold text-navy-950"
                        >
                            Kata Sandi Baru
                        </label>
                        <div className="relative mt-1.5">
                            <input
                                id="password"
                                ref={passwordInput}
                                value={data.password}
                                onChange={(e) => {
                                    clearErrors('password');
                                    setData('password', e.target.value);
                                }}
                                type={showNew ? 'text' : 'password'}
                                autoComplete="new-password"
                                required
                                className={cn(
                                    'w-full rounded-xl border-slate-200 pr-11 text-sm focus:border-navy-800 focus:ring-navy-800',
                                    (errors.password || passwordTooShort) && 'border-red-500',
                                )}
                            />
                            <button
                                type="button"
                                onClick={() => setShowNew((prev) => !prev)}
                                aria-label={showNew ? 'Sembunyikan kata sandi baru' : 'Tampilkan kata sandi baru'}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy-900"
                            >
                                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>
                        {passwordTooShort && !errors.password && (
                            <p className="mt-1.5 text-xs text-amber-700">
                                Kata sandi minimal 8 karakter.
                            </p>
                        )}
                        <InputError message={errors.password} className="mt-1.5" />
                    </div>

                    <div>
                        <label
                            htmlFor="password_confirmation"
                            className="block text-sm font-semibold text-navy-950"
                        >
                            Konfirmasi Kata Sandi Baru
                        </label>
                        <div className="relative mt-1.5">
                            <input
                                id="password_confirmation"
                                value={data.password_confirmation}
                                onChange={(e) => {
                                    clearErrors('password_confirmation');
                                    setData('password_confirmation', e.target.value);
                                }}
                                type={showConfirm ? 'text' : 'password'}
                                autoComplete="new-password"
                                required
                                className={cn(
                                    'w-full rounded-xl border-slate-200 pr-11 text-sm focus:border-navy-800 focus:ring-navy-800',
                                    (errors.password_confirmation || confirmationMismatch) && 'border-red-500',
                                )}
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirm((prev) => !prev)}
                                aria-label={
                                    showConfirm
                                        ? 'Sembunyikan konfirmasi kata sandi'
                                        : 'Tampilkan konfirmasi kata sandi'
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy-900"
                            >
                                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>
                        {confirmationMismatch && !errors.password_confirmation && (
                            <p className="mt-1.5 text-xs text-red-600">
                                Konfirmasi kata sandi belum cocok.
                            </p>
                        )}
                        <InputError message={errors.password_confirmation} className="mt-1.5" />
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                    <div className="text-xs text-slate-500">
                        {recentlySuccessful ? (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                                <CheckCircle2 className="h-4 w-4" />
                                Kata sandi berhasil diperbarui.
                            </span>
                        ) : (
                            <span>Disarankan mengganti kata sandi secara berkala.</span>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={processing || confirmationMismatch}
                        className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-navy-950 shadow-sm transition hover:bg-gold-400 disabled:opacity-60"
                    >
                        <ShieldCheck className="h-4 w-4" />
                        <span>{processing ? 'Memperbarui...' : 'Perbarui Kata Sandi'}</span>
                    </button>
                </div>
            </form>
        </section>
    );
}
