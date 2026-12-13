<?php

namespace App\Http\Requests\Academic;

use App\Enums\StudentStatus;
use App\Http\Requests\Concerns\HasSafeImageRules;
use App\Models\Classroom;
use App\Models\Department;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SaveStudentRequest extends FormRequest
{
    use HasSafeImageRules;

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

        $this->merge([
            'classroom_id' => $this->input('classroom_id') ?: null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $student = $this->route('student');
        $isUpdate = (bool) $student;

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($student?->user_id),
            ],
            'password' => [$isUpdate ? 'nullable' : 'required', 'string', 'min:8'],
            'student_number' => [
                'required',
                'string',
                'max:50',
                Rule::unique('students', 'student_number')->ignore($student?->id),
            ],
            'faculty_id' => ['required', 'exists:faculties,id'],
            'department_id' => ['required', 'exists:departments,id'],
            'classroom_id' => ['nullable', 'exists:classrooms,id'],
            'fee_group_id' => ['required', 'exists:fee_groups,id'],
            'semester' => ['required', 'integer', 'min:1', 'max:14'],
            'batch' => ['required', 'integer', 'digits:4', 'min:2000', 'max:2100'],
            'status' => ['required', Rule::in(array_column(StudentStatus::cases(), 'value'))],
            'avatar' => $this->safeImageRules(),
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $validDept = Department::query()
                ->where('id', $this->input('department_id'))
                ->where('faculty_id', $this->input('faculty_id'))
                ->exists();

            if (! $validDept) {
                $validator->errors()->add('department_id', 'Program studi tidak termasuk dalam fakultas yang dipilih.');
            }

            if ($this->filled('classroom_id')) {
                $validClassroom = Classroom::query()
                    ->where('id', $this->input('classroom_id'))
                    ->where('department_id', $this->input('department_id'))
                    ->exists();

                if (! $validClassroom) {
                    $validator->errors()->add('classroom_id', 'Kelas yang dipilih tidak termasuk dalam program studi mahasiswa.');
                }
            }
        });
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return array_merge(
            [
                'name.required' => 'Nama lengkap mahasiswa wajib diisi.',
                'email.required' => 'Alamat email wajib diisi.',
                'email.unique' => 'Alamat email sudah terdaftar.',
                'password.required' => 'Kata sandi awal wajib diisi.',
                'password.min' => 'Kata sandi minimal 8 karakter.',
                'student_number.required' => 'NIM mahasiswa wajib diisi.',
                'student_number.unique' => 'NIM mahasiswa sudah terdaftar.',
                'faculty_id.required' => 'Fakultas wajib dipilih.',
                'department_id.required' => 'Program studi wajib dipilih.',
                'fee_group_id.required' => 'Golongan UKT wajib dipilih.',
                'semester.required' => 'Semester mahasiswa wajib diisi.',
                'batch.required' => 'Angkatan wajib diisi (4 digit tahun).',
                'batch.digits' => 'Angkatan harus berupa 4 digit tahun (misal 2026).',
                'status.required' => 'Status mahasiswa wajib dipilih.',
            ],
            $this->safeImageMessages('avatar', 'Foto profil'),
        );
    }
}
