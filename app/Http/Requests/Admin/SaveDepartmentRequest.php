<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveDepartmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('Admin') ?? false;
    }

    protected function prepareForValidation(): void
    {
        if ($this->filled('code')) {
            $this->merge([
                'code' => strtolower(trim((string) $this->input('code'))),
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $departmentId = $this->route('department')?->id;

        return [
            'faculty_id' => ['required', 'exists:faculties,id'],
            'name' => ['required', 'string', 'max:255'],
            'code' => [
                'required',
                'string',
                'max:20',
                'alpha_dash',
                Rule::unique('departments', 'code')->ignore($departmentId),
            ],
            'degree' => ['required', Rule::in(['D3', 'S1', 'S2', 'S3'])],
            'accreditation' => ['nullable', 'string', 'max:50'],
            'description' => ['nullable', 'string', 'max:5000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'faculty_id.required' => 'Fakultas wajib dipilih.',
            'faculty_id.exists' => 'Fakultas tidak ditemukan.',
            'name.required' => 'Nama program studi wajib diisi.',
            'code.required' => 'Kode program studi wajib diisi.',
            'code.alpha_dash' => 'Kode program studi hanya boleh berisi huruf, angka, tanda hubung, atau garis bawah.',
            'code.unique' => 'Kode program studi sudah terdaftar.',
            'degree.required' => 'Jenjang studi wajib dipilih.',
            'degree.in' => 'Jenjang studi harus D3, S1, S2, atau S3.',
        ];
    }
}
