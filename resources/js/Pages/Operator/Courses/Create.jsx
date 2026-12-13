import CourseForm from '@/Components/domain/forms/CourseForm';
import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Create(props) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Tambah Mata Kuliah</h2>}
            skeleton={<FormSkeleton fields={5} />}
        >
            <Head title="Tambah Mata Kuliah" />
            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={`Prodi ${props.lockedScope?.department_name ?? ''}`}
                        title="Tambah Mata Kuliah Prodi"
                        description="Daftarkan mata kuliah pada program studi yang Anda kelola."
                    />
                    <CourseForm routePrefix="operator" {...props} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
