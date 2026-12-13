<?php

namespace App\Http\Requests\Admin;

use App\Models\FeeSetting;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class SaveFeeSettingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('Admin') ?? false;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'academic_year_id' => $this->input('academic_year_id') ?: null,
            'department_id' => $this->input('department_id') ?: null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'academic_year_id' => ['nullable', 'exists:academic_years,id'],
            'department_id' => ['nullable', 'exists:departments,id'],
            'allow_installment' => ['required', 'boolean'],
            'max_installments' => ['required', 'integer', 'min:1', 'max:12'],
            'min_first_installment_percent' => ['required', 'integer', 'min:10', 'max:100'],
            'min_installment_amount' => ['required', 'integer', 'min:0'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $feeSettingId = $this->route('fee_setting')?->id;
            $academicYearId = $this->input('academic_year_id');
            $departmentId = $this->input('department_id');

            $duplicateExists = FeeSetting::query()
                ->when($academicYearId, fn ($q) => $q->where('academic_year_id', $academicYearId), fn ($q) => $q->whereNull('academic_year_id'))
                ->when($departmentId, fn ($q) => $q->where('department_id', $departmentId), fn ($q) => $q->whereNull('department_id'))
                ->when($feeSettingId, fn ($q) => $q->where('id', '!=', $feeSettingId))
                ->exists();

            if ($duplicateExists) {
                $validator->errors()->add(
                    'department_id',
                    'Aturan cicilan untuk kombinasi tahun akademik dan program studi ini sudah ada.',
                );
            }
        });
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'max_installments.required' => 'Batas maksimal termin cicilan wajib diisi.',
            'max_installments.min' => 'Minimal 1 termin pembayaran.',
            'max_installments.max' => 'Maksimal 12 termin pembayaran.',
            'min_first_installment_percent.required' => 'Persentase minimal DP termin ke-1 wajib diisi.',
            'min_first_installment_percent.min' => 'Minimal DP termin ke-1 adalah 10%.',
            'min_first_installment_percent.max' => 'Maksimal DP termin ke-1 adalah 100%.',
            'min_installment_amount.required' => 'Nominal minimal cicilan wajib diisi.',
            'min_installment_amount.min' => 'Nominal minimal cicilan tidak boleh negatif.',
        ];
    }
}
