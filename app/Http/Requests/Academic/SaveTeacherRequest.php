<?php

namespace App\Http\Requests\Academic;

use App\Http\Requests\Concerns\HasSafeImageRules;
use App\Models\Department;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SaveTeacherRequest extends FormRequest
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
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $teacher = $this->route('teacher');
        $isUpdate = (bool) $teacher;

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($teacher?->user_id),
            ],
            'password' => [$isUpdate ? 'nullable' : 'required', 'string', 'min:8'],
            'teacher_number' => [
                'required',
                'string',
                'max:50',
                Rule::unique('teachers', 'teacher_number')->ignore($teacher?->id),
            ],
            'academic_title' => ['nullable', 'string', 'max:100'],
            'faculty_id' => ['required', 'exists:faculties,id'],
            'department_id' => ['required', 'exists:departments,id'],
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
        });
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return array_merge(
            [
                'name.required' => 'Nama lengkap dosen wajib diisi.',
                'email.required' => 'Alamat email wajib diisi.',
                'email.unique' => 'Alamat email sudah terdaftar.',
                'password.required' => 'Kata sandi awal wajib diisi.',
                'password.min' => 'Kata sandi minimal 8 karakter.',
                'teacher_number.required' => 'NIDN / Nomor dosen wajib diisi.',
                'teacher_number.unique' => 'NIDN / Nomor dosen sudah terdaftar.',
                'faculty_id.required' => 'Fakultas wajib dipilih.',
                'department_id.required' => 'Program studi wajib dipilih.',
            ],
            $this->safeImageMessages('avatar', 'Foto profil'),
        );
    }
}
