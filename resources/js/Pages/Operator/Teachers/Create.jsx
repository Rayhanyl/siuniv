import TeacherForm from '@/Components/domain/forms/TeacherForm';
import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Create(props) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Tambah Dosen</h2>}
            skeleton={<FormSkeleton fields={6} />}
        >
            <Head title="Tambah Dosen" />
            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={
                            props.lockedScope?.department_name
                                ? `Prodi ${props.lockedScope.department_name}`
                                : 'Civitas Akademik'
                        }
                        title="Tambah Data Dosen"
                        description="Daftarkan akun dosen baru untuk program studi Anda."
                    />
                    <TeacherForm routePrefix="operator" {...props} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
