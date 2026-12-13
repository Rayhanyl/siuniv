<?php

namespace App\Http\Requests\Academic;

use Illuminate\Foundation\Http\FormRequest;

class SaveGradesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('Teacher') && $this->user()?->teacher !== null;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'category' => trim((string) $this->input('category', '')),
            'section' => $this->filled('section') ? (int) $this->input('section') : null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'category' => ['required', 'string', 'max:50'],
            'section' => ['nullable', 'integer', 'min:1', 'max:20'],
            'grades' => ['required', 'array', 'min:1'],
            'grades.*.student_id' => ['required', 'integer', 'exists:students,id'],
            'grades.*.grade' => ['required', 'numeric', 'min:0', 'max:100'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'category.required' => 'Kategori penilaian wajib dipilih.',
            'section.min' => 'Sesi penilaian minimal 1.',
            'section.max' => 'Sesi penilaian maksimal 20.',
            'grades.required' => 'Daftar nilai mahasiswa wajib diisi.',
            'grades.*.student_id.required' => 'ID mahasiswa tidak valid.',
            'grades.*.grade.required' => 'Nilai wajib diisi untuk seluruh mahasiswa.',
            'grades.*.grade.numeric' => 'Nilai harus berupa angka.',
            'grades.*.grade.min' => 'Nilai minimal 0.',
            'grades.*.grade.max' => 'Nilai maksimal 100.',
        ];
    }
}
