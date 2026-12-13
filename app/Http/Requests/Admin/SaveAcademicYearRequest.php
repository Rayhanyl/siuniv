<?php

namespace App\Http\Requests\Admin;

use App\Enums\AcademicYearSemester;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveAcademicYearRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('Admin') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $academicYearId = $this->route('academic_year')?->id;

        return [
            'name' => ['required', 'string', 'max:50'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after:start_date'],
            'semester' => [
                'required',
                Rule::in(array_column(AcademicYearSemester::cases(), 'value')),
                Rule::unique('academic_years', 'semester')
                    ->where(fn ($query) => $query->where('name', $this->input('name')))
                    ->ignore($academicYearId),
            ],
            'is_active' => ['required', 'boolean'],
            'is_krs_open' => ['required', 'boolean'],
            'is_grade_open' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Nama tahun akademik wajib diisi (misal 2026/2027).',
            'start_date.required' => 'Tanggal mulai wajib diisi.',
            'end_date.required' => 'Tanggal selesai wajib diisi.',
            'end_date.after' => 'Tanggal selesai harus lebih besar dari tanggal mulai.',
            'semester.required' => 'Semester wajib dipilih.',
            'semester.in' => 'Semester harus Ganjil atau Genap.',
            'semester.unique' => 'Kombinasi tahun akademik dan semester tersebut sudah ada.',
        ];
    }
}
