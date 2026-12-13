import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import FacultyForm from '@/Pages/Admin/Faculties/Partials/FacultyForm';
import { Head } from '@inertiajs/react';

export default function Create() {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Tambah Fakultas</h2>}
            skeleton={<FormSkeleton fields={4} />}
        >
            <Head title="Tambah Fakultas" />
            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Master Akademik"
                        title="Tambah Fakultas Baru"
                        description="Daftarkan fakultas baru beserta kode dan deskripsi untuk portal akademik."
                    />
                    <FacultyForm />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
