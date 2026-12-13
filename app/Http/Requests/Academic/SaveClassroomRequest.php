<?php

namespace App\Http\Requests\Academic;

use App\Models\Department;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SaveClassroomRequest extends FormRequest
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
                'faculty_id' => $user->operator->faculty_id,
                'department_id' => $user->operator->department_id,
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $classroomId = $this->route('classroom')?->id;

        return [
            'faculty_id' => ['required', 'exists:faculties,id'],
            'department_id' => ['required', 'exists:departments,id'],
            'academic_year_id' => ['required', 'exists:academic_years,id'],
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('classrooms', 'name')
                    ->where(fn ($query) => $query
                        ->where('department_id', $this->input('department_id'))
                        ->where('academic_year_id', $this->input('academic_year_id')))
                    ->ignore($classroomId),
            ],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $validDepartment = Department::query()
                ->where('id', $this->input('department_id'))
                ->where('faculty_id', $this->input('faculty_id'))
                ->exists();

            if (! $validDepartment) {
                $validator->errors()->add('department_id', 'Program studi tidak termasuk dalam fakultas yang dipilih.');
            }
        });
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'faculty_id.required' => 'Fakultas wajib dipilih.',
            'department_id.required' => 'Program studi wajib dipilih.',
            'academic_year_id.required' => 'Tahun akademik wajib dipilih.',
            'name.required' => 'Nama kelas wajib diisi (misal TI-1A).',
            'name.unique' => 'Nama kelas sudah ada pada program studi dan tahun akademik tersebut.',
        ];
    }
}
