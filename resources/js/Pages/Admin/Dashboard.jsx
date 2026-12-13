import StatCard from '@/Components/shared/StatCard';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatNumberID, formatRupiah } from '@/lib/formatters';
import AdminChartsSection from '@/Pages/Admin/Partials/AdminChartsSection';
import AdminFacultyBreakdown from '@/Pages/Admin/Partials/AdminFacultyBreakdown';
import AdminModuleDirectory from '@/Pages/Admin/Partials/AdminModuleDirectory';
import AdminRecentActivity from '@/Pages/Admin/Partials/AdminRecentActivity';
import AdminWelcomeBanner from '@/Pages/Admin/Partials/AdminWelcomeBanner';
import { Head, usePage } from '@inertiajs/react';
import {
    Building2,
    CreditCard,
    FileCheck2,
    Mail,
    UserCheck,
    Users,
} from 'lucide-react';

export default function AdminDashboard({ summary }) {
    const { auth, university_profile, academic_year } = usePage().props;
    const user = auth?.user;
    const kpis = summary?.kpis ?? {};
    const charts = summary?.charts ?? {};

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-lg font-bold leading-tight text-navy-950 sm:text-xl">
                        Dasbor Admin Universitas
                    </h2>
                    <p className="hidden text-xs text-slate-500 sm:block">
                        Ringkasan eksekutif akademik, keuangan UKT, dan portal informasi kampus
                    </p>
                </div>
            }
        >
            <Head title="Dasbor Admin" />

            <div className="py-7">
                <div className="mx-auto max-w-7xl space-y-7 px-4 sm:px-6 lg:px-8">
                    <AdminWelcomeBanner
                        user={user}
                        universityProfile={university_profile}
                        academicYear={academic_year}
                    />

                    {/* Grid KPI Utama */}
                    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <StatCard
                            title="Fakultas & Program Studi"
                            value={`${formatNumberID(kpis.faculties)} Fakultas`}
                            subtitle={`${formatNumberID(kpis.departments)} Program Studi aktif`}
                            badge={`${formatNumberID(kpis.courses)} MK`}
                            icon={Building2}
                            tone="navy"
                        />

                        <StatCard
                            title="Mahasiswa Aktif"
                            value={formatNumberID(kpis.active_students)}
                            subtitle={`Dari total ${formatNumberID(kpis.total_students)} mahasiswa terdaftar`}
                            badge={`${formatNumberID(kpis.classrooms)} Kelas`}
                            icon={Users}
                            tone="gold"
                        />

                        <StatCard
                            title="Dosen & Operator Prodi"
                            value={`${formatNumberID(kpis.teachers)} Dosen`}
                            subtitle={`${formatNumberID(kpis.operators)} Operator Prodi bertugas`}
                            badge="Civitas"
                            icon={UserCheck}
                            tone="sky"
                        />

                        <StatCard
                            title="Pendapatan UKT Semester"
                            value={formatRupiah(kpis.ukt_collected)}
                            subtitle={`Sisa piutang ${formatRupiah(kpis.ukt_remaining)}`}
                            badge={`${kpis.ukt_collection_rate ?? 0}% Lunas`}
                            icon={CreditCard}
                            tone="emerald"
                        />

                        <StatCard
                            title="Pengajuan KRS Semester"
                            value={formatNumberID(kpis.study_plans_total)}
                            subtitle={`${formatNumberID(kpis.study_plans_pending)} menunggu persetujuan Operator`}
                            badge={`${formatNumberID(kpis.schedules)} Jadwal`}
                            icon={FileCheck2}
                            tone="amber"
                        />

                        <StatCard
                            title="Pesan Kontak Masuk"
                            value={`${formatNumberID(kpis.unread_messages)} Baru`}
                            subtitle={`Total ${formatNumberID(kpis.total_messages)} pesan dari publik`}
                            badge={kpis.unread_messages > 0 ? 'Perlu Tinjau' : 'Terkendali'}
                            icon={Mail}
                            tone={kpis.unread_messages > 0 ? 'rose' : 'navy'}
                        />
                    </section>

                    <AdminChartsSection kpis={kpis} charts={charts} />

                    <AdminFacultyBreakdown faculties={summary?.faculties_breakdown ?? []} />

                    <AdminRecentActivity
                        recentMessages={summary?.recent_messages ?? []}
                        recentArticles={summary?.recent_articles ?? []}
                    />

                    <AdminModuleDirectory
                        kpis={kpis}
                        systemCounts={summary?.system_counts ?? {}}
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
