<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Concerns\HasSafeImageRules;
use App\Models\Department;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SaveOperatorRequest extends FormRequest
{
    use HasSafeImageRules;

    public function authorize(): bool
    {
        return $this->user()?->hasRole('Admin') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $operator = $this->route('operator');
        $isUpdate = (bool) $operator;

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($operator?->user_id),
            ],
            'password' => [$isUpdate ? 'nullable' : 'required', 'string', 'min:8'],
            'employee_number' => [
                'required',
                'string',
                'max:50',
                Rule::unique('operators', 'employee_number')->ignore($operator?->id),
            ],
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
                'name.required' => 'Nama lengkap operator wajib diisi.',
                'email.required' => 'Alamat email wajib diisi.',
                'email.unique' => 'Alamat email sudah terdaftar.',
                'password.required' => 'Kata sandi awal wajib diisi.',
                'password.min' => 'Kata sandi minimal 8 karakter.',
                'employee_number.required' => 'NIP / Nomor pegawai wajib diisi.',
                'employee_number.unique' => 'NIP / Nomor pegawai sudah terdaftar.',
                'faculty_id.required' => 'Fakultas wajib dipilih.',
                'department_id.required' => 'Program studi wajib dipilih.',
            ],
            $this->safeImageMessages('avatar', 'Foto profil'),
        );
    }
}
