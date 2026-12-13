import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatGPA } from '@/lib/formatters';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Download } from 'lucide-react';

export default function Show({ studyResult, cumulative = {} }) {
    const grades = studyResult.grades || [];
    const totalCredits = grades.reduce(
        (sum, g) => sum + Number(g.course?.credit || 0),
        0,
    );

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Detail Kartu Hasil Studi</h2>}
            skeleton={<FormSkeleton fields={4} />}
        >
            <Head title={`KHS Semester ${studyResult.semester}`} />
            <div className="py-6">
                <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={`Semester ${studyResult.semester} • ${studyResult.academic_year?.name || '-'}`}
                        title="Kartu Hasil Studi (KHS)"
                        description={`${studyResult.student?.user?.name || '-'} (${studyResult.student?.student_number || '-'}) • ${studyResult.student?.department?.name || '-'}`}
                        actions={
                            <div className="flex flex-wrap gap-2">
                                <Button asChild variant="outline" size="sm" className="gap-1.5">
                                    <a
                                        href={route('student.study-results.pdf', studyResult.id)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <Download className="h-4 w-4" /> Unduh KHS PDF
                                    </a>
                                </Button>
                                <Button asChild variant="outline" size="sm" className="gap-1.5">
                                    <Link href={route('student.study-results.index')}>
                                        <ArrowLeft className="h-4 w-4" /> Kembali
                                    </Link>
                                </Button>
                            </div>
                        }
                    />

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-slate-500">
                                Indeks Prestasi Semester (IPS)
                            </p>
                            <p className="mt-1 font-display text-2xl font-extrabold text-navy-950">
                                {formatGPA(studyResult.gpa)}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-slate-500">
                                IPK Kumulatif
                            </p>
                            <p className="mt-1 font-display text-2xl font-extrabold text-emerald-700">
                                {formatGPA(cumulative.ipk ?? 0)}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-slate-500">
                                Beban SKS Semester
                            </p>
                            <p className="mt-1 font-display text-2xl font-extrabold text-navy-950">
                                {totalCredits} SKS
                            </p>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-100 text-sm">
                                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3">Kode</th>
                                        <th className="px-5 py-3">Mata Kuliah</th>
                                        <th className="px-5 py-3 text-right">SKS</th>
                                        <th className="px-5 py-3 text-right">Nilai Angka</th>
                                        <th className="px-5 py-3 text-right">Huruf</th>
                                        <th className="px-5 py-3 text-right">Bobot</th>
                                        <th className="px-5 py-3 text-right">Mutu</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {grades.map((item) => {
                                        const credit = Number(item.course?.credit || 0);
                                        const quality = credit * Number(item.weight_of_value || 0);

                                        return (
                                            <tr key={item.id}>
                                                <td className="px-5 py-3.5 font-mono text-xs font-bold text-navy-900">
                                                    {item.course?.code || '-'}
                                                </td>
                                                <td className="px-5 py-3.5 font-semibold text-navy-950">
                                                    {item.course?.name || '-'}
                                                </td>
                                                <td className="px-5 py-3.5 text-right text-xs">
                                                    {credit}
                                                </td>
                                                <td className="px-5 py-3.5 text-right font-mono text-xs">
                                                    {Number(item.grade).toFixed(2)}
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <StatusBadge
                                                        status={
                                                            Number(item.weight_of_value) >= 2
                                                                ? 'Approve'
                                                                : 'Reject'
                                                        }
                                                        label={item.letter}
                                                    />
                                                </td>
                                                <td className="px-5 py-3.5 text-right font-mono text-xs">
                                                    {Number(item.weight_of_value).toFixed(2)}
                                                </td>
                                                <td className="px-5 py-3.5 text-right font-mono text-xs font-bold text-navy-950">
                                                    {quality.toFixed(2)}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
