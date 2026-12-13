import PublicLayout from '@/Layouts/PublicLayout';
import { getInitials, storageUrl } from '@/lib/formatters';
import PublicPageBanner from '@/Pages/Public/Partials/PublicPageBanner';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Award, BookOpen, GraduationCap, Users } from 'lucide-react';

export default function ProgramShow({ department, relatedDepartments = [] }) {
    const { university_profile } = usePage().props;
    const universityName = university_profile?.university_name || 'Universitas Nusantara Digital';
    const teachers = department?.teachers ?? [];
    const courses = department?.courses ?? [];

    const totalCredits = courses.reduce((acc, item) => acc + Number(item.credit || 0), 0);

    return (
        <PublicLayout>
            <Head title={`${department.name} (${department.degree}) — ${universityName}`} />

            <PublicPageBanner
                badge={`${department.degree} • Kode ${department.code}`}
                title={department.name}
                description={department.description || department.faculty?.description}
                breadcrumbs={[
                    { label: 'Fakultas & Prodi', href: route('public.programs.index') },
                    { label: department.name },
                ]}
            />

            <section className="py-12">
                <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
                    {/* Ringkasan Statistik Prodi */}
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-slate-500">Fakultas</p>
                            <p className="mt-1 text-base font-bold text-navy-950">
                                {department.faculty?.name}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-slate-500">Akreditasi</p>
                            <p className="mt-1 inline-flex items-center gap-1.5 text-base font-bold text-emerald-700">
                                <Award className="h-4 w-4" />
                                {department.accreditation || 'Terakreditasi'}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-slate-500">Dosen Pengampu</p>
                            <p className="mt-1 inline-flex items-center gap-1.5 text-base font-bold text-navy-950">
                                <Users className="h-4 w-4 text-gold-600" />
                                {teachers.length} Dosen Tetap
                            </p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-slate-500">Struktur Kurikulum</p>
                            <p className="mt-1 inline-flex items-center gap-1.5 text-base font-bold text-navy-950">
                                <BookOpen className="h-4 w-4 text-gold-600" />
                                {courses.length} Mata Kuliah ({totalCredits} SKS)
                            </p>
                        </div>
                    </div>

                    {/* Daftar Dosen Tetap */}
                    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="font-display text-xl font-bold text-navy-950">
                                    Dosen Pengampu Program Studi
                                </h2>
                                <p className="text-sm text-slate-500">
                                    Tenaga pendidik resmi yang mengampu mata kuliah pada {department.name}.
                                </p>
                            </div>
                        </div>

                        {teachers.length > 0 ? (
                            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {teachers.map((teacher) => {
                                    const avatarUrl = storageUrl(teacher.user?.avatar);
                                    const name = teacher.user?.name || 'Dosen Pengampu';
                                    return (
                                        <div
                                            key={teacher.id}
                                            className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4"
                                        >
                                            {avatarUrl ? (
                                                <img
                                                    src={avatarUrl}
                                                    alt={name}
                                                    className="h-12 w-12 rounded-xl object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-xs font-bold text-gold-300">
                                                    {getInitials(name)}
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-bold text-navy-950">
                                                    {name}
                                                </p>
                                                <p className="truncate text-xs text-slate-500">
                                                    {teacher.academic_title || 'Dosen Tetap'}
                                                </p>
                                                <p className="mt-0.5 text-[11px] font-medium text-navy-700">
                                                    NIDN: {teacher.teacher_number}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                                Daftar dosen tetap program studi sedang diperbarui oleh bagian akademik.
                            </p>
                        )}
                    </div>

                    {/* Ringkasan Kurikulum Mata Kuliah */}
                    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        <h2 className="font-display text-xl font-bold text-navy-950">
                            Ringkasan Struktur Kurikulum
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Daftar mata kuliah inti dan bobot SKS per semester pada program studi ini.
                        </p>

                        {courses.length > 0 ? (
                            <div className="mt-6 overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                                            <th className="py-3 pr-4">Kode</th>
                                            <th className="py-3 pr-4">Nama Mata Kuliah</th>
                                            <th className="py-3 pr-4">Semester</th>
                                            <th className="py-3 text-right">Bobot SKS</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {courses.map((course) => (
                                            <tr key={course.id} className="hover:bg-slate-50/70">
                                                <td className="py-3 pr-4 font-mono text-xs font-bold text-navy-800">
                                                    {course.code}
                                                </td>
                                                <td className="py-3 pr-4 font-medium text-navy-950">
                                                    {course.name}
                                                </td>
                                                <td className="py-3 pr-4 text-slate-600">
                                                    Semester {course.semester}
                                                </td>
                                                <td className="py-3 text-right font-bold text-navy-900">
                                                    {course.credit} SKS
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                                Data kurikulum mata kuliah sedang dalam proses sinkronisasi.
                            </p>
                        )}
                    </div>

                    {/* CTA PMB & Prodi Lainnya */}
                    {relatedDepartments.length > 0 && (
                        <div>
                            <h2 className="font-display text-xl font-bold text-navy-950">
                                Program Studi Lainnya
                            </h2>
                            <div className="mt-4 grid gap-4 sm:grid-cols-3">
                                {relatedDepartments.map((rel) => (
                                    <Link
                                        key={rel.id}
                                        href={route('public.programs.show', rel.slug)}
                                        className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-gold-400 hover:shadow-md"
                                    >
                                        <div>
                                            <span className="inline-flex items-center gap-1 text-xs font-bold text-gold-700">
                                                <GraduationCap className="h-3.5 w-3.5" />
                                                {rel.degree} &bull; {rel.code}
                                            </span>
                                            <p className="mt-1 text-sm font-bold text-navy-950">
                                                {rel.name}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {rel.faculty?.name}
                                            </p>
                                        </div>
                                        <ArrowRight className="h-4 w-4 shrink-0 text-navy-800" />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
