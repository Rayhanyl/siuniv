<?php

namespace App\Services;

use App\Enums\GradingScope;
use App\Models\GradeScale;
use App\Models\GradeWeightConfig;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class GradingConfigService
{
    public function getWeightConfigs(?int $departmentId = null): Collection
    {
        return GradeWeightConfig::query()
            ->with(['department:id,name,code', 'course:id,code,name,department_id', 'academicYear:id,name,semester'])
            ->when($departmentId, function ($query) use ($departmentId) {
                $query->where(function ($sub) use ($departmentId) {
                    $sub->where('scope_type', GradingScope::GLOBAL->value)
                        ->orWhere(function ($deptQuery) use ($departmentId) {
                            $deptQuery->where('scope_type', GradingScope::DEPARTMENT->value)
                                ->where('department_id', $departmentId);
                        })
                        ->orWhere(function ($courseQuery) use ($departmentId) {
                            $courseQuery->where('scope_type', GradingScope::COURSE->value)
                                ->whereHas('course', fn ($c) => $c->where('department_id', $departmentId));
                        });
                });
            })
            ->orderByRaw("CASE scope_type WHEN 'global' THEN 1 WHEN 'department' THEN 2 ELSE 3 END")
            ->orderByDesc('id')
            ->get();
    }

    /**
     * @return array{global: Collection, departments: Collection}
     */
    public function getScaleSets(?int $departmentId = null): array
    {
        $global = GradeScale::query()
            ->where('scope_type', GradingScope::GLOBAL->value)
            ->orderByDesc('min_score')
            ->get();

        $departmentScales = GradeScale::query()
            ->with('department:id,name,code')
            ->where('scope_type', GradingScope::DEPARTMENT->value)
            ->when($departmentId, fn ($q) => $q->where('department_id', $departmentId))
            ->orderByDesc('min_score')
            ->get()
            ->groupBy('department_id')
            ->map(function (Collection $rows) {
                $department = $rows->first()?->department;

                return [
                    'department_id' => $department?->id,
                    'department_name' => $department?->name,
                    'department_code' => $department?->code,
                    'scales' => $rows->values(),
                ];
            })
            ->values();

        return [
            'global' => $global,
            'departments' => $departmentScales,
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function saveWeightConfig(array $data): GradeWeightConfig
    {
        $components = collect($data['components'] ?? [])
            ->map(fn ($row) => [
                'category' => trim((string) $row['category']),
                'weight' => round((float) $row['weight'], 2),
            ])
            ->values();

        $uniqueCategories = $components->map(fn ($row) => strtolower($row['category']))->unique();
        if ($uniqueCategories->count() !== $components->count()) {
            throw ValidationException::withMessages([
                'components' => 'Nama komponen nilai tidak boleh duplikat.',
            ]);
        }

        $totalWeight = round((float) $components->sum('weight'), 2);
        if (abs($totalWeight - 100.00) > 0.001) {
            throw ValidationException::withMessages([
                'components' => "Total bobot komponen nilai wajib tepat 100% (saat ini {$totalWeight}%).",
            ]);
        }

        $scopeType = $data['scope_type'];
        $departmentId = $scopeType === GradingScope::DEPARTMENT->value ? ($data['department_id'] ?? null) : null;
        $courseId = $scopeType === GradingScope::COURSE->value ? ($data['course_id'] ?? null) : null;
        $academicYearId = $data['academic_year_id'] ?? null;

        return DB::transaction(function () use ($scopeType, $departmentId, $courseId, $academicYearId, $components) {
            return GradeWeightConfig::query()->updateOrCreate(
                [
                    'scope_type' => $scopeType,
                    'department_id' => $departmentId,
                    'course_id' => $courseId,
                    'academic_year_id' => $academicYearId,
                ],
                [
                    'components' => $components->all(),
                ],
            );
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function saveScaleSet(array $data): void
    {
        $scopeType = $data['scope_type'];
        $departmentId = $scopeType === GradingScope::DEPARTMENT->value ? ($data['department_id'] ?? null) : null;

        $sorted = collect($data['scales'] ?? [])
            ->map(fn ($row) => [
                'letter' => strtoupper(trim((string) $row['letter'])),
                'min_score' => round((float) $row['min_score'], 2),
                'max_score' => round((float) $row['max_score'], 2),
                'weight_of_value' => round((float) $row['weight_of_value'], 2),
                'is_passing' => (bool) $row['is_passing'],
            ])
            ->sortBy('min_score')
            ->values();

        if ($sorted->count() < 2) {
            throw ValidationException::withMessages([
                'scales' => 'Minimal harus terdapat 2 rentang skala nilai.',
            ]);
        }

        if ($sorted->pluck('letter')->unique()->count() !== $sorted->count()) {
            throw ValidationException::withMessages([
                'scales' => 'Huruf mutu dalam satu set skala nilai tidak boleh duplikat.',
            ]);
        }

        $first = $sorted->first();
        $last = $sorted->last();

        if (abs($first['min_score'] - 0.00) > 0.001 || abs($last['max_score'] - 100.00) > 0.001) {
            throw ValidationException::withMessages([
                'scales' => 'Rentang skala nilai wajib dimulai dari 0.00 hingga 100.00.',
            ]);
        }

        for ($i = 0; $i < $sorted->count(); $i++) {
            $curr = $sorted[$i];
            if ($curr['max_score'] <= $curr['min_score']) {
                throw ValidationException::withMessages([
                    'scales' => "Nilai maksimal untuk huruf {$curr['letter']} harus lebih besar dari nilai minimal.",
                ]);
            }

            if ($i > 0) {
                $prev = $sorted[$i - 1];
                $expectedMin = round($prev['max_score'] + 0.01, 2);
                if (abs($curr['min_score'] - $expectedMin) > 0.001) {
                    throw ValidationException::withMessages([
                        'scales' => "Rentang antara {$prev['letter']} ({$prev['max_score']}) dan {$curr['letter']} ({$curr['min_score']}) harus bersambung tepat selisih 0.01 tanpa celah atau tumpang tindih.",
                    ]);
                }
            }
        }

        DB::transaction(function () use ($scopeType, $departmentId, $sorted) {
            GradeScale::query()
                ->where('scope_type', $scopeType)
                ->when(
                    $departmentId,
                    fn ($q) => $q->where('department_id', $departmentId),
                    fn ($q) => $q->whereNull('department_id'),
                )
                ->delete();

            foreach ($sorted as $row) {
                GradeScale::query()->create([
                    'scope_type' => $scopeType,
                    'department_id' => $departmentId,
                    ...$row,
                ]);
            }
        });
    }

    public function deleteWeightConfig(GradeWeightConfig $config): void
    {
        if (($config->scope_type?->value ?? (string) $config->scope_type) === GradingScope::GLOBAL->value) {
            throw ValidationException::withMessages([
                'config' => 'Konfigurasi bobot nilai global universitas tidak dapat dihapus.',
            ]);
        }

        $config->delete();
    }

    public function deleteDepartmentScaleSet(int $departmentId): void
    {
        GradeScale::query()
            ->where('scope_type', GradingScope::DEPARTMENT->value)
            ->where('department_id', $departmentId)
            ->delete();
    }
}
