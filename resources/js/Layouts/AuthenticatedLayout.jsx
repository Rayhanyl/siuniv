import { DashboardSkeleton } from '@/Components/shared/PageSkeletons';
import { Toaster } from '@/Components/ui/sonner';
import { useInertiaLoading } from '@/hooks/useInertiaLoading';
import AppSidebar from '@/Layouts/Partials/AppSidebar';
import AppTopbar from '@/Layouts/Partials/AppTopbar';
import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function AuthenticatedLayout({ header, skeleton, children }) {
    const { auth, university_profile, academic_year, flash_message } = usePage().props;
    const user = auth?.user;
    const isNavigating = useInertiaLoading();
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        if (!flash_message?.message) {
            return;
        }

        if (flash_message.type === 'error') {
            toast.error(flash_message.message);
        } else if (flash_message.type === 'warning') {
            toast.warning(flash_message.message);
        } else {
            toast.success(flash_message.message);
        }
    }, [flash_message?.type, flash_message?.message]);

    return (
        <div className="flex min-h-screen bg-background text-foreground">
            <AppSidebar
                user={user}
                universityProfile={university_profile}
                mobileOpen={mobileOpen}
                onCloseMobile={() => setMobileOpen(false)}
            />

            <div className="flex min-w-0 flex-1 flex-col">
                <AppTopbar
                    user={user}
                    academicYear={academic_year}
                    header={header}
                    onOpenMobile={() => setMobileOpen(true)}
                />

                <main className="flex-1">
                    {isNavigating ? (skeleton ?? <DashboardSkeleton />) : children}
                </main>
            </div>

            <Toaster position="top-right" richColors />
        </div>
    );
}
