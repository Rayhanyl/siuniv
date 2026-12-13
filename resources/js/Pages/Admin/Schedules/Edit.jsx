import ScheduleForm from '@/Components/domain/forms/ScheduleForm';
import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Edit({ schedule, ...props }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Edit Jadwal Kuliah</h2>}
            skeleton={<FormSkeleton fields={8} />}
        >
            <Head title="Edit Jadwal Kuliah" />
            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="Penjadwalan Kuliah"
                        title="Perbarui Jadwal Kuliah"
                        description="Ubah dosen, kelas, waktu, ruangan, atau kuota kelas dengan pengecekan bentrok otomatis."
                    />
                    <ScheduleForm routePrefix="admin" schedule={schedule} {...props} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
