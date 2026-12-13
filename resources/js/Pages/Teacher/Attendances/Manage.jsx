import InputError from '@/Components/InputError';
import EmptyState from '@/Components/shared/EmptyState';
import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, CheckCheck, Download, Save } from 'lucide-react';
import { useEffect } from 'react';

export default function Manage({
    schedule,
    section = 1,
    rows = [],
    filledSections = [],
}) {
    const { data, setData, post, errors, processing } = useForm({
        section,
        attendances: rows.map((r) => ({
            student_id: r.student_id,
            status: Boolean(r.status),
        })),
    });

    useEffect(() => {
        setData({
            section,
            attendances: rows.map((r) => ({
                student_id: r.student_id,
                status: Boolean(r.status),
            })),
        });
    }, [section, rows]);

    const handleSectionSwitch = (nextSection) => {
        router.get(
            route('teacher.attendances.manage', {
                schedule: schedule.id,
                section: nextSection,
            }),
            {},
            { preserveScroll: true },
        );
    };

    const toggleStudent = (studentId, nextStatus) => {
        setData(
            'attendances',
            data.attendances.map((item) =>
                item.student_id === studentId ? { ...item, status: nextStatus } : item,
            ),
        );
    };

    const markAllPresent = () => {
        setData(
            'attendances',
            data.attendances.map((item) => ({ ...item, status: true })),
        );
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('teacher.attendances.store', schedule.id), {
            preserveScroll: true,
        });
    };

    const statusByStudent = new Map(
        data.attendances.map((item) => [item.student_id, item.status]),
    );

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Input Presensi Kelas</h2>}
            skeleton={<FormSkeleton fields={5} />}
        >
            <Head title={`Presensi: ${schedule.course?.name || 'Kelas'}`} />
            <div className="py-6">
                <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={`${schedule.course?.code || ''} • Kelas ${schedule.classroom?.name || ''}`}
                        title={schedule.course?.name || 'Presensi Perkuliahan'}
                        description={`${schedule.day_of_week}, ${schedule.start_time}–${schedule.end_time} (${schedule.room}) • TA ${schedule.academic_year?.name || '-'}`}
                        actions={
                            <div className="flex flex-wrap gap-2">
                                <Button asChild variant="outline" size="sm" className="gap-1.5">
                                    <a
                                        href={route('teacher.attendances.export', {
                                            schedule: schedule.id,
                                            format: 'csv',
                                        })}
                                    >
                                        <Download className="h-4 w-4" /> CSV
                                    </a>
                                </Button>
                                <Button asChild variant="outline" size="sm" className="gap-1.5">
                                    <a
                                        href={route('teacher.attendances.export', {
                                            schedule: schedule.id,
                                            format: 'xlsx',
                                        })}
                                    >
                                        <Download className="h-4 w-4" /> Excel (.xlsx)
                                    </a>
                                </Button>
                                <Button asChild variant="outline" size="sm" className="gap-1.5">
                                    <Link href={route('teacher.attendances.index')}>
                                        <ArrowLeft className="h-4 w-4" /> Kembali
                                    </Link>
                                </Button>
                            </div>
                        }
                    />

                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-sm">
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="text-xs font-bold text-navy-900">
                                Pilih Pertemuan:
                            </span>
                            <Select
                                value={String(section)}
                                onValueChange={handleSectionSwitch}
                            >
                                <SelectTrigger className="h-9 w-[170px] bg-white text-xs">
                                    <SelectValue placeholder="Pilih pertemuan" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Array.from({ length: 16 }, (_, idx) => idx + 1).map(
                                        (num) => {
                                            const isFilled = filledSections.includes(num);
                                            return (
                                                <SelectItem key={num} value={String(num)}>
                                                    Pertemuan {num}
                                                    {isFilled ? ' (Terisi)' : ''}
                                                </SelectItem>
                                            );
                                        },
                                    )}
                                </SelectContent>
                            </Select>
                        </div>

                        {rows.length > 0 && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={markAllPresent}
                                className="gap-1.5 border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            >
                                <CheckCheck className="h-4 w-4" /> Tandai Semua Hadir
                            </Button>
                        )}
                    </div>

                    {rows.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200/90 bg-white p-8 shadow-sm">
                            <EmptyState
                                title="Belum ada peserta KRS disetujui"
                                description="Mahasiswa yang KRS-nya telah disetujui Operator pada jadwal ini akan muncul otomatis di daftar presensi."
                            />
                        </div>
                    ) : (
                        <form
                            onSubmit={submit}
                            className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm"
                        >
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-100 text-sm">
                                    <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-5 py-3">#</th>
                                            <th className="px-5 py-3">Mahasiswa</th>
                                            <th className="px-5 py-3">Rekap Kehadiran</th>
                                            <th className="px-5 py-3 text-right">
                                                Status Pertemuan {section}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {rows.map((row, idx) => {
                                            const isPresent = statusByStudent.get(row.student_id) ?? true;

                                            return (
                                                <tr key={row.student_id} className="hover:bg-slate-50/70">
                                                    <td className="px-5 py-3.5 text-xs text-slate-500">
                                                        {idx + 1}
                                                    </td>
                                                    <td className="px-5 py-3.5">
                                                        <p className="font-bold text-navy-950">
                                                            {row.name}
                                                        </p>
                                                        <p className="font-mono text-xs text-slate-500">
                                                            NIM {row.student_number} •{' '}
                                                            {row.classroom_name}
                                                        </p>
                                                    </td>
                                                    <td className="px-5 py-3.5 text-xs text-slate-600">
                                                        {row.present_count} / {row.total_sections}{' '}
                                                        hadir ({row.attendance_percentage}%)
                                                    </td>
                                                    <td className="px-5 py-3.5 text-right">
                                                        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    toggleStudent(row.student_id, true)
                                                                }
                                                                className={`rounded-md px-3 py-1 text-xs font-bold transition ${
                                                                    isPresent
                                                                        ? 'bg-emerald-600 text-white shadow-sm'
                                                                        : 'text-slate-600 hover:text-navy-900'
                                                                }`}
                                                            >
                                                                Hadir
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    toggleStudent(row.student_id, false)
                                                                }
                                                                className={`rounded-md px-3 py-1 text-xs font-bold transition ${
                                                                    !isPresent
                                                                        ? 'bg-rose-600 text-white shadow-sm'
                                                                        : 'text-slate-600 hover:text-navy-900'
                                                                }`}
                                                            >
                                                                Tidak Hadir
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                    {rows[0]?.recorded_for_section && (
                                        <StatusBadge
                                            status="Approve"
                                            label={`Pertemuan ${section} sudah tersimpan`}
                                        />
                                    )}
                                    <InputError message={errors.attendances || errors.section} />
                                </div>
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                                >
                                    <Save className="h-4 w-4" />
                                    {processing
                                        ? 'Menyimpan...'
                                        : `Simpan Presensi Pertemuan ${section}`}
                                </Button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
