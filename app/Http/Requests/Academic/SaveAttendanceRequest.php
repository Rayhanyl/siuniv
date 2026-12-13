<?php

namespace App\Http\Requests\Academic;

use Illuminate\Foundation\Http\FormRequest;

class SaveAttendanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('Teacher') && $this->user()?->teacher !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'section' => ['required', 'integer', 'min:1', 'max:32'],
            'attendances' => ['required', 'array', 'min:1'],
            'attendances.*.student_id' => ['required', 'integer', 'exists:students,id'],
            'attendances.*.status' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'section.required' => 'Pertemuan ke-berapa wajib dipilih.',
            'section.min' => 'Pertemuan minimal 1.',
            'section.max' => 'Pertemuan maksimal 32.',
            'attendances.required' => 'Daftar presensi mahasiswa tidak boleh kosong.',
            'attendances.*.student_id.required' => 'ID mahasiswa wajib valid.',
            'attendances.*.status.required' => 'Status kehadiran tiap mahasiswa wajib ditentukan.',
        ];
    }
}
