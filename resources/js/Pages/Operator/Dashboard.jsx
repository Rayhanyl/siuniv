import PageHeader from '@/Components/shared/PageHeader';
import { DashboardSkeleton } from '@/Components/shared/PageSkeletons';
import StatCard from '@/Components/shared/StatCard';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDateID, formatNumberID, formatRupiah } from '@/lib/formatters';
import { Head, Link } from '@inertiajs/react';
import {
    BookOpen,
    CalendarClock,
    ClipboardCheck,
    GraduationCap,
    Users,
    Wallet,
} from 'lucide-react';

export default function Dashboard({ summary = {}, activeYear = null }) {
    const scope = summary.scope || {};
    const kpis = summary.kpis || {};
    const pendingStudyPlans = summary.pending_study_plans || [];
    const recentStudents = summary.recent_students || [];

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-lg font-bold text-navy-950">
                    Dashboard Operator Program Studi
                </h2>
            }
            skeleton={<DashboardSkeleton />}
        >
            <Head title="Dashboard Operator" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={
                            scope.department_code
                                ? `${scope.department_code} • ${scope.faculty_name || 'Fakultas'}`
                                : 'Operator Program Studi'
                        }
                        title={scope.department_name || 'Ringkasan Operasional Prodi'}
                        description={
                            activeYear
                                ? `Tahun Akademik Aktif: ${activeYear.name} (${activeYear.semester}) • Status KRS: ${activeYear.is_krs_open ? 'Dibuka' : 'Ditutup'}`
                                : 'Belum ada tahun akademik aktif yang ditetapkan.'
                        }
                        actions={
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    asChild
                                    variant="outline"
                                    size="sm"
                                    className="border-navy-200 text-navy-900"
                                >
                                    <Link href={route('operator.teachers.index')}>
                                        Data Dosen
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    size="sm"
                                    className="bg-navy-900 text-white hover:bg-navy-800"
                                >
                                    <Link href={route('operator.students.index')}>
                                        Data Mahasiswa
                                    </Link>
                                </Button>
                            </div>
                        }
                    />

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            title="Mahasiswa Prodi"
                            value={formatNumberID(kpis.total_students ?? 0)}
                            subtitle={`${formatNumberID(kpis.active_students ?? 0)} berstatus Aktif`}
                            icon={GraduationCap}
                            tone="navy"
                        />
                        <StatCard
                            title="Dosen & Mata Kuliah"
                            value={formatNumberID(kpis.teachers ?? 0)}
                            subtitle={`${formatNumberID(kpis.courses ?? 0)} MK • ${formatNumberID(kpis.classrooms ?? 0)} Kelas`}
                            icon={Users}
                            tone="sky"
                        />
                        <StatCard
                            title="Antrean KRS"
                            value={formatNumberID(kpis.study_plans_pending ?? 0)}
                            subtitle={`${formatNumberID(kpis.study_plans_approved ?? 0)} disetujui dari ${formatNumberID(kpis.study_plans_total ?? 0)} pengajuan`}
                            icon={ClipboardCheck}
                            tone="amber"
                        />
                        <StatCard
                            title="Penerimaan UKT Prodi"
                            value={formatRupiah(kpis.ukt_collected ?? 0)}
                            subtitle={`Sisa tagihan ${formatRupiah(kpis.ukt_remaining ?? 0)}`}
                            icon={Wallet}
                            tone="emerald"
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-sm">
                            <div>
                                <p className="text-xs font-semibold text-slate-500">
                                    Jadwal Semester Aktif
                                </p>
                                <p className="mt-1 font-display text-xl font-extrabold text-navy-950">
                                    {formatNumberID(kpis.schedules ?? 0)} Jadwal
                                </p>
                            </div>
                            <CalendarClock className="h-6 w-6 text-navy-700" />
                        </div>

                        <div className="flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-sm">
                            <div>
                                <p className="text-xs font-semibold text-slate-500">
                                    Tagihan Belum Lunas
                                </p>
                                <p className="mt-1 font-display text-xl font-extrabold text-navy-950">
                                    {formatNumberID(kpis.fees_unpaid_count ?? 0)} Tagihan
                                </p>
                            </div>
                            <BookOpen className="h-6 w-6 text-gold-600" />
                        </div>

                        <div className="flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-sm sm:col-span-2 lg:col-span-1">
                            <div>
                                <p className="text-xs font-semibold text-slate-500">
                                    Cicilan Tertunda
                                </p>
                                <p className="mt-1 font-display text-xl font-extrabold text-navy-950">
                                    {formatNumberID(kpis.pending_installments_count ?? 0)} Transaksi
                                </p>
                            </div>
                            <Wallet className="h-6 w-6 text-amber-600" />
                        </div>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <div>
                                    <h3 className="font-display text-base font-bold text-navy-950">
                                        Antrean Persetujuan KRS
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        Pengajuan KRS mahasiswa terbaru yang menunggu verifikasi.
                                    </p>
                                </div>
                                <StatusBadge
                                    status={
                                        (kpis.study_plans_pending ?? 0) > 0
                                            ? 'Pending'
                                            : 'Approve'
                                    }
                                    label={`${kpis.study_plans_pending ?? 0} Pending`}
                                />
                            </div>

                            {pendingStudyPlans.length === 0 ? (
                                <p className="py-8 text-center text-xs text-slate-500">
                                    Tidak ada pengajuan KRS yang menunggu persetujuan saat ini.
                                </p>
                            ) : (
                                <ul className="divide-y divide-slate-100">
                                    {pendingStudyPlans.map((plan) => (
                                        <li
                                            key={plan.id}
                                            className="flex items-center justify-between gap-3 py-3 text-sm"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold text-navy-950">
                                                    {plan.student?.user?.name || 'Mahasiswa'}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    Semester {plan.semester}
                                                    {plan.student?.classroom?.name
                                                        ? ` • Kelas ${plan.student.classroom.name}`
                                                        : ''}{' '}
                                                    • {formatDateID(plan.created_at)}
                                                </p>
                                            </div>
                                            <StatusBadge status={plan.status} />
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <div>
                                    <h3 className="font-display text-base font-bold text-navy-950">
                                        Mahasiswa Terbaru
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        5 mahasiswa terakhir yang terdaftar pada program studi ini.
                                    </p>
                                </div>
                                <Link
                                    href={route('operator.courses.index')}
                                    className="text-xs font-semibold text-navy-800 hover:text-gold-600"
                                >
                                    Lihat Mata Kuliah
                                </Link>
                            </div>

                            {recentStudents.length === 0 ? (
                                <p className="py-8 text-center text-xs text-slate-500">
                                    Belum ada mahasiswa terdaftar di program studi ini.
                                </p>
                            ) : (
                                <ul className="divide-y divide-slate-100">
                                    {recentStudents.map((student) => (
                                        <li
                                            key={student.id}
                                            className="flex items-center justify-between gap-3 py-3 text-sm"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold text-navy-950">
                                                    {student.user?.name || student.student_number}
                                                </p>
                                                <p className="truncate text-xs text-slate-500">
                                                    NIM {student.student_number} • Smst{' '}
                                                    {student.semester} • Angkatan {student.batch}
                                                </p>
                                            </div>
                                            <StatusBadge status={student.status} />
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
