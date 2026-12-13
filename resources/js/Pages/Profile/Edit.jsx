import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ProfileSummaryCard from '@/Pages/Profile/Partials/ProfileSummaryCard';
import UpdatePasswordForm from '@/Pages/Profile/Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from '@/Pages/Profile/Partials/UpdateProfileInformationForm';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

export default function Edit({ mustVerifyEmail, emailVerified = true, status, identity = null }) {
    const user = usePage().props.auth.user;

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-lg font-bold leading-tight text-navy-950 sm:text-xl">
                        Profil Akun &amp; Keamanan
                    </h2>
                    <p className="hidden text-xs text-slate-500 sm:block">
                        Kelola identitas tampilan, foto profil, dan kata sandi akun portal Anda
                    </p>
                </div>
            }
            skeleton={<FormSkeleton fields={4} />}
        >
            <Head title="Profil Akun" />

            <div className="py-7">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between">
                        <Link
                            href={route('dashboard')}
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-navy-900 shadow-sm transition hover:border-gold-400 hover:bg-slate-50"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            <span>Kembali ke Dasbor</span>
                        </Link>
                    </div>

                    <div className="grid items-start gap-6 lg:grid-cols-12">
                        <div className="lg:col-span-4">
                            <ProfileSummaryCard
                                user={user}
                                identity={identity}
                                emailVerified={emailVerified}
                            />
                        </div>

                        <div className="space-y-6 lg:col-span-8">
                            <UpdateProfileInformationForm
                                mustVerifyEmail={mustVerifyEmail}
                                emailVerified={emailVerified}
                                status={status}
                            />

                            <UpdatePasswordForm />
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
