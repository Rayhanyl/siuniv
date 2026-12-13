<?php

namespace App\Http\Requests\Academic;

use App\Enums\GradingScope;
use App\Policies\GradingConfigPolicy;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveGradeScaleRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user) {
            return false;
        }

        return app(GradingConfigPolicy::class)->manageScale(
            $user,
            (string) $this->input('scope_type'),
            $this->filled('department_id') ? (int) $this->input('department_id') : null,
        );
    }

    protected function prepareForValidation(): void
    {
        $user = $this->user();
        if ($user && $user->hasRole('Operator') && $user->operator && $this->input('scope_type') === GradingScope::DEPARTMENT->value) {
            $this->merge([
                'department_id' => $user->operator->department_id,
            ]);
        }

        $this->merge([
            'department_id' => $this->input('department_id') ?: null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'scope_type' => ['required', Rule::in([GradingScope::GLOBAL->value, GradingScope::DEPARTMENT->value])],
            'department_id' => ['nullable', 'required_if:scope_type,department', 'exists:departments,id'],
            'scales' => ['required', 'array', 'min:2'],
            'scales.*.letter' => ['required', 'string', 'max:2'],
            'scales.*.min_score' => ['required', 'numeric', 'min:0', 'max:100'],
            'scales.*.max_score' => ['required', 'numeric', 'min:0', 'max:100'],
            'scales.*.weight_of_value' => ['required', 'numeric', 'min:0', 'max:4'],
            'scales.*.is_passing' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'scope_type.required' => 'Cakupan skala nilai wajib dipilih.',
            'department_id.required_if' => 'Program studi wajib dipilih untuk skala nilai prodi.',
            'scales.required' => 'Daftar skala nilai wajib diisi.',
            'scales.min' => 'Minimal harus ada 2 rentang skala nilai.',
            'scales.*.letter.required' => 'Huruf mutu wajib diisi.',
            'scales.*.min_score.required' => 'Nilai batas bawah wajib diisi.',
            'scales.*.max_score.required' => 'Nilai batas atas wajib diisi.',
            'scales.*.weight_of_value.required' => 'Bobot IPK wajib diisi.',
            'scales.*.weight_of_value.max' => 'Bobot IPK maksimal 4.00.',
        ];
    }
}
