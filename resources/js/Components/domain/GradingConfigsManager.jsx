import GradeScaleEditor from '@/Components/domain/GradeScaleEditor';
import GradeWeightEditor from '@/Components/domain/GradeWeightEditor';
import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function GradingConfigsManager({
    routePrefix = 'admin',
    lockedScope = null,
    weightConfigs = [],
    scaleSets = { global: [], departments: [] },
    scopes = [],
    departments = [],
    courses = [],
    academicYears = [],
}) {
    const [editingWeight, setEditingWeight] = useState(null);
    const [editingScaleSet, setEditingScaleSet] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        const url =
            deleteTarget.type === 'weight'
                ? route(`${routePrefix}.grading-configs.weights.destroy`, deleteTarget.id)
                : routePrefix === 'admin'
                  ? route('admin.grading-configs.scales.destroy-department', deleteTarget.id)
                  : route('operator.grading-configs.scales.destroy-department');

        router.delete(url, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-lg font-bold text-navy-950">Konfigurasi Penilaian</h2>}
            skeleton={<FormSkeleton fields={5} />}
        >
            <Head title="Konfigurasi Penilaian" />

            <div className="py-6">
                <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge={lockedScope ? `Prodi ${lockedScope.department_name}` : 'Kebijakan Penilaian'}
                        title="Konfigurasi Bobot & Skala Nilai"
                        description="Hirarki resolusi bobot nilai: Mata Kuliah → Program Studi → Global Universitas."
                    />

                    <Tabs defaultValue="weights">
                        <TabsList className="grid w-full max-w-md grid-cols-2 bg-slate-200/70 p-1">
                            <TabsTrigger value="weights">Bobot Komponen</TabsTrigger>
                            <TabsTrigger value="scales">Skala Huruf Mutu</TabsTrigger>
                        </TabsList>

                        <TabsContent value="weights" className="mt-5 space-y-6">
                            <GradeWeightEditor
                                routePrefix={routePrefix}
                                lockedScope={lockedScope}
                                scopes={scopes}
                                departments={departments}
                                courses={courses}
                                academicYears={academicYears}
                                editingConfig={editingWeight}
                                onDoneEditing={() => setEditingWeight(null)}
                            />

                            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
                                <h3 className="text-sm font-bold text-navy-950">
                                    Daftar Konfigurasi Bobot Aktif
                                </h3>
                                <div className="mt-4 divide-y divide-slate-100">
                                    {weightConfigs.map((cfg) => {
                                        const isGlobal = cfg.scope_type === 'global';
                                        const canModify = !(lockedScope && isGlobal);

                                        return (
                                            <div
                                                key={cfg.id}
                                                className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                                            >
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="rounded-md bg-navy-900 px-2 py-0.5 text-[11px] font-bold uppercase text-gold-300">
                                                            {cfg.scope_type}
                                                        </span>
                                                        <p className="text-sm font-bold text-navy-950">
                                                            {cfg.course
                                                                ? `${cfg.course.code} — ${cfg.course.name}`
                                                                : cfg.department
                                                                  ? cfg.department.name
                                                                  : 'Default Global Universitas'}
                                                        </p>
                                                    </div>
                                                    <p className="mt-1 text-xs text-slate-600">
                                                        {(cfg.components ?? [])
                                                            .map((c) => `${c.category} ${c.weight}%`)
                                                            .join(' • ')}
                                                    </p>
                                                </div>

                                                {canModify && (
                                                    <div className="flex items-center gap-1.5">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => setEditingWeight(cfg)}
                                                        >
                                                            <Pencil className="h-3.5 w-3.5" />
                                                        </Button>
                                                        {!isGlobal && (
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() =>
                                                                    setDeleteTarget({
                                                                        type: 'weight',
                                                                        id: cfg.id,
                                                                        label: 'konfigurasi bobot ini',
                                                                    })
                                                                }
                                                                className="text-rose-600"
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="scales" className="mt-5 space-y-6">
                            <GradeScaleEditor
                                routePrefix={routePrefix}
                                lockedScope={lockedScope}
                                departments={departments}
                                initialGlobalScales={scaleSets.global}
                                editingDepartmentScale={editingScaleSet}
                            />

                            {scaleSets.departments?.length > 0 && (
                                <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
                                    <h3 className="text-sm font-bold text-navy-950">
                                        Override Skala Nilai per Program Studi
                                    </h3>
                                    <div className="mt-4 divide-y divide-slate-100">
                                        {scaleSets.departments.map((item) => (
                                            <div
                                                key={item.department_id}
                                                className="flex flex-wrap items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                                            >
                                                <div>
                                                    <p className="text-sm font-bold text-navy-950">
                                                        {item.department_code} &mdash; {item.department_name}
                                                    </p>
                                                    <div className="mt-1 flex flex-wrap gap-1.5">
                                                        {item.scales.map((s) => (
                                                            <StatusBadge
                                                                key={s.id}
                                                                status={s.is_passing ? 'Aktif' : 'Non-Aktif'}
                                                                label={`${s.letter}: ${s.min_score}–${s.max_score}`}
                                                            />
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-1.5">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setEditingScaleSet(item)}
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            setDeleteTarget({
                                                                type: 'scale',
                                                                id: item.department_id,
                                                                label: `override skala ${item.department_name}`,
                                                            })
                                                        }
                                                        className="text-rose-600"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </TabsContent>
                    </Tabs>
                </div>
            </div>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Konfigurasi?"
                description={`Anda yakin ingin menghapus ${deleteTarget?.label ?? 'konfigurasi ini'}?`}
                confirmLabel="Ya, Hapus"
                processing={deleting}
                onConfirm={handleConfirmDelete}
            />
        </AuthenticatedLayout>
    );
}
