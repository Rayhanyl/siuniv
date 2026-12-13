import { BRAND } from '@/lib/brand';
import FeaturesSection from '@/Pages/Landing/Partials/FeaturesSection';
import HeroSection from '@/Pages/Landing/Partials/HeroSection';
import LandingNavbar from '@/Pages/Landing/Partials/LandingNavbar';
import WorkflowFooter from '@/Pages/Landing/Partials/WorkflowFooter';
import { Head } from '@inertiajs/react';

export default function Welcome({ auth }) {
    const user = auth?.user;

    return (
        <>
            <Head title={`${BRAND.name} — ${BRAND.subtitle}`} />
            <div className="min-h-screen bg-background text-foreground">
                <LandingNavbar user={user} />
                <main>
                    <HeroSection user={user} />
                    <FeaturesSection />
                    <WorkflowFooter user={user} />
                </main>
            </div>
        </>
    );
}
