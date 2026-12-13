<?php

namespace App\Http\Requests\Academic;

use App\Enums\GradingScope;
use App\Policies\GradingConfigPolicy;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveGradeWeightConfigRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user) {
            return false;
        }

        return app(GradingConfigPolicy::class)->manageWeight(
            $user,
            (string) $this->input('scope_type'),
            $this->filled('department_id') ? (int) $this->input('department_id') : null,
            $this->filled('course_id') ? (int) $this->input('course_id') : null,
        );
    }

    protected function prepareForValidation(): void
    {
        $user = $this->user();
        $scopeType = $this->input('scope_type');

        if ($user && $user->hasRole('Operator') && $user->operator && $scopeType === GradingScope::DEPARTMENT->value) {
            $this->merge([
                'department_id' => $user->operator->department_id,
            ]);
        }

        $this->merge([
            'department_id' => $this->input('department_id') ?: null,
            'course_id' => $this->input('course_id') ?: null,
            'academic_year_id' => $this->input('academic_year_id') ?: null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'scope_type' => ['required', Rule::in(array_column(GradingScope::cases(), 'value'))],
            'department_id' => ['nullable', 'required_if:scope_type,department', 'exists:departments,id'],
            'course_id' => ['nullable', 'required_if:scope_type,course', 'exists:courses,id'],
            'academic_year_id' => ['nullable', 'exists:academic_years,id'],
            'components' => ['required', 'array', 'min:1'],
            'components.*.category' => ['required', 'string', 'max:50'],
            'components.*.weight' => ['required', 'numeric', 'min:1', 'max:100'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'scope_type.required' => 'Cakupan konfigurasi wajib dipilih.',
            'department_id.required_if' => 'Program studi wajib dipilih untuk cakupan prodi.',
            'course_id.required_if' => 'Mata kuliah wajib dipilih untuk cakupan mata kuliah.',
            'components.required' => 'Minimal harus ada 1 komponen nilai.',
            'components.*.category.required' => 'Nama komponen nilai wajib diisi.',
            'components.*.weight.required' => 'Bobot komponen wajib diisi.',
            'components.*.weight.min' => 'Bobot komponen minimal 1%.',
            'components.*.weight.max' => 'Bobot komponen maksimal 100%.',
        ];
    }
}
