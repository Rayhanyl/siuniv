<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Concerns\HasSafeImageRules;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveFacultyRequest extends FormRequest
{
    use HasSafeImageRules;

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
        $facultyId = $this->route('faculty')?->id;

        return [
            'name' => ['required', 'string', 'max:255'],
            'code' => [
                'required',
                'string',
                'max:20',
                'alpha_dash',
                Rule::unique('faculties', 'code')->ignore($facultyId),
            ],
            'logo' => $this->safeImageRules(),
            'description' => ['nullable', 'string', 'max:5000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return array_merge(
            [
                'name.required' => 'Nama fakultas wajib diisi.',
                'code.required' => 'Kode fakultas wajib diisi.',
                'code.alpha_dash' => 'Kode fakultas hanya boleh berisi huruf, angka, tanda hubung, atau garis bawah.',
                'code.unique' => 'Kode fakultas sudah terdaftar.',
            ],
            $this->safeImageMessages('logo', 'Logo fakultas'),
        );
    }
}
