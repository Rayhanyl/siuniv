import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import OperatorForm from './Partials/OperatorForm';

export default function Create({ faculties = [], departments = [] }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Tambah Operator</h2>}
            skeleton={<FormSkeleton fields={6} />}
        >
            <Head title="Tambah Operator" />
            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Civitas Akademik"
                        title="Tambah Operator Program Studi"
                        description="Buat akun operator baru dan tetapkan hak kelola pada fakultas serta program studi terkait."
                    />
                    <OperatorForm faculties={faculties} departments={departments} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
