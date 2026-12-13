import StatusBadge from '@/Components/shared/StatusBadge';
import { Checkbox } from '@/Components/ui/checkbox';
import { AlertTriangle, BookOpenCheck, CheckCircle2 } from 'lucide-react';
import { useMemo } from 'react';

function toMinutes(timeStr) {
    const [h, m] = String(timeStr || '00:00')
        .split(':')
        .map((n) => parseInt(n, 10) || 0);
    return h * 60 + m;
}

export function analyzeSelectedSchedules(availableSchedules, selectedIds, maxCredits) {
    const selectedSet = new Set(selectedIds.map(Number));
    const selected = availableSchedules.filter((s) => selectedSet.has(Number(s.id)));

    const totalCredits = selected.reduce((sum, s) => sum + Number(s.credit || 0), 0);

    const courseCounts = {};
    selected.forEach((s) => {
        courseCounts[s.course_id] = (courseCounts[s.course_id] || 0) + 1;
    });
    const hasDuplicateCourses = Object.values(courseCounts).some((c) => c > 1);

    const conflictingIds = new Set();
    const conflictMessages = [];

    for (let i = 0; i < selected.length; i++) {
        for (let j = i + 1; j < selected.length; j++) {
            const a = selected[i];
            const b = selected[j];
            if (a.day_of_week !== b.day_of_week) {
                continue;
            }
            const startA = toMinutes(a.start_time);
            const endA = toMinutes(a.end_time);
            const startB = toMinutes(b.start_time);
            const endB = toMinutes(b.end_time);

            if (startA < endB && endA > startB) {
                conflictingIds.add(a.id);
                conflictingIds.add(b.id);
                conflictMessages.push(
                    `${a.day_of_week}: ${a.course_name} (${a.start_time}–${a.end_time}) bentrok dengan ${b.course_name} (${b.start_time}–${b.end_time})`,
                );
            }
        }
    }

    const overCredits = totalCredits > Number(maxCredits || 24);
    const hasFullQuota = selected.some((s) => Number(s.remaining_quota) <= 0);
    const hasError =
        selected.length === 0 ||
        overCredits ||
        hasDuplicateCourses ||
        conflictMessages.length > 0 ||
        hasFullQuota;

    return {
        selectedCount: selected.length,
        totalCredits,
        overCredits,
        hasDuplicateCourses,
        conflictingIds,
        conflictMessages,
        hasFullQuota,
        selectedCourseIds: new Set(selected.map((s) => s.course_id)),
        hasError,
    };
}

export default function KrsScheduleTable({
    schedules = [],
    selectedIds = [],
    onToggle,
    maxCredits = 24,
    disabled = false,
}) {
    const analysis = useMemo(
        () => analyzeSelectedSchedules(schedules, selectedIds, maxCredits),
        [schedules, selectedIds, maxCredits],
    );

    const selectedSet = useMemo(() => new Set(selectedIds.map(Number)), [selectedIds]);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                        <BookOpenCheck className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-slate-500">
                            Ringkasan Pilihan KRS
                        </p>
                        <p className="font-display text-base font-extrabold text-navy-950">
                            {analysis.selectedCount} Mata Kuliah •{' '}
                            <span
                                className={
                                    analysis.overCredits ? 'text-rose-600' : 'text-navy-900'
                                }
                            >
                                {analysis.totalCredits} / {maxCredits} SKS
                            </span>
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                    {!analysis.hasError ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-bold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Siap Diajukan
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-bold text-amber-800">
                            {analysis.selectedCount === 0
                                ? 'Pilih Minimal 1 Jadwal'
                                : 'Periksa Peringatan Jadwal / SKS'}
                        </span>
                    )}
                </div>
            </div>

            {(analysis.overCredits ||
                analysis.hasDuplicateCourses ||
                analysis.conflictMessages.length > 0) && (
                <div className="space-y-1.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
                    <p className="flex items-center gap-1.5 font-bold">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        Perhatian Validasi KRS:
                    </p>
                    {analysis.overCredits && (
                        <p>• Total SKS ({analysis.totalCredits} SKS) melebihi batas maksimal ({maxCredits} SKS).</p>
                    )}
                    {analysis.hasDuplicateCourses && (
                        <p>• Terdapat lebih dari satu jadwal untuk mata kuliah yang sama.</p>
                    )}
                    {analysis.conflictMessages.map((msg, idx) => (
                        <p key={idx}>• {msg}</p>
                    ))}
                </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100 text-sm">
                        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                            <tr>
                                <th className="w-12 px-4 py-3 text-center">Pilih</th>
                                <th className="px-4 py-3">Mata Kuliah</th>
                                <th className="px-4 py-3">Kelas & Dosen</th>
                                <th className="px-4 py-3">Jadwal & Ruang</th>
                                <th className="px-4 py-3">SKS</th>
                                <th className="px-4 py-3">Sisa Kuota</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {schedules.map((row) => {
                                const isChecked = selectedSet.has(Number(row.id));
                                const isConflicting = analysis.conflictingIds.has(row.id);
                                const isFull = Number(row.remaining_quota) <= 0;
                                const isDuplicateCourse =
                                    !isChecked && analysis.selectedCourseIds.has(row.course_id);
                                const rowDisabled =
                                    disabled || (!isChecked && (isFull || isDuplicateCourse));

                                return (
                                    <tr
                                        key={row.id}
                                        className={
                                            isConflicting
                                                ? 'bg-rose-50/70'
                                                : isChecked
                                                  ? 'bg-navy-50/50'
                                                  : 'hover:bg-slate-50/70'
                                        }
                                    >
                                        <td className="px-4 py-3.5 text-center">
                                            <Checkbox
                                                checked={isChecked}
                                                disabled={rowDisabled}
                                                onCheckedChange={() => onToggle(row.id)}
                                                aria-label={`Pilih ${row.course_name}`}
                                            />
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="rounded bg-navy-900 px-2 py-0.5 text-[11px] font-bold text-gold-300">
                                                    {row.course_code}
                                                </span>
                                                <span className="font-bold text-navy-950">
                                                    {row.course_name}
                                                </span>
                                            </div>
                                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                                                <span>Semester {row.course_semester}</span>
                                                {row.is_recommended && (
                                                    <StatusBadge
                                                        status="Approve"
                                                        label="Rekomendasi"
                                                    />
                                                )}
                                                {isDuplicateCourse && (
                                                    <span className="font-semibold text-amber-700">
                                                        (MK sudah dipilih di kelas lain)
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3.5 text-xs">
                                            <p className="font-semibold text-navy-900">
                                                Kelas {row.classroom_name}
                                            </p>
                                            <p className="text-slate-500">{row.teacher_name}</p>
                                        </td>
                                        <td className="px-4 py-3.5 text-xs">
                                            <p className="font-bold text-navy-900">
                                                {row.day_of_week}, {row.start_time}–{row.end_time}
                                            </p>
                                            <span className="mt-0.5 inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700">
                                                {row.room}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3.5 text-xs font-bold text-navy-950">
                                            {row.credit} SKS
                                        </td>
                                        <td className="px-4 py-3.5 text-xs">
                                            {isFull ? (
                                                <StatusBadge status="Reject" label="Penuh" />
                                            ) : (
                                                <span className="font-semibold text-emerald-700">
                                                    {row.remaining_quota} / {row.quota} kursi
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
