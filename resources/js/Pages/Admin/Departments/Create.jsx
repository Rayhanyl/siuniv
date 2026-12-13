import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import DepartmentForm from '@/Pages/Admin/Departments/Partials/DepartmentForm';
import { Head } from '@inertiajs/react';

export default function Create({ faculties }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Tambah Program Studi</h2>}
            skeleton={<FormSkeleton fields={5} />}
        >
            <Head title="Tambah Program Studi" />
            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Master Akademik"
                        title="Tambah Program Studi Baru"
                        description="Hubungkan program studi dengan fakultas, jenjang, dan akreditasi."
                    />
                    <DepartmentForm faculties={faculties} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
