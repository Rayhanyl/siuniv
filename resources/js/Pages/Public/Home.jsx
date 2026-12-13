import PublicLayout from '@/Layouts/PublicLayout';
import { BRAND } from '@/lib/brand';
import ArticleSection from '@/Pages/Public/Partials/ArticleSection';
import CampusLifeSection from '@/Pages/Public/Partials/CampusLifeSection';
import FacultySection from '@/Pages/Public/Partials/FacultySection';
import HeroSection from '@/Pages/Public/Partials/HeroSection';
import PmbBannerSection from '@/Pages/Public/Partials/PmbBannerSection';
import RectorProfileSection from '@/Pages/Public/Partials/RectorProfileSection';
import StatsSection from '@/Pages/Public/Partials/StatsSection';
import TestimonialSection from '@/Pages/Public/Partials/TestimonialSection';
import { Head, usePage } from '@inertiajs/react';

export default function Home({
    stats,
    faculties = [],
    featuredDepartments = [],
    articles = [],
    testimonials = [],
    faqs = [],
}) {
    const { auth, university_profile, academic_year } = usePage().props;
    const universityName = university_profile?.university_name || BRAND.name;

    return (
        <PublicLayout>
            <Head title={`${universityName} — ${BRAND.name}`} />

            <HeroSection
                user={auth?.user}
                universityProfile={university_profile}
                academicYear={academic_year}
                stats={stats}
            />

            <StatsSection stats={stats} />

            <RectorProfileSection universityProfile={university_profile} />

            <FacultySection
                faculties={faculties}
                featuredDepartments={featuredDepartments}
            />

            <CampusLifeSection />

            <TestimonialSection testimonials={testimonials} />

            <ArticleSection articles={articles} />

            <PmbBannerSection
                universityProfile={university_profile}
                faqs={faqs}
            />
        </PublicLayout>
    );
}
