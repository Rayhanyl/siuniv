import CourseForm from '@/Components/domain/forms/CourseForm';
import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Edit({ course, ...props }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Edit Mata Kuliah</h2>}
            skeleton={<FormSkeleton fields={5} />}
        >
            <Head title={`Edit Mata Kuliah: ${course.name}`} />
            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={`Prodi ${props.lockedScope?.department_name ?? ''}`}
                        title="Perbarui Mata Kuliah Prodi"
                        description="Ubah kode, nama, bobot SKS, semester, atau dosen koordinator."
                    />
                    <CourseForm routePrefix="operator" course={course} {...props} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
