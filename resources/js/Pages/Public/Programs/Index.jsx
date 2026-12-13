import PublicLayout from '@/Layouts/PublicLayout';
import { cn } from '@/lib/utils';
import PublicPageBanner from '@/Pages/Public/Partials/PublicPageBanner';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    BookOpen,
    GraduationCap,
    Search,
    Users,
    X,
} from 'lucide-react';
import { useState } from 'react';

const DEGREES = ['D3', 'S1', 'S2', 'S3'];

export default function ProgramsIndex({ faculties = [], departments = [], filters }) {
    const { university_profile } = usePage().props;
    const universityName = university_profile?.university_name || 'Universitas Nusantara Digital';

    const [search, setSearch] = useState(filters?.search ?? '');
    const [selectedFaculty, setSelectedFaculty] = useState(filters?.faculty ?? '');
    const [selectedDegree, setSelectedDegree] = useState(filters?.degree ?? '');

    const applyFilter = (nextParams) => {
        router.get(
            route('public.programs.index'),
            {
                search: nextParams.search || undefined,
                faculty: nextParams.faculty || undefined,
                degree: nextParams.degree || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        applyFilter({ search, faculty: selectedFaculty, degree: selectedDegree });
    };

    const resetFilters = () => {
        setSearch('');
        setSelectedFaculty('');
        setSelectedDegree('');
        applyFilter({ search: '', faculty: '', degree: '' });
    };

    return (
        <PublicLayout>
            <Head title={`Fakultas & Program Studi — ${universityName}`} />

            <PublicPageBanner
                badge="Akademik & Kurikulum"
                title="Fakultas & Program Studi"
                description="Jelajahi pilihan program studi jenjang Diploma dan Sarjana lengkap dengan informasi akreditasi, jumlah dosen pengampu, dan struktur kurikulum."
                breadcrumbs={[{ label: 'Fakultas & Prodi' }]}
            />

            <section className="py-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Bar Pencarian & Filter */}
                    <form
                        onSubmit={handleSubmit}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <div className="grid gap-4 md:grid-cols-12">
                            <div className="relative md:col-span-5">
                                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama atau kode program studi..."
                                    className="w-full rounded-xl border-slate-200 pl-10 text-sm focus:border-navy-800 focus:ring-navy-800"
                                />
                            </div>

                            <div className="md:col-span-4">
                                <select
                                    value={selectedFaculty}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setSelectedFaculty(val);
                                        applyFilter({ search, faculty: val, degree: selectedDegree });
                                    }}
                                    className="w-full rounded-xl border-slate-200 text-sm focus:border-navy-800 focus:ring-navy-800"
                                >
                                    <option value="">Semua Fakultas</option>
                                    {faculties.map((fac) => (
                                        <option key={fac.id} value={fac.slug}>
                                            {fac.name} ({fac.departments_count ?? 0})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center gap-2 md:col-span-3">
                                <select
                                    value={selectedDegree}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setSelectedDegree(val);
                                        applyFilter({ search, faculty: selectedFaculty, degree: val });
                                    }}
                                    className="w-full rounded-xl border-slate-200 text-sm focus:border-navy-800 focus:ring-navy-800"
                                >
                                    <option value="">Semua Jenjang</option>
                                    {DEGREES.map((deg) => (
                                        <option key={deg} value={deg}>
                                            Jenjang {deg}
                                        </option>
                                    ))}
                                </select>

                                <button
                                    type="submit"
                                    className="shrink-0 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-navy-800"
                                >
                                    Cari
                                </button>
                            </div>
                        </div>

                        {(search || selectedFaculty || selectedDegree) && (
                            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
                                <span>Menampilkan {departments.length} program studi</span>
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="inline-flex items-center gap-1 font-semibold text-navy-900 hover:text-gold-700"
                                >
                                    <X className="h-3.5 w-3.5" />
                                    Reset Filter
                                </button>
                            </div>
                        )}
                    </form>

                    {/* Daftar Program Studi */}
                    {departments.length > 0 ? (
                        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {departments.map((dept) => (
                                <article
                                    key={dept.id}
                                    className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-lg"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-bold text-gold-300">
                                                <GraduationCap className="h-3.5 w-3.5" />
                                                {dept.degree} &bull; {dept.code}
                                            </span>
                                            {dept.accreditation && (
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                                                        dept.accreditation === 'Unggul'
                                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                            : 'border-sky-200 bg-sky-50 text-sky-700',
                                                    )}
                                                >
                                                    <Award className="h-3 w-3" />
                                                    {dept.accreditation}
                                                </span>
                                            )}
                                        </div>

                                        <h2 className="mt-4 text-lg font-bold text-navy-950">
                                            {dept.name}
                                        </h2>
                                        <p className="mt-1 text-xs font-medium text-slate-500">
                                            {dept.faculty?.name}
                                        </p>

                                        <p className="mt-3 text-sm leading-relaxed text-slate-600">
                                            {dept.description ||
                                                'Program studi terakreditasi dengan kurikulum adaptif dan bimbingan dosen berpengalaman.'}
                                        </p>
                                    </div>

                                    <div className="mt-6 border-t border-slate-100 pt-4">
                                        <div className="flex items-center justify-between text-xs text-slate-500">
                                            <div className="flex items-center gap-3">
                                                <span className="inline-flex items-center gap-1">
                                                    <BookOpen className="h-3.5 w-3.5 text-navy-700" />
                                                    {dept.courses_count ?? 0} MK
                                                </span>
                                                <span className="inline-flex items-center gap-1">
                                                    <Users className="h-3.5 w-3.5 text-navy-700" />
                                                    {dept.teachers_count ?? 0} Dosen
                                                </span>
                                            </div>
                                            <Link
                                                href={route('public.programs.show', dept.slug)}
                                                className="inline-flex items-center gap-1 font-bold text-navy-900 hover:text-gold-700"
                                            >
                                                <span>Kurikulum &amp; Dosen</span>
                                                <ArrowRight className="h-3.5 w-3.5" />
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                            <p className="text-base font-bold text-navy-950">
                                Program studi tidak ditemukan
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Coba ubah kata kunci pencarian atau reset filter fakultas/jenjang.
                            </p>
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="mt-4 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white"
                            >
                                Tampilkan Semua
                            </button>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
