<?php

namespace App\Http\Requests\Academic;

use App\Models\Department;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SaveCourseRequest extends FormRequest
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

        if ($this->filled('code')) {
            $this->merge([
                'code' => strtoupper(trim((string) $this->input('code'))),
            ]);
        }

        $this->merge([
            'teacher_id' => $this->input('teacher_id') ?: null,
            'academic_year_id' => $this->input('academic_year_id') ?: null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $courseId = $this->route('course')?->id;

        return [
            'faculty_id' => ['required', 'exists:faculties,id'],
            'department_id' => ['required', 'exists:departments,id'],
            'teacher_id' => ['nullable', 'exists:teachers,id'],
            'academic_year_id' => ['nullable', 'exists:academic_years,id'],
            'code' => [
                'required',
                'string',
                'max:30',
                Rule::unique('courses', 'code')->ignore($courseId),
            ],
            'name' => ['required', 'string', 'max:255'],
            'credit' => ['required', 'integer', 'min:1', 'max:12'],
            'semester' => ['required', 'integer', 'min:1', 'max:14'],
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
            'code.required' => 'Kode mata kuliah wajib diisi.',
            'code.unique' => 'Kode mata kuliah sudah terdaftar.',
            'name.required' => 'Nama mata kuliah wajib diisi.',
            'credit.required' => 'Jumlah SKS wajib diisi.',
            'credit.min' => 'SKS minimal 1.',
            'credit.max' => 'SKS maksimal 12.',
            'semester.required' => 'Semester rekomendasi wajib diisi.',
            'semester.min' => 'Semester minimal 1.',
            'semester.max' => 'Semester maksimal 14.',
        ];
    }
}
