import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import FacultyForm from '@/Pages/Admin/Faculties/Partials/FacultyForm';
import { Head } from '@inertiajs/react';

export default function Edit({ faculty }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Edit Fakultas</h2>}
            skeleton={<FormSkeleton fields={4} />}
        >
            <Head title={`Edit Fakultas: ${faculty.name}`} />
            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Master Akademik"
                        title="Perbarui Data Fakultas"
                        description="Ubah nama, kode, logo, atau deskripsi fakultas."
                    />
                    <FacultyForm faculty={faculty} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
