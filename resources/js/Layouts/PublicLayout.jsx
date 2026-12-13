import { LandingSkeleton } from '@/Components/shared/PageSkeletons';
import { Toaster } from '@/Components/ui/sonner';
import { useInertiaLoading } from '@/hooks/useInertiaLoading';
import PublicFooter from '@/Layouts/Partials/PublicFooter';
import PublicNavbar from '@/Layouts/Partials/PublicNavbar';
import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';

export default function PublicLayout({ skeleton, children }) {
    const { auth, university_profile, academic_year, flash_message } = usePage().props;
    const user = auth?.user;
    const isNavigating = useInertiaLoading();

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
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <PublicNavbar
                user={user}
                universityProfile={university_profile}
                academicYear={academic_year}
            />
            <main className="flex-1">
                {isNavigating ? (skeleton ?? <LandingSkeleton />) : children}
            </main>
            <PublicFooter universityProfile={university_profile} />
            <Toaster position="top-right" richColors />
        </div>
    );
}
