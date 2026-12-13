import TeacherForm from '@/Components/domain/forms/TeacherForm';
import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Edit({ teacher, ...props }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Edit Dosen</h2>}
            skeleton={<FormSkeleton fields={6} />}
        >
            <Head title={`Edit Dosen: ${teacher.user?.name || teacher.teacher_number}`} />
            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Civitas Akademik"
                        title="Perbarui Data Dosen"
                        description="Perbarui identitas dosen, jabatan akademik, atau program studi."
                    />
                    <TeacherForm routePrefix="admin" teacher={teacher} {...props} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
