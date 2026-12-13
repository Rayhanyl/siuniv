import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Info, Save } from 'lucide-react';
import { useMemo } from 'react';

export default function ScheduleForm({
    routePrefix = 'admin',
    lockedScope = null,
    schedule = null,
    faculties = [],
    departments = [],
    academicYears = [],
    courses = [],
    classrooms = [],
    teachers = [],
    dayOptions = [],
}) {
    const isEdit = Boolean(schedule);
    const defaultYearId = academicYears.find((y) => y.is_active)?.id ?? academicYears[0]?.id;

    const { data, setData, post, put, errors, setError, clearErrors, processing } =
        useForm({
            faculty_id: lockedScope?.faculty_id
                ? String(lockedScope.faculty_id)
                : schedule?.faculty_id
                  ? String(schedule.faculty_id)
                  : '',
            department_id: lockedScope?.department_id
                ? String(lockedScope.department_id)
                : schedule?.department_id
                  ? String(schedule.department_id)
                  : '',
            academic_year_id: schedule?.academic_year_id
                ? String(schedule.academic_year_id)
                : defaultYearId
                  ? String(defaultYearId)
                  : '',
            course_id: schedule?.course_id ? String(schedule.course_id) : '',
            teacher_id: schedule?.teacher_id ? String(schedule.teacher_id) : '',
            classroom_id: schedule?.classroom_id ? String(schedule.classroom_id) : '',
            room: schedule?.room ?? '',
            day_of_week: schedule?.day_of_week ?? (dayOptions[0]?.value || 'Senin'),
            start_time: schedule?.start_time ?? '08:00',
            end_time: schedule?.end_time ?? '10:30',
            quota: schedule?.quota ?? 40,
        });

    const filteredDepartments = useMemo(() => {
        if (!data.faculty_id) {
            return departments;
        }
        return departments.filter(
            (d) => String(d.faculty_id) === String(data.faculty_id),
        );
    }, [departments, data.faculty_id]);

    const filteredCourses = useMemo(() => {
        if (!data.department_id) {
            return courses;
        }
        return courses.filter(
            (c) => String(c.department_id) === String(data.department_id),
        );
    }, [courses, data.department_id]);

    const filteredClassrooms = useMemo(() => {
        return classrooms.filter((c) => {
            const deptOk =
                !data.department_id ||
                String(c.department_id) === String(data.department_id);
            const yearOk =
                !data.academic_year_id ||
                String(c.academic_year_id) === String(data.academic_year_id);
            return deptOk && yearOk;
        });
    }, [classrooms, data.department_id, data.academic_year_id]);

    const handleFacultyChange = (val) => {
        clearErrors('faculty_id');
        clearErrors('department_id');
        setData((prev) => ({
            ...prev,
            faculty_id: val,
            department_id: '',
            course_id: '',
            classroom_id: '',
        }));
    };

    const handleDepartmentChange = (val) => {
        clearErrors('department_id');
        setData((prev) => ({
            ...prev,
            department_id: val,
            course_id: '',
            classroom_id: '',
        }));
    };

    const handleAcademicYearChange = (val) => {
        clearErrors('academic_year_id');
        setData((prev) => ({
            ...prev,
            academic_year_id: val,
            classroom_id: '',
        }));
    };

    const submit = (e) => {
        e.preventDefault();

        if (data.start_time && data.end_time && data.end_time <= data.start_time) {
            setError('end_time', 'Jam selesai harus lebih akhir dari jam mulai.');
            return;
        }

        if (isEdit) {
            put(route(`${routePrefix}.schedules.update`, schedule.id));
        } else {
            post(route(`${routePrefix}.schedules.store`));
        }
    };

    const approvedParticipantsCount = schedule?.approved_participants_count ?? 0;

    return (
        <form
            onSubmit={submit}
            className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm"
        >
            {isEdit && approvedParticipantsCount > 0 && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <p>
                        Jadwal ini saat ini memiliki{' '}
                        <strong>{approvedParticipantsCount} mahasiswa</strong> pada KRS disetujui.
                        Kuota tidak dapat diturunkan di bawah jumlah tersebut.
                    </p>
                </div>
            )}

            {lockedScope ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
                    <p className="font-bold text-navy-900">
                        Program Studi: {lockedScope.department_name}
                    </p>
                    <p className="text-slate-500">Fakultas: {lockedScope.faculty_name}</p>
                </div>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <InputLabel htmlFor="sc_faculty" value="Fakultas" />
                        <Select value={data.faculty_id} onValueChange={handleFacultyChange}>
                            <SelectTrigger id="sc_faculty" className="mt-1.5 h-10 bg-white">
                                <SelectValue placeholder="Pilih fakultas" />
                            </SelectTrigger>
                            <SelectContent>
                                {faculties.map((f) => (
                                    <SelectItem key={f.id} value={String(f.id)}>
                                        {f.code} — {f.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.faculty_id} className="mt-1.5" />
                    </div>

                    <div>
                        <InputLabel htmlFor="sc_department" value="Program Studi" />
                        <Select
                            value={data.department_id}
                            onValueChange={handleDepartmentChange}
                            disabled={!data.faculty_id}
                        >
                            <SelectTrigger id="sc_department" className="mt-1.5 h-10 bg-white">
                                <SelectValue placeholder="Pilih program studi" />
                            </SelectTrigger>
                            <SelectContent>
                                {filteredDepartments.map((d) => (
                                    <SelectItem key={d.id} value={String(d.id)}>
                                        {d.code} — {d.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.department_id} className="mt-1.5" />
                    </div>
                </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <InputLabel htmlFor="sc_year" value="Tahun Akademik" />
                    <Select
                        value={data.academic_year_id}
                        onValueChange={handleAcademicYearChange}
                    >
                        <SelectTrigger id="sc_year" className="mt-1.5 h-10 bg-white">
                            <SelectValue placeholder="Pilih tahun akademik" />
                        </SelectTrigger>
                        <SelectContent>
                            {academicYears.map((y) => (
                                <SelectItem key={y.id} value={String(y.id)}>
                                    {y.name} ({y.semester}){y.is_active ? ' — Aktif' : ''}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.academic_year_id} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="sc_course" value="Mata Kuliah" />
                    <Select
                        value={data.course_id}
                        onValueChange={(val) => {
                            clearErrors('course_id');
                            setData('course_id', val);
                        }}
                        disabled={!data.department_id}
                    >
                        <SelectTrigger id="sc_course" className="mt-1.5 h-10 bg-white">
                            <SelectValue placeholder="Pilih mata kuliah" />
                        </SelectTrigger>
                        <SelectContent>
                            {filteredCourses.map((c) => (
                                <SelectItem key={c.id} value={String(c.id)}>
                                    {c.code} — {c.name} ({c.credit} SKS)
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.course_id} className="mt-1.5" />
                </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <InputLabel htmlFor="sc_classroom" value="Kelas" />
                    <Select
                        value={data.classroom_id}
                        onValueChange={(val) => {
                            clearErrors('classroom_id');
                            setData('classroom_id', val);
                        }}
                        disabled={!data.department_id || !data.academic_year_id}
                    >
                        <SelectTrigger id="sc_classroom" className="mt-1.5 h-10 bg-white">
                            <SelectValue placeholder="Pilih kelas" />
                        </SelectTrigger>
                        <SelectContent>
                            {filteredClassrooms.map((cl) => (
                                <SelectItem key={cl.id} value={String(cl.id)}>
                                    {cl.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.classroom_id} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="sc_teacher" value="Dosen Pengampu" />
                    <Select
                        value={data.teacher_id}
                        onValueChange={(val) => {
                            clearErrors('teacher_id');
                            setData('teacher_id', val);
                        }}
                    >
                        <SelectTrigger id="sc_teacher" className="mt-1.5 h-10 bg-white">
                            <SelectValue placeholder="Pilih dosen pengampu" />
                        </SelectTrigger>
                        <SelectContent>
                            {teachers.map((t) => (
                                <SelectItem key={t.id} value={String(t.id)}>
                                    {t.name} ({t.teacher_number})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.teacher_id} className="mt-1.5" />
                </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-4">
                <div>
                    <InputLabel htmlFor="sc_day" value="Hari" />
                    <Select
                        value={data.day_of_week}
                        onValueChange={(val) => {
                            clearErrors('day_of_week');
                            setData('day_of_week', val);
                        }}
                    >
                        <SelectTrigger id="sc_day" className="mt-1.5 h-10 bg-white">
                            <SelectValue placeholder="Pilih hari" />
                        </SelectTrigger>
                        <SelectContent>
                            {dayOptions.map((d) => (
                                <SelectItem key={d.value} value={d.value}>
                                    {d.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.day_of_week} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="sc_start" value="Jam Mulai" />
                    <Input
                        id="sc_start"
                        type="time"
                        value={data.start_time}
                        onChange={(e) => {
                            clearErrors('start_time');
                            setData('start_time', e.target.value);
                        }}
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.start_time} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="sc_end" value="Jam Selesai" />
                    <Input
                        id="sc_end"
                        type="time"
                        value={data.end_time}
                        onChange={(e) => {
                            clearErrors('end_time');
                            setData('end_time', e.target.value);
                        }}
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.end_time} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="sc_quota" value="Kuota Mahasiswa" />
                    <Input
                        id="sc_quota"
                        type="number"
                        min={Math.max(1, approvedParticipantsCount)}
                        max={500}
                        value={data.quota}
                        onChange={(e) => {
                            clearErrors('quota');
                            setData('quota', e.target.value);
                        }}
                        className="mt-1.5"
                        required
                    />
                    <InputError message={errors.quota} className="mt-1.5" />
                </div>
            </div>

            <div>
                <InputLabel htmlFor="sc_room" value="Ruangan / Platform" />
                <Input
                    id="sc_room"
                    value={data.room}
                    onChange={(e) => {
                        clearErrors('room');
                        setData('room', e.target.value);
                    }}
                    placeholder='Contoh: R.301, Lab Komputer 2, atau Daring'
                    className="mt-1.5"
                    required
                />
                <p className="mt-1 text-[11px] text-slate-500">
                    Isi <strong>Daring</strong> untuk kelas online agar tidak terkena bentrok ruang fisik.
                </p>
                <InputError message={errors.room} className="mt-1.5" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <Button asChild variant="outline" className="gap-1.5">
                    <Link href={route(`${routePrefix}.schedules.index`)}>
                        <ArrowLeft className="h-4 w-4" /> Kembali
                    </Link>
                </Button>
                <Button
                    type="submit"
                    disabled={processing}
                    className="gap-1.5 bg-navy-900 text-white hover:bg-navy-800"
                >
                    <Save className="h-4 w-4" />
                    {processing ? 'Menyimpan...' : isEdit ? 'Perbarui Jadwal' : 'Simpan Jadwal'}
                </Button>
            </div>
        </form>
    );
}
