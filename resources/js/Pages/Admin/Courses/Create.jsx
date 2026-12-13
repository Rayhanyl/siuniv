import CourseForm from '@/Components/domain/forms/CourseForm';
import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Create(props) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Tambah Mata Kuliah</h2>}
            skeleton={<FormSkeleton fields={6} />}
        >
            <Head title="Tambah Mata Kuliah" />
            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Master Akademik"
                        title="Tambah Mata Kuliah Baru"
                        description="Daftarkan mata kuliah, jumlah SKS, semester rekomendasi, dan koordinator."
                    />
                    <CourseForm routePrefix="admin" {...props} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
