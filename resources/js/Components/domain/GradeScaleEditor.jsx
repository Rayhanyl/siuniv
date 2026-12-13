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
import { Switch } from '@/Components/ui/switch';
import { checkScaleGaps } from '@/lib/validators';
import { useForm } from '@inertiajs/react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useEffect } from 'react';

export default function GradeScaleEditor({
    routePrefix = 'admin',
    lockedScope = null,
    departments = [],
    initialGlobalScales = [],
    editingDepartmentScale = null,
}) {
    const canChooseGlobal = !lockedScope;
    const defaultRows = initialGlobalScales.map((s) => ({
        letter: s.letter,
        min_score: s.min_score,
        max_score: s.max_score,
        weight_of_value: s.weight_of_value,
        is_passing: Boolean(s.is_passing),
    }));

    const { data, setData, post, transform, errors, clearErrors, processing } =
        useForm({
            scope_type: canChooseGlobal ? 'global' : 'department',
            department_id: lockedScope?.department_id
                ? String(lockedScope.department_id)
                : '',
            scales: defaultRows,
        });

    useEffect(() => {
        if (!editingDepartmentScale) {
            return;
        }

        clearErrors();
        setData({
            scope_type: editingDepartmentScale.department_id ? 'department' : 'global',
            department_id: editingDepartmentScale.department_id
                ? String(editingDepartmentScale.department_id)
                : '',
            scales: (editingDepartmentScale.scales ?? defaultRows).map((s) => ({
                letter: s.letter,
                min_score: s.min_score,
                max_score: s.max_score,
                weight_of_value: s.weight_of_value,
                is_passing: Boolean(s.is_passing),
            })),
        });
    }, [editingDepartmentScale]); // eslint-disable-line react-hooks/exhaustive-deps

    const clientGapError = checkScaleGaps(data.scales);

    const updateRow = (index, key, value) => {
        clearErrors('scales');
        setData(
            'scales',
            data.scales.map((row, i) =>
                i === index ? { ...row, [key]: value } : row,
            ),
        );
    };

    const addRow = () => {
        setData('scales', [
            ...data.scales,
            { letter: '', min_score: 0, max_score: 0, weight_of_value: 0, is_passing: false },
        ]);
    };

    const removeRow = (index) => {
        if (data.scales.length <= 2) {
            return;
        }
        setData(
            'scales',
            data.scales.filter((_, i) => i !== index),
        );
    };

    const submit = (e) => {
        e.preventDefault();

        transform((values) => ({
            ...values,
            department_id:
                values.scope_type === 'department' ? values.department_id || null : null,
        }));

        post(route(`${routePrefix}.grading-configs.scales.save`), {
            preserveScroll: true,
        });
    };

    return (
        <form
            onSubmit={submit}
            className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm"
        >
            <div>
                <h3 className="text-base font-bold text-navy-950">
                    Editor Skala Nilai Huruf (0.00 &ndash; 100.00)
                </h3>
                <p className="text-xs text-slate-500">
                    Rentang harus bersambung tepat selisih 0.01 dari 0.00 hingga 100.00 tanpa celah.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <InputLabel htmlFor="gs_scope" value="Cakupan Skala" />
                    {canChooseGlobal ? (
                        <Select
                            value={data.scope_type}
                            onValueChange={(val) =>
                                setData((prev) => ({
                                    ...prev,
                                    scope_type: val,
                                    department_id: val === 'department' ? prev.department_id : '',
                                }))
                            }
                        >
                            <SelectTrigger id="gs_scope" className="mt-1.5 h-10 bg-white">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="global">Global Universitas</SelectItem>
                                <SelectItem value="department">Override Program Studi</SelectItem>
                            </SelectContent>
                        </Select>
                    ) : (
                        <div className="mt-1.5 flex h-10 items-center rounded-md border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-navy-900">
                            Override Prodi: {lockedScope?.department_name}
                        </div>
                    )}
                </div>

                {canChooseGlobal && data.scope_type === 'department' && (
                    <div>
                        <InputLabel htmlFor="gs_dept" value="Program Studi" />
                        <Select
                            value={data.department_id}
                            onValueChange={(val) => setData('department_id', val)}
                        >
                            <SelectTrigger id="gs_dept" className="mt-1.5 h-10 bg-white">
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
                        <InputError message={errors.department_id} className="mt-1" />
                    </div>
                )}
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 font-bold uppercase text-navy-900">
                        <tr>
                            <th className="px-3 py-2.5">Huruf</th>
                            <th className="px-3 py-2.5">Min. Nilai</th>
                            <th className="px-3 py-2.5">Maks. Nilai</th>
                            <th className="px-3 py-2.5">Bobot IPK</th>
                            <th className="px-3 py-2.5">Lulus</th>
                            <th className="px-3 py-2.5 text-right">Hapus</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {data.scales.map((row, idx) => (
                            <tr key={idx}>
                                <td className="p-2">
                                    <Input
                                        value={row.letter}
                                        maxLength={2}
                                        onChange={(e) => updateRow(idx, 'letter', e.target.value.toUpperCase())}
                                        className="h-9 w-16 text-center font-bold uppercase"
                                        required
                                    />
                                </td>
                                <td className="p-2">
                                    <Input
                                        type="number"
                                        min={0}
                                        max={100}
                                        step="0.01"
                                        value={row.min_score}
                                        onChange={(e) => updateRow(idx, 'min_score', e.target.value)}
                                        className="h-9 w-24"
                                        required
                                    />
                                </td>
                                <td className="p-2">
                                    <Input
                                        type="number"
                                        min={0}
                                        max={100}
                                        step="0.01"
                                        value={row.max_score}
                                        onChange={(e) => updateRow(idx, 'max_score', e.target.value)}
                                        className="h-9 w-24"
                                        required
                                    />
                                </td>
                                <td className="p-2">
                                    <Input
                                        type="number"
                                        min={0}
                                        max={4}
                                        step="0.01"
                                        value={row.weight_of_value}
                                        onChange={(e) => updateRow(idx, 'weight_of_value', e.target.value)}
                                        className="h-9 w-24"
                                        required
                                    />
                                </td>
                                <td className="p-2">
                                    <Switch
                                        checked={Boolean(row.is_passing)}
                                        onCheckedChange={(checked) => updateRow(idx, 'is_passing', checked)}
                                    />
                                </td>
                                <td className="p-2 text-right">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        disabled={data.scales.length <= 2}
                                        onClick={() => removeRow(idx)}
                                        className="text-rose-600"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {clientGapError && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                    {clientGapError}
                </p>
            )}
            <InputError message={errors.scales} />

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <Button type="button" variant="outline" onClick={addRow} className="gap-1.5">
                    <Plus className="h-4 w-4" />
                    <span>Tambah Baris</span>
                </Button>

                <Button type="submit" disabled={processing || Boolean(clientGapError)} className="gap-2">
                    <Save className="h-4 w-4" />
                    <span>{processing ? 'Menyimpan...' : 'Simpan Skala Nilai'}</span>
                </Button>
            </div>
        </form>
    );
}
