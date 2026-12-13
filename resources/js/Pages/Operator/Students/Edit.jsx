import StudentForm from '@/Components/domain/forms/StudentForm';
import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Edit({ student, ...props }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Edit Mahasiswa</h2>}
            skeleton={<FormSkeleton fields={8} />}
        >
            <Head title={`Edit Mahasiswa: ${student.user?.name || student.student_number}`} />
            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={
                            props.lockedScope?.department_name
                                ? `Prodi ${props.lockedScope.department_name}`
                                : 'Civitas Akademik'
                        }
                        title="Perbarui Data Mahasiswa"
                        description="Perbarui data akademik mahasiswa pada program studi Anda."
                    />
                    <StudentForm routePrefix="operator" student={student} {...props} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
