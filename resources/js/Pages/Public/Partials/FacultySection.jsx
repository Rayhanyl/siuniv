import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    BookOpen,
    Building2,
    GraduationCap,
    Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';

export default function FacultySection({ faculties = [], featuredDepartments = [] }) {
    const [selectedFaculty, setSelectedFaculty] = useState('all');

    const visibleDepartments = useMemo(() => {
        if (selectedFaculty === 'all') {
            return featuredDepartments;
        }

        const faculty = faculties.find((item) => item.slug === selectedFaculty);
        if (!faculty) {
            return featuredDepartments;
        }

        return (faculty.departments ?? []).map((dept) => ({
            ...dept,
            faculty: {
                id: faculty.id,
                name: faculty.name,
                code: faculty.code,
                slug: faculty.slug,
            },
        }));
    }, [selectedFaculty, faculties, featuredDepartments]);

    return (
        <section id="program-studi" className="border-y border-slate-200/80 bg-white py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                    <div className="max-w-2xl">
                        <span className="inline-flex rounded-full bg-navy-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy-800">
                            Fakultas &amp; Program Studi
                        </span>
                        <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
                            Pilihan Program Studi Terakreditasi
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                            Temukan program studi sesuai minat dan rencana karier Anda, lengkap dengan kurikulum terstruktur, daftar dosen tetap, dan akreditasi resmi.
                        </p>
                    </div>

                    <Link
                        href={route('public.programs.index')}
                        className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-navy-900 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-navy-800"
                    >
                        <span>Lihat Semua Program Studi</span>
                        <ArrowRight className="h-4 w-4 text-gold-300" />
                    </Link>
                </div>

                {/* Filter Tab Fakultas */}
                {faculties.length > 0 && (
                    <div className="mt-8 flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setSelectedFaculty('all')}
                            className={cn(
                                'rounded-xl border px-4 py-2 text-xs font-bold transition sm:text-sm',
                                selectedFaculty === 'all'
                                    ? 'border-navy-900 bg-navy-900 text-white shadow-sm'
                                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-gold-400 hover:bg-white',
                            )}
                        >
                            Semua Fakultas ({featuredDepartments.length})
                        </button>

                        {faculties.map((faculty) => (
                            <button
                                key={faculty.id}
                                type="button"
                                onClick={() => setSelectedFaculty(faculty.slug)}
                                className={cn(
                                    'inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition sm:text-sm',
                                    selectedFaculty === faculty.slug
                                        ? 'border-navy-900 bg-navy-900 text-white shadow-sm'
                                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-gold-400 hover:bg-white',
                                )}
                            >
                                <Building2 className="h-3.5 w-3.5 text-gold-500" />
                                <span>{faculty.name}</span>
                                <span className="rounded-md bg-black/10 px-1.5 py-0.5 text-[10px]">
                                    {faculty.departments_count ?? faculty.departments?.length ?? 0}
                                </span>
                            </button>
                        ))}
                    </div>
                )}

                {/* Grid Kartu Program Studi */}
                {visibleDepartments.length > 0 ? (
                    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {visibleDepartments.map((dept) => (
                            <article
                                key={dept.id}
                                className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/40 p-6 transition duration-200 hover:-translate-y-0.5 hover:border-gold-400 hover:bg-white hover:shadow-lg hover:shadow-navy-950/5"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-bold text-gold-300">
                                            <GraduationCap className="h-3.5 w-3.5" />
                                            {dept.degree || 'S1'} &bull; {dept.code}
                                        </span>
                                        {dept.accreditation && (
                                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                                                <Award className="h-3 w-3" />
                                                {dept.accreditation}
                                            </span>
                                        )}
                                    </div>

                                    <h3 className="mt-4 text-lg font-bold text-navy-950 transition group-hover:text-navy-800">
                                        {dept.name}
                                    </h3>

                                    <p className="mt-1 text-xs font-medium text-slate-500">
                                        {dept.faculty?.name || 'Fakultas Universitas'}
                                    </p>

                                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
                                        {dept.description ||
                                            'Program studi unggulan dengan kurikulum berbasis kompetensi dan dukungan fasilitas riset modern.'}
                                    </p>
                                </div>

                                <div className="mt-6 border-t border-slate-200/80 pt-4">
                                    <div className="flex items-center justify-between text-xs text-slate-500">
                                        <div className="flex items-center gap-3">
                                            {typeof dept.courses_count === 'number' && (
                                                <span className="inline-flex items-center gap-1">
                                                    <BookOpen className="h-3.5 w-3.5 text-navy-600" />
                                                    {dept.courses_count} MK
                                                </span>
                                            )}
                                            {typeof dept.teachers_count === 'number' && (
                                                <span className="inline-flex items-center gap-1">
                                                    <Users className="h-3.5 w-3.5 text-navy-600" />
                                                    {dept.teachers_count} Dosen
                                                </span>
                                            )}
                                        </div>

                                        <Link
                                            href={route('public.programs.show', dept.slug)}
                                            className="inline-flex items-center gap-1 font-bold text-navy-900 transition hover:text-gold-700"
                                        >
                                            <span>Detail Prodi</span>
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-500">
                        Data program studi belum tersedia saat ini.
                    </div>
                )}
            </div>
        </section>
    );
}
