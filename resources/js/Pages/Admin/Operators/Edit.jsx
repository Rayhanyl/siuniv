import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import OperatorForm from './Partials/OperatorForm';

export default function Edit({ operator, faculties = [], departments = [] }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Edit Operator</h2>}
            skeleton={<FormSkeleton fields={6} />}
        >
            <Head title={`Edit Operator: ${operator.user?.name || operator.employee_number}`} />
            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Civitas Akademik"
                        title="Perbarui Data Operator"
                        description="Ubah profil akun, nomor pegawai, atau penugasan program studi operator."
                    />
                    <OperatorForm
                        operator={operator}
                        faculties={faculties}
                        departments={departments}
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
