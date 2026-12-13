import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import AcademicYearForm from '@/Pages/Admin/AcademicYears/Partials/AcademicYearForm';
import { Head } from '@inertiajs/react';

export default function Edit({ academicYear, semesters }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Edit Tahun Akademik</h2>}
            skeleton={<FormSkeleton fields={4} />}
        >
            <Head title={`Edit Tahun Akademik: ${academicYear.name}`} />
            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Master Akademik"
                        title="Perbarui Tahun Akademik"
                        description="Sesuaikan periode tanggal, aktivasi semester, atau jendela KRS & nilai."
                    />
                    <AcademicYearForm academicYear={academicYear} semesters={semesters} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
