import InputError from '@/Components/InputError';
import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import EmptyState from '@/Components/shared/EmptyState';
import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Download, Lock, Save } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Manage({ schedule, sheet = {} }) {
    const weights = sheet.weights || [];
    const rows = sheet.rows || [];
    const selectedCategory = sheet.selected_category || weights[0]?.category || 'Tugas';
    const selectedSection = sheet.selected_section || 1;
    const isLocked = Boolean(sheet.is_locked);
    const isGradeOpen = Boolean(schedule.academic_year?.is_grade_open);
    const canEdit = !isLocked && isGradeOpen;

    const [finalizeOpen, setFinalizeOpen] = useState(false);
    const [finalizing, setFinalizing] = useState(false);

    const { data, setData, post, errors, processing } = useForm({
        category: selectedCategory,
        section: selectedSection,
        grades: rows.map((r) => ({
            student_id: r.student_id,
            grade: String(r.input_grade ?? 0),
        })),
    });

    useEffect(() => {
        setData({
            category: selectedCategory,
            section: selectedSection,
            grades: rows.map((r) => ({
                student_id: r.student_id,
                grade: String(r.input_grade ?? 0),
            })),
        });
    }, [selectedCategory, selectedSection, rows]);

    const switchComponent = (nextCategory, nextSection) => {
        router.get(
            route('teacher.grades.manage', {
                schedule: schedule.id,
                category: nextCategory,
                section: nextSection,
            }),
            {},
            { preserveScroll: true },
        );
    };

    const updateStudentGrade = (studentId, val) => {
        setData(
            'grades',
            data.grades.map((g) =>
                g.student_id === studentId ? { ...g, grade: val } : g,
            ),
        );
    };

    const submitGrades = (e) => {
        e.preventDefault();
        post(route('teacher.grades.store', schedule.id), { preserveScroll: true });
    };

    const handleFinalize = () => {
        setFinalizing(true);
        router.post(
            route('teacher.grades.finalize', schedule.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setFinalizing(false);
                    setFinalizeOpen(false);
                },
            },
        );
    };

    const gradeMap = new Map(data.grades.map((g) => [g.student_id, g.grade]));

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Kelola Nilai Kelas</h2>}
            skeleton={<FormSkeleton fields={5} />}
        >
            <Head title={`Nilai: ${schedule.course?.name || 'Kelas'}`} />
            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={`${schedule.course?.code || ''} • Kelas ${schedule.classroom?.name || ''}`}
                        title={schedule.course?.name || 'Input Nilai Mahasiswa'}
                        description={`TA ${schedule.academic_year?.name || '-'} (${schedule.academic_year?.semester || '-'}) • ${
                            isLocked
                                ? 'Status: Nilai Telah Difinalisasi & Terkunci'
                                : isGradeOpen
                                  ? 'Status: Periode Nilai Terbuka'
                                  : 'Status: Periode Input Nilai Ditutup'
                        }`}
                        actions={
                            <div className="flex flex-wrap gap-2">
                                <Button asChild variant="outline" size="sm" className="gap-1.5">
                                    <a
                                        href={route('teacher.grades.export', {
                                            schedule: schedule.id,
                                            format: 'csv',
                                        })}
                                    >
                                        <Download className="h-4 w-4" /> CSV
                                    </a>
                                </Button>
                                <Button asChild variant="outline" size="sm" className="gap-1.5">
                                    <a
                                        href={route('teacher.grades.export', {
                                            schedule: schedule.id,
                                            format: 'xlsx',
                                        })}
                                    >
                                        <Download className="h-4 w-4" /> Excel (.xlsx)
                                    </a>
                                </Button>
                                <Button asChild variant="outline" size="sm" className="gap-1.5">
                                    <Link href={route('teacher.grades.index')}>
                                        <ArrowLeft className="h-4 w-4" /> Kembali
                                    </Link>
                                </Button>
                            </div>
                        }
                    />

                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-sm">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-bold text-navy-900">Bobot Aktif:</span>
                            {weights.map((w) => (
                                <span
                                    key={w.category}
                                    className="rounded-lg bg-navy-50 px-2.5 py-1 font-semibold text-navy-900"
                                >
                                    {w.category}: {w.weight}%
                                </span>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Select
                                value={selectedCategory}
                                onValueChange={(val) => switchComponent(val, selectedSection)}
                            >
                                <SelectTrigger className="h-9 w-[160px] bg-white text-xs">
                                    <SelectValue placeholder="Pilih Komponen" />
                                </SelectTrigger>
                                <SelectContent>
                                    {weights.map((w) => (
                                        <SelectItem key={w.category} value={w.category}>
                                            {w.category} ({w.weight}%)
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={String(selectedSection)}
                                onValueChange={(val) =>
                                    switchComponent(selectedCategory, Number(val))
                                }
                            >
                                <SelectTrigger className="h-9 w-[130px] bg-white text-xs">
                                    <SelectValue placeholder="Sesi" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Array.from({ length: 10 }, (_, idx) => idx + 1).map((n) => (
                                        <SelectItem key={n} value={String(n)}>
                                            Sesi / Ke-{n}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {rows.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200/90 bg-white p-8 shadow-sm">
                            <EmptyState
                                title="Belum ada peserta KRS disetujui"
                                description="Mahasiswa yang telah disetujui KRS-nya pada kelas ini akan muncul untuk penilaian."
                            />
                        </div>
                    ) : (
                        <form
                            onSubmit={submitGrades}
                            className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm"
                        >
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-100 text-sm">
                                    <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-4 py-3">Mahasiswa</th>
                                            <th className="w-40 px-4 py-3">
                                                Input {selectedCategory} #{selectedSection}
                                            </th>
                                            <th className="px-4 py-3">Rata-Rata Komponen</th>
                                            <th className="px-4 py-3">Nilai Akhir</th>
                                            <th className="px-4 py-3">Huruf Mutu</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {rows.map((row) => (
                                            <tr key={row.student_id} className="hover:bg-slate-50/70">
                                                <td className="px-4 py-3.5">
                                                    <p className="font-bold text-navy-950">
                                                        {row.name}
                                                    </p>
                                                    <p className="font-mono text-xs text-slate-500">
                                                        NIM {row.student_number}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <Input
                                                        type="number"
                                                        step="0.01"
                                                        min={0}
                                                        max={100}
                                                        disabled={!canEdit}
                                                        value={gradeMap.get(row.student_id) ?? '0'}
                                                        onChange={(e) =>
                                                            updateStudentGrade(
                                                                row.student_id,
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-9"
                                                        required
                                                    />
                                                </td>
                                                <td className="px-4 py-3.5 text-xs text-slate-600">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {Object.entries(
                                                            row.component_scores || {},
                                                        ).map(([cat, avg]) => (
                                                            <span
                                                                key={cat}
                                                                className="rounded bg-slate-100 px-2 py-0.5"
                                                            >
                                                                {cat}: <strong>{avg}</strong>
                                                            </span>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 font-mono text-sm font-bold text-navy-950">
                                                    {Number(row.final_score).toFixed(2)}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <StatusBadge
                                                        status={row.is_passing ? 'Approve' : 'Reject'}
                                                        label={`${row.letter} (${Number(row.weight_of_value).toFixed(2)})`}
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
                                <div>
                                    <InputError message={errors.grade || errors.grades || errors.category} />
                                    {isLocked && (
                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                                            <Lock className="h-4 w-4" /> Nilai telah difinalisasi.
                                            Hubungi Admin/Operator jika perlu membuka kunci.
                                        </span>
                                    )}
                                </div>

                                {canEdit && (
                                    <div className="flex flex-wrap gap-2">
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            variant="outline"
                                            className="gap-1.5"
                                        >
                                            <Save className="h-4 w-4" />
                                            {processing ? 'Menyimpan...' : 'Simpan Draft Nilai'}
                                        </Button>
                                        <Button
                                            type="button"
                                            disabled={processing || finalizing}
                                            onClick={() => setFinalizeOpen(true)}
                                            className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                                        >
                                            <Lock className="h-4 w-4" /> Finalisasi & Kunci Nilai
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </form>
                    )}
                </div>
            </div>

            <ConfirmDialog
                open={finalizeOpen}
                onOpenChange={setFinalizeOpen}
                title="Finalisasi & Kunci Nilai Kelas?"
                description="Setelah difinalisasi, seluruh nilai di kelas ini akan dikunci (is_locked = true), diterbitkan ke KHS mahasiswa, dan tidak dapat diubah lagi oleh dosen kecuali dibuka kembali oleh Admin/Operator."
                confirmLabel="Ya, Finalisasi Sekarang"
                processing={finalizing}
                onConfirm={handleFinalize}
            />
        </AuthenticatedLayout>
    );
}
