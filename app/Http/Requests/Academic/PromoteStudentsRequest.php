<?php

namespace App\Http\Requests\Academic;

use App\Models\Classroom;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class PromoteStudentsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAnyRole(['Admin', 'Operator']) ?? false;
    }

    protected function prepareForValidation(): void
    {
        $user = $this->user();
        if ($user && $user->hasRole('Operator') && $user->operator) {
            $this->merge([
                'department_id' => $user->operator->department_id,
            ]);
        }

        $this->merge([
            'batch' => $this->input('batch') ?: null,
            'target_classroom_id' => $this->input('target_classroom_id') ?: null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'department_id' => ['required', 'exists:departments,id'],
            'from_semester' => ['required', 'integer', 'min:1', 'max:13'],
            'batch' => ['nullable', 'integer', 'digits:4', 'min:2000', 'max:2100'],
            'target_classroom_id' => ['nullable', 'exists:classrooms,id'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            if ($validator->errors()->isNotEmpty() || ! $this->filled('target_classroom_id')) {
                return;
            }

            $validTarget = Classroom::query()
                ->where('id', $this->input('target_classroom_id'))
                ->where('department_id', $this->input('department_id'))
                ->exists();

            if (! $validTarget) {
                $validator->errors()->add(
                    'target_classroom_id',
                    'Kelas tujuan harus berada pada program studi yang sama.',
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
            'department_id.required' => 'Program studi wajib dipilih.',
            'from_semester.required' => 'Semester asal wajib diisi.',
            'from_semester.min' => 'Semester asal minimal 1.',
            'from_semester.max' => 'Semester asal maksimal 13.',
            'batch.digits' => 'Angkatan harus berupa 4 digit tahun.',
        ];
    }
}
