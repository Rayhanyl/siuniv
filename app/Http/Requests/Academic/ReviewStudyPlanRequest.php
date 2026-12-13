<?php

namespace App\Http\Requests\Academic;

use App\Enums\StudyPlanStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReviewStudyPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAnyRole(['Admin', 'Operator']) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'status' => [
                'required',
                Rule::in([StudyPlanStatus::APPROVED->value, StudyPlanStatus::REJECT->value]),
            ],
            'notes' => ['required_if:status,Reject', 'nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'status.required' => 'Keputusan review KRS wajib dipilih.',
            'status.in' => 'Keputusan review KRS harus berupa Approve atau Reject.',
            'notes.required_if' => 'Catatan alasan penolakan wajib diisi saat menolak KRS.',
            'notes.max' => 'Catatan review maksimal 1.000 karakter.',
        ];
    }
}
