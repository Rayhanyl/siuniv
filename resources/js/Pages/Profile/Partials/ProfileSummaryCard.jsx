import StatusBadge from '@/Components/shared/StatusBadge';
import { getInitials } from '@/lib/formatters';
import {
    BadgeCheck,
    Building2,
    GraduationCap,
    Info,
    Lock,
    Mail,
    ShieldCheck,
} from 'lucide-react';

export default function ProfileSummaryCard({ user, identity, emailVerified = true }) {
    const roleLabel = identity?.role_label || user?.role_name || 'Pengguna Portal';

    const detailRows = [
        identity?.identifier && {
            label: identity.identifier_label || 'Identitas',
            value: identity.identifier,
        },
        identity?.academic_title && {
            label: 'Jabatan Akademik',
            value: identity.academic_title,
        },
        identity?.faculty && {
            label: 'Fakultas',
            value: identity.faculty,
        },
        identity?.department && {
            label: 'Program Studi',
            value: identity.department,
        },
        identity?.classroom && {
            label: 'Kelas',
            value: identity.classroom,
        },
        identity?.batch && {
            label: 'Angkatan',
            value: String(identity.batch),
        },
        identity?.semester && {
            label: 'Semester Berjalan',
            value: `Semester ${identity.semester}`,
        },
        identity?.fee_group && {
            label: 'Golongan UKT',
            value: `Golongan ${identity.fee_group}`,
        },
    ].filter(Boolean);

    return (
        <div className="space-y-5">
            {/* Kartu Identitas Utama */}
            <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm">
                <div className="relative h-28 overflow-hidden bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 px-6 pt-5">
                    <div
                        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold-500/15 blur-2xl"
                        aria-hidden="true"
                    />
                    <span className="relative z-10 inline-flex items-center gap-1.5 rounded-full border border-gold-400/35 bg-gold-500/15 px-3 py-1 text-[11px] font-bold text-gold-300">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>{roleLabel}</span>
                    </span>
                </div>

                <div className="relative z-10 px-6 pb-6">
                    <div className="-mt-12 flex items-end justify-between gap-3">
                        <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-navy-900 text-xl font-extrabold text-gold-300 shadow-lg">
                            {user?.avatar ? (
                                <img
                                    src={user.avatar}
                                    alt={user.name}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                getInitials(user?.name)
                            )}
                        </div>

                        {identity?.status && <StatusBadge status={identity.status} />}
                    </div>

                    <div className="mt-4">
                        <h3 className="font-display text-xl font-bold text-navy-950">
                            {user?.name}
                        </h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span className="truncate">{user?.email}</span>
                        </p>

                        <div className="mt-3">
                            {emailVerified ? (
                                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                                    <BadgeCheck className="h-3.5 w-3.5" />
                                    Email Terverifikasi
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                                    Menunggu Verifikasi Email
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Rincian Akademik / Kelembagaan */}
                    {detailRows.length > 0 && (
                        <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-5">
                            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-gold-700">
                                {identity?.role === 'Student' ? (
                                    <GraduationCap className="h-3.5 w-3.5" />
                                ) : (
                                    <Building2 className="h-3.5 w-3.5" />
                                )}
                                <span>Data Terikat Sistem</span>
                            </p>

                            <dl className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-slate-50/70 px-4">
                                {detailRows.map((item) => (
                                    <div
                                        key={item.label}
                                        className="flex items-center justify-between gap-3 py-2.5 text-xs"
                                    >
                                        <dt className="text-slate-500">{item.label}</dt>
                                        <dd className="text-right font-bold text-navy-950">
                                            {item.value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    )}
                </div>
            </div>

            {/* Kartu Kebijakan Akun */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
                <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-900">
                        <Lock className="h-4 w-4" />
                    </div>
                    <div>
                        <h4 className="text-xs font-bold text-navy-950">
                            Tata Kelola &amp; Keamanan Akun
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            Data akademik inti (NIM, NIDN, NIP, Program Studi, dan status aktif) dikelola oleh Admin atau Operator Prodi demi menjaga integritas riwayat studi dan tagihan UKT.
                        </p>
                    </div>
                </div>

                <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-[11px] text-slate-500">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                    <span>
                        Penghapusan akun mandiri dinonaktifkan. Hubungi layanan akademik jika terdapat kekeliruan data.
                    </span>
                </div>
            </div>
        </div>
    );
}
