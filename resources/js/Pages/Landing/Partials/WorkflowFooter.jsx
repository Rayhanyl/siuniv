import ApplicationLogo from '@/Components/ApplicationLogo';
import { BRAND } from '@/lib/brand';
import { Link } from '@inertiajs/react';
import { ArrowRight, LayoutDashboard, LogIn } from 'lucide-react';

const LIFECYCLE_STEPS = [
    {
        step: '01',
        title: 'Aktivasi Semester',
        description:
            'Admin menetapkan tahun akademik aktif serta jadwal pembukaan KRS dan input nilai.',
    },
    {
        step: '02',
        title: 'Pembayaran UKT',
        description:
            'Mahasiswa melunasi UKT penuh atau membayar minimal termin pertama sebagai syarat KRS.',
    },
    {
        step: '03',
        title: 'Pengajuan & Approval KRS',
        description:
            'Mahasiswa memilih jadwal kuliah bebas bentrok dan Operator Prodi melakukan persetujuan.',
    },
    {
        step: '04',
        title: 'Perkuliahan & Presensi',
        description:
            'Dosen mencatat kehadiran setiap pertemuan dan mengelola evaluasi pembelajaran kelas.',
    },
    {
        step: '05',
        title: 'Finalisasi Nilai & KHS',
        description:
            'Nilai dihitung sesuai bobot dan skala huruf mutu, lalu diterbitkan menjadi KHS & IPK.',
    },
];

export default function WorkflowFooter({ user }) {
    return (
        <>
            {/* Alur Siklus Akademik */}
            <section id="alur" className="bg-background py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-2xl text-center">
                        <span className="inline-flex rounded-full bg-accent px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-accent-foreground">
                            Siklus Akademik
                        </span>
                        <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
                            Alur End-to-End dalam Satu Sistem
                        </h2>
                    </div>

                    <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
                        {LIFECYCLE_STEPS.map((item) => (
                            <div
                                key={item.step}
                                className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                            >
                                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-xs font-extrabold text-gold-300">
                                    {item.step}
                                </span>
                                <h3 className="mt-4 text-sm font-bold text-navy-950">
                                    {item.title}
                                </h3>
                                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* CTA Banner */}
                    <div className="mt-16 overflow-hidden rounded-3xl bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 p-8 text-white shadow-xl sm:p-12">
                        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                            <div>
                                <h3 className="font-display text-2xl font-bold sm:text-3xl">
                                    Siap Mengakses Portal {BRAND.name}?
                                </h3>
                                <p className="mt-2 max-w-xl text-sm text-navy-200 sm:text-base">
                                    Masuk menggunakan akun civitas akademika Anda
                                    untuk mengelola perkuliahan, administrasi, dan
                                    keuangan kampus.
                                </p>
                            </div>

                            <Link
                                href={user ? route('dashboard') : route('login')}
                                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gold-500 px-6 py-3.5 text-sm font-bold text-navy-950 shadow-lg transition hover:bg-gold-400"
                            >
                                {user ? (
                                    <>
                                        <LayoutDashboard className="h-4 w-4" />
                                        <span>Masuk ke Dasbor</span>
                                    </>
                                ) : (
                                    <>
                                        <LogIn className="h-4 w-4" />
                                        <span>Masuk Sekarang</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </>
                                )}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-white/10 bg-navy-950 py-10 text-white">
                <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
                    <ApplicationLogo
                        showWordmark
                        showSubtitle
                        inverted
                        markClassName="h-9 w-9"
                    />

                    <div className="flex flex-wrap items-center gap-6 text-xs text-navy-300">
                        <a href="#keunggulan" className="hover:text-gold-300">
                            Keunggulan
                        </a>
                        <a href="#peran" className="hover:text-gold-300">
                            Peran Civitas
                        </a>
                        <a href="#alur" className="hover:text-gold-300">
                            Alur Akademik
                        </a>
                        <span>
                            &copy; {BRAND.copyrightYear} {BRAND.name}
                        </span>
                    </div>
                </div>
            </footer>
        </>
    );
}
