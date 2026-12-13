<?php

namespace App\Services;

use App\Enums\GradingScope;
use App\Models\GradeScale;
use App\Models\GradeWeightConfig;
use Illuminate\Support\Collection;

class GradingConfigResolver
{
    /**
     * Resolusi bobot komponen nilai berhirarki: Course -> Department -> Global -> Default.
     *
     * @return array<int, array{category: string, weight: float}>
     */
    public function resolveWeights(int $courseId, int $departmentId, ?int $academicYearId = null): array
    {
        $courseConfig = GradeWeightConfig::query()
            ->where('scope_type', GradingScope::COURSE->value)
            ->where('course_id', $courseId)
            ->when($academicYearId, fn ($q) => $q->where(fn ($sub) => $sub
                ->where('academic_year_id', $academicYearId)
                ->orWhereNull('academic_year_id')))
            ->orderByRaw('CASE WHEN academic_year_id IS NULL THEN 1 ELSE 0 END')
            ->first();

        if ($courseConfig && ! empty($courseConfig->components)) {
            return $courseConfig->components;
        }

        $departmentConfig = GradeWeightConfig::query()
            ->where('scope_type', GradingScope::DEPARTMENT->value)
            ->where('department_id', $departmentId)
            ->when($academicYearId, fn ($q) => $q->where(fn ($sub) => $sub
                ->where('academic_year_id', $academicYearId)
                ->orWhereNull('academic_year_id')))
            ->orderByRaw('CASE WHEN academic_year_id IS NULL THEN 1 ELSE 0 END')
            ->first();

        if ($departmentConfig && ! empty($departmentConfig->components)) {
            return $departmentConfig->components;
        }

        $globalConfig = GradeWeightConfig::query()
            ->where('scope_type', GradingScope::GLOBAL->value)
            ->when($academicYearId, fn ($q) => $q->where(fn ($sub) => $sub
                ->where('academic_year_id', $academicYearId)
                ->orWhereNull('academic_year_id')))
            ->orderByRaw('CASE WHEN academic_year_id IS NULL THEN 1 ELSE 0 END')
            ->first();

        if ($globalConfig && ! empty($globalConfig->components)) {
            return $globalConfig->components;
        }

        return [
            ['category' => 'Tugas', 'weight' => 30],
            ['category' => 'UTS', 'weight' => 30],
            ['category' => 'UAS', 'weight' => 40],
        ];
    }

    /**
     * Resolusi skala huruf mutu berhirarki: Department -> Global.
     *
     * @return Collection<int, GradeScale>
     */
    public function resolveScales(int $departmentId): Collection
    {
        $departmentScales = GradeScale::query()
            ->where('scope_type', GradingScope::DEPARTMENT->value)
            ->where('department_id', $departmentId)
            ->orderByDesc('min_score')
            ->get();

        if ($departmentScales->isNotEmpty()) {
            return $departmentScales;
        }

        return GradeScale::query()
            ->where('scope_type', GradingScope::GLOBAL->value)
            ->orderByDesc('min_score')
            ->get();
    }

    /**
     * Konversi nilai angka (dibulatkan 2 desimal) ke huruf mutu & bobot IPK.
     *
     * @param  Collection<int, GradeScale>  $scales
     * @return array{letter: string, weight_of_value: float, is_passing: bool}
     */
    public function resolveLetterGrade(float $rawScore, Collection $scales): array
    {
        $score = round($rawScore, 2);

        $matched = $scales->first(function (GradeScale $scale) use ($score) {
            return $score >= round((float) $scale->min_score, 2)
                && $score <= round((float) $scale->max_score, 2);
        });

        if ($matched) {
            return [
                'letter' => $matched->letter,
                'weight_of_value' => (float) $matched->weight_of_value,
                'is_passing' => (bool) $matched->is_passing,
            ];
        }

        $fallbackLetter = getLetterGrade($score);

        return [
            'letter' => $fallbackLetter,
            'weight_of_value' => getWeightValue($fallbackLetter),
            'is_passing' => ! in_array($fallbackLetter, ['D', 'E'], true),
        ];
    }
}
