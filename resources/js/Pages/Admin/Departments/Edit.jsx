import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import DepartmentForm from '@/Pages/Admin/Departments/Partials/DepartmentForm';
import { Head } from '@inertiajs/react';

export default function Edit({ department, faculties }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Edit Program Studi</h2>}
            skeleton={<FormSkeleton fields={5} />}
        >
            <Head title={`Edit Prodi: ${department.name}`} />
            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Master Akademik"
                        title="Perbarui Data Program Studi"
                        description="Ubah fakultas, jenjang, akreditasi, atau deskripsi program studi."
                    />
                    <DepartmentForm department={department} faculties={faculties} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
