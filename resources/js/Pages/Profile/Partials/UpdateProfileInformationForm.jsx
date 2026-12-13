import InputError from '@/Components/InputError';
import { getInitials } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { Link, useForm, usePage } from '@inertiajs/react';
import { Camera, CheckCircle2, Mail, RotateCcw, Save, User } from 'lucide-react';
import { useEffect, useState } from 'react';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export default function UpdateProfileInformationForm({
    mustVerifyEmail,
    emailVerified = true,
    status,
}) {
    const user = usePage().props.auth.user;
    const [previewUrl, setPreviewUrl] = useState(user?.avatar || null);

    const {
        data,
        setData,
        post,
        errors,
        setError,
        clearErrors,
        processing,
        recentlySuccessful,
    } = useForm({
        _method: 'patch',
        name: user.name,
        email: user.email,
        avatar: null,
    });

    useEffect(() => {
        if (!data.avatar) {
            setPreviewUrl(user?.avatar || null);
        }
    }, [user?.avatar, data.avatar]);

    useEffect(() => {
        return () => {
            if (previewUrl && previewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const handleAvatarChange = (e) => {
        const file = e.target.files?.[0];
        clearErrors('avatar');

        if (!file) {
            setData('avatar', null);
            return;
        }

        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
            setError('avatar', 'Foto profil harus berformat JPG, PNG, atau WEBP.');
            e.target.value = '';
            return;
        }

        if (file.size > MAX_IMAGE_BYTES) {
            setError('avatar', 'Ukuran foto profil maksimal 2 MB.');
            e.target.value = '';
            return;
        }

        setData('avatar', file);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const resetAvatarSelection = () => {
        setData('avatar', null);
        setPreviewUrl(user?.avatar || null);
        clearErrors('avatar');
    };

    const submit = (e) => {
        e.preventDefault();

        post(route('profile.update'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setData('avatar', null);
            },
        });
    };

    return (
        <section className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
            <header className="flex items-start gap-3.5 border-b border-slate-100 pb-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                    <User className="h-5 w-5" />
                </div>
                <div>
                    <h2 className="font-display text-lg font-bold text-navy-950">
                        Informasi Profil Akun
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-600">
                        Perbarui nama tampilan, alamat email aktif, dan foto profil Anda di portal.
                    </p>
                </div>
            </header>

            <form onSubmit={submit} className="mt-6 space-y-6">
                {/* Unggah Avatar */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white bg-navy-900 text-lg font-extrabold text-gold-300 shadow-md">
                            {previewUrl ? (
                                <img
                                    src={previewUrl}
                                    alt={user.name}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                getInitials(user.name)
                            )}
                        </div>

                        <div className="flex-1">
                            <p className="text-sm font-bold text-navy-950">Foto Profil</p>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Format JPG, PNG, atau WEBP dengan ukuran maksimal 2 MB.
                            </p>

                            <div className="mt-3 flex flex-wrap items-center gap-2.5">
                                <label
                                    htmlFor="avatar"
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-navy-900 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-navy-800"
                                >
                                    <Camera className="h-3.5 w-3.5 text-gold-300" />
                                    <span>Pilih Foto Baru</span>
                                    <input
                                        id="avatar"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleAvatarChange}
                                        className="sr-only"
                                    />
                                </label>

                                {data.avatar && (
                                    <button
                                        type="button"
                                        onClick={resetAvatarSelection}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                    >
                                        <RotateCcw className="h-3.5 w-3.5" />
                                        <span>Batal Ganti</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                    <InputError className="mt-2.5" message={errors.avatar} />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="name"
                            className="block text-sm font-semibold text-navy-950"
                        >
                            Nama Lengkap
                        </label>
                        <div className="relative mt-1.5">
                            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                id="name"
                                type="text"
                                value={data.name}
                                onChange={(e) => {
                                    clearErrors('name');
                                    setData('name', e.target.value);
                                }}
                                required
                                autoComplete="name"
                                className={cn(
                                    'w-full rounded-xl border-slate-200 pl-10 text-sm focus:border-navy-800 focus:ring-navy-800',
                                    errors.name && 'border-red-500',
                                )}
                            />
                        </div>
                        <InputError className="mt-1.5" message={errors.name} />
                    </div>

                    <div>
                        <label
                            htmlFor="email"
                            className="block text-sm font-semibold text-navy-950"
                        >
                            Alamat Email
                        </label>
                        <div className="relative mt-1.5">
                            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => {
                                    clearErrors('email');
                                    setData('email', e.target.value);
                                }}
                                required
                                autoComplete="username"
                                className={cn(
                                    'w-full rounded-xl border-slate-200 pl-10 text-sm focus:border-navy-800 focus:ring-navy-800',
                                    errors.email && 'border-red-500',
                                )}
                            />
                        </div>
                        <InputError className="mt-1.5" message={errors.email} />
                    </div>
                </div>

                {mustVerifyEmail && !emailVerified && (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                        <p>
                            Alamat email Anda belum terverifikasi.{' '}
                            <Link
                                href={route('verification.send')}
                                method="post"
                                as="button"
                                className="font-bold underline hover:text-navy-900 focus:outline-none"
                            >
                                Kirim ulang tautan verifikasi.
                            </Link>
                        </p>

                        {status === 'verification-link-sent' && (
                            <p className="mt-2 font-semibold text-emerald-700">
                                Tautan verifikasi baru telah dikirim ke email Anda.
                            </p>
                        )}
                    </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                    <div className="text-xs text-slate-500">
                        {recentlySuccessful ? (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                                <CheckCircle2 className="h-4 w-4" />
                                Perubahan profil berhasil disimpan.
                            </span>
                        ) : (
                            <span>Pastikan email aktif untuk keperluan reset kata sandi.</span>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-navy-800 disabled:opacity-60"
                    >
                        <Save className="h-4 w-4 text-gold-300" />
                        <span>{processing ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                    </button>
                </div>
            </form>
        </section>
    );
}
