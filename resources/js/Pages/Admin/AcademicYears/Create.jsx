import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import AcademicYearForm from '@/Pages/Admin/AcademicYears/Partials/AcademicYearForm';
import { Head } from '@inertiajs/react';

export default function Create({ semesters }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Tambah Tahun Akademik</h2>}
            skeleton={<FormSkeleton fields={4} />}
        >
            <Head title="Tambah Tahun Akademik" />
            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Master Akademik"
                        title="Tambah Tahun Akademik Baru"
                        description="Atur periode perkuliahan serta status pembukaan KRS dan input nilai."
                    />
                    <AcademicYearForm semesters={semesters} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
