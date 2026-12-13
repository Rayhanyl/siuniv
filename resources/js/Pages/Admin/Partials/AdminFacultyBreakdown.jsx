import EmptyState from '@/Components/shared/EmptyState';
import { formatNumberID } from '@/lib/formatters';
import { Building2 } from 'lucide-react';

export default function AdminFacultyBreakdown({ faculties = [] }) {
    const totalActiveStudents = faculties.reduce(
        (acc, item) => acc + Number(item.active_students_count || 0),
        0,
    );

    return (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-gold-700">
                        Sebaran Akademik
                    </span>
                    <h3 className="mt-1 font-display text-lg font-bold text-navy-950">
                        Ringkasan Fakultas &amp; Kapasitas Civitas
                    </h3>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                    {faculties.length} Fakultas Terdaftar
                </span>
            </div>

            {faculties.length > 0 ? (
                <div className="mt-5 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                <th className="py-3 pr-4">Kode</th>
                                <th className="py-3 pr-4">Nama Fakultas</th>
                                <th className="py-3 pr-4 text-center">Prodi</th>
                                <th className="py-3 pr-4 text-center">Mata Kuliah</th>
                                <th className="py-3 pr-4 text-center">Dosen</th>
                                <th className="py-3 pr-4 text-center">Mhs Aktif</th>
                                <th className="py-3 text-right">Proporsi Mhs</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {faculties.map((faculty) => {
                                const share =
                                    totalActiveStudents > 0
                                        ? Math.round(
                                              (faculty.active_students_count / totalActiveStudents) *
                                                  100,
                                          )
                                        : 0;

                                return (
                                    <tr key={faculty.id} className="hover:bg-slate-50/70">
                                        <td className="py-3.5 pr-4">
                                            <span className="inline-flex rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-bold text-gold-300">
                                                {faculty.code}
                                            </span>
                                        </td>
                                        <td className="py-3.5 pr-4 font-semibold text-navy-950">
                                            {faculty.name}
                                        </td>
                                        <td className="py-3.5 pr-4 text-center text-slate-600">
                                            {formatNumberID(faculty.departments_count)}
                                        </td>
                                        <td className="py-3.5 pr-4 text-center text-slate-600">
                                            {formatNumberID(faculty.courses_count)}
                                        </td>
                                        <td className="py-3.5 pr-4 text-center text-slate-600">
                                            {formatNumberID(faculty.teachers_count)}
                                        </td>
                                        <td className="py-3.5 pr-4 text-center font-bold text-navy-900">
                                            {formatNumberID(faculty.active_students_count)}
                                        </td>
                                        <td className="py-3.5 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                                                    <div
                                                        className="h-full rounded-full bg-gold-500"
                                                        style={{ width: `${share}%` }}
                                                    />
                                                </div>
                                                <span className="w-9 text-right text-xs font-semibold text-slate-600">
                                                    {share}%
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="mt-5">
                    <EmptyState
                        icon={Building2}
                        title="Belum ada data fakultas"
                        description="Tambahkan fakultas pada modul Master Akademik untuk melihat sebaran prodi, dosen, dan mahasiswa."
                    />
                </div>
            )}
        </section>
    );
}
