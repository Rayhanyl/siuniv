<?php

namespace App\Http\Requests\Academic;

use Illuminate\Foundation\Http\FormRequest;

class SubmitStudyPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('Student') && $this->user()?->student !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'schedule_ids' => ['required', 'array', 'min:1'],
            'schedule_ids.*' => ['required', 'integer', 'distinct', 'exists:schedules,id'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'schedule_ids.required' => 'Pilih minimal 1 mata kuliah untuk diajukan pada KRS.',
            'schedule_ids.min' => 'Pilih minimal 1 mata kuliah untuk diajukan pada KRS.',
            'schedule_ids.*.distinct' => 'Jadwal tidak boleh dipilih ganda.',
            'schedule_ids.*.exists' => 'Terdapat jadwal yang tidak valid.',
        ];
    }
}
