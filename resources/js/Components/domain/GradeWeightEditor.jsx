import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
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
import { sumWeights } from '@/lib/validators';
import { useForm } from '@inertiajs/react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useEffect } from 'react';

const DEFAULT_COMPONENTS = [
    { category: 'Tugas', weight: 30 },
    { category: 'UTS', weight: 30 },
    { category: 'UAS', weight: 40 },
];

export default function GradeWeightEditor({
    routePrefix = 'admin',
    lockedScope = null,
    scopes = [],
    departments = [],
    courses = [],
    academicYears = [],
    editingConfig = null,
    onDoneEditing,
}) {
    const defaultScope = lockedScope ? 'department' : scopes[0]?.value || 'global';

    const { data, setData, post, transform, errors, clearErrors, processing } =
        useForm({
            scope_type: defaultScope,
            department_id: lockedScope?.department_id
                ? String(lockedScope.department_id)
                : '',
            course_id: '',
            academic_year_id: 'none',
            components: DEFAULT_COMPONENTS,
        });

    useEffect(() => {
        if (!editingConfig) {
            return;
        }

        clearErrors();
        setData({
            scope_type: editingConfig.scope_type,
            department_id: editingConfig.department_id
                ? String(editingConfig.department_id)
                : lockedScope?.department_id
                  ? String(lockedScope.department_id)
                  : '',
            course_id: editingConfig.course_id
                ? String(editingConfig.course_id)
                : '',
            academic_year_id: editingConfig.academic_year_id
                ? String(editingConfig.academic_year_id)
                : 'none',
            components: editingConfig.components?.length
                ? editingConfig.components
                : DEFAULT_COMPONENTS,
        });
    }, [editingConfig]); // eslint-disable-line react-hooks/exhaustive-deps

    const totalWeight = sumWeights(data.components);
    const isExact100 = Math.abs(totalWeight - 100) <= 0.001;

    const addComponent = () => {
        setData('components', [...data.components, { category: '', weight: 10 }]);
    };

    const removeComponent = (index) => {
        if (data.components.length <= 1) {
            return;
        }
        setData(
            'components',
            data.components.filter((_, i) => i !== index),
        );
    };

    const updateRow = (index, key, value) => {
        clearErrors('components');
        setData(
            'components',
            data.components.map((row, i) =>
                i === index ? { ...row, [key]: value } : row,
            ),
        );
    };

    const submit = (e) => {
        e.preventDefault();

        transform((values) => ({
            ...values,
            department_id:
                values.scope_type === 'department' ? values.department_id || null : null,
            course_id: values.scope_type === 'course' ? values.course_id || null : null,
            academic_year_id:
                values.academic_year_id === 'none' ? null : values.academic_year_id,
        }));

        post(route(`${routePrefix}.grading-configs.weights.save`), {
            preserveScroll: true,
            onSuccess: () => onDoneEditing?.(),
        });
    };

    return (
        <form
            onSubmit={submit}
            className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm"
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 className="text-base font-bold text-navy-950">
                        Atur Bobot Komponen Nilai
                    </h3>
                    <p className="text-xs text-slate-500">
                        Total persentase komponen nilai wajib tepat 100%.
                    </p>
                </div>
                <StatusBadge
                    status={isExact100 ? 'Sukses' : 'Belum Bayar'}
                    label={`Total: ${totalWeight}%`}
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <div>
                    <InputLabel htmlFor="gw_scope" value="Cakupan" />
                    <Select
                        value={data.scope_type}
                        onValueChange={(val) => {
                            clearErrors();
                            setData((prev) => ({
                                ...prev,
                                scope_type: val,
                                department_id:
                                    val === 'department' && lockedScope?.department_id
                                        ? String(lockedScope.department_id)
                                        : val === 'department'
                                          ? prev.department_id
                                          : '',
                                course_id: val === 'course' ? prev.course_id : '',
                            }));
                        }}
                    >
                        <SelectTrigger id="gw_scope" className="mt-1.5 h-10 bg-white">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {scopes.map((s) => (
                                <SelectItem key={s.value} value={s.value}>
                                    {s.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.scope_type} className="mt-1" />
                </div>

                {data.scope_type === 'department' && (
                    <div>
                        <InputLabel htmlFor="gw_dept" value="Program Studi" />
                        {lockedScope ? (
                            <div className="mt-1.5 flex h-10 items-center rounded-md border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-navy-900">
                                {lockedScope.department_name}
                            </div>
                        ) : (
                            <Select
                                value={data.department_id}
                                onValueChange={(val) => setData('department_id', val)}
                            >
                                <SelectTrigger id="gw_dept" className="mt-1.5 h-10 bg-white">
                                    <SelectValue placeholder="Pilih prodi" />
                                </SelectTrigger>
                                <SelectContent>
                                    {departments.map((d) => (
                                        <SelectItem key={d.id} value={String(d.id)}>
                                            {d.code} &mdash; {d.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                        <InputError message={errors.department_id} className="mt-1" />
                    </div>
                )}

                {data.scope_type === 'course' && (
                    <div>
                        <InputLabel htmlFor="gw_course" value="Mata Kuliah" />
                        <Select
                            value={data.course_id}
                            onValueChange={(val) => setData('course_id', val)}
                        >
                            <SelectTrigger id="gw_course" className="mt-1.5 h-10 bg-white">
                                <SelectValue placeholder="Pilih mata kuliah" />
                            </SelectTrigger>
                            <SelectContent>
                                {courses.map((c) => (
                                    <SelectItem key={c.id} value={String(c.id)}>
                                        {c.code} &mdash; {c.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.course_id} className="mt-1" />
                    </div>
                )}

                <div>
                    <InputLabel htmlFor="gw_ay" value="Tahun Akademik" />
                    <Select
                        value={data.academic_year_id}
                        onValueChange={(val) => setData('academic_year_id', val)}
                    >
                        <SelectTrigger id="gw_ay" className="mt-1.5 h-10 bg-white">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">Semua Tahun Akademik</SelectItem>
                            {academicYears.map((ay) => (
                                <SelectItem key={ay.id} value={String(ay.id)}>
                                    {ay.name} ({ay.semester})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="space-y-2.5">
                {data.components.map((comp, index) => (
                    <div key={index} className="flex items-center gap-3">
                        <Input
                            value={comp.category}
                            placeholder="Nama komponen (misal: Tugas / UTS)"
                            onChange={(e) => updateRow(index, 'category', e.target.value)}
                            className="flex-1"
                            required
                        />
                        <div className="relative w-32">
                            <Input
                                type="number"
                                min={1}
                                max={100}
                                step="0.01"
                                value={comp.weight}
                                onChange={(e) => updateRow(index, 'weight', e.target.value)}
                                className="pr-7"
                                required
                            />
                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                                %
                            </span>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={data.components.length <= 1}
                            onClick={() => removeComponent(index)}
                            className="text-rose-600"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                ))}
            </div>

            <InputError message={errors.components} />

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <Button type="button" variant="outline" onClick={addComponent} className="gap-1.5">
                    <Plus className="h-4 w-4" />
                    <span>Tambah Komponen</span>
                </Button>

                <Button type="submit" disabled={processing || !isExact100} className="gap-2">
                    <Save className="h-4 w-4" />
                    <span>{processing ? 'Menyimpan...' : 'Simpan Bobot Nilai'}</span>
                </Button>
            </div>
        </form>
    );
}
