<?php

namespace App\Http\Requests\Academic;

use App\Enums\ScheduleDay;
use App\Models\Classroom;
use App\Models\Course;
use App\Models\Department;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SaveScheduleRequest extends FormRequest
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

        $startTime = trim((string) $this->input('start_time', ''));
        $endTime = trim((string) $this->input('end_time', ''));

        $this->merge([
            'room' => trim((string) $this->input('room', '')),
            'start_time' => strlen($startTime) >= 5 ? substr($startTime, 0, 5) : $startTime,
            'end_time' => strlen($endTime) >= 5 ? substr($endTime, 0, 5) : $endTime,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'faculty_id' => ['required', 'exists:faculties,id'],
            'department_id' => ['required', 'exists:departments,id'],
            'academic_year_id' => ['required', 'exists:academic_years,id'],
            'course_id' => ['required', 'exists:courses,id'],
            'teacher_id' => ['required', 'exists:teachers,id'],
            'classroom_id' => ['required', 'exists:classrooms,id'],
            'room' => ['required', 'string', 'max:100'],
            'day_of_week' => ['required', Rule::in(array_column(ScheduleDay::cases(), 'value'))],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'quota' => ['required', 'integer', 'min:1', 'max:500'],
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

            $validCourse = Course::query()
                ->where('id', $this->input('course_id'))
                ->where('department_id', $this->input('department_id'))
                ->exists();

            if (! $validCourse) {
                $validator->errors()->add('course_id', 'Mata kuliah harus berasal dari program studi yang dipilih.');
            }

            $validClassroom = Classroom::query()
                ->where('id', $this->input('classroom_id'))
                ->where('department_id', $this->input('department_id'))
                ->where('academic_year_id', $this->input('academic_year_id'))
                ->exists();

            if (! $validClassroom) {
                $validator->errors()->add('classroom_id', 'Kelas harus berada pada program studi dan tahun akademik yang dipilih.');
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
            'course_id.required' => 'Mata kuliah wajib dipilih.',
            'teacher_id.required' => 'Dosen pengampu wajib dipilih.',
            'classroom_id.required' => 'Kelas wajib dipilih.',
            'room.required' => 'Ruangan kuliah wajib diisi (isi "Daring" untuk kelas online).',
            'day_of_week.required' => 'Hari kuliah wajib dipilih.',
            'day_of_week.in' => 'Hari kuliah tidak valid.',
            'start_time.required' => 'Jam mulai wajib diisi.',
            'start_time.date_format' => 'Format jam mulai harus JJ:MM.',
            'end_time.required' => 'Jam selesai wajib diisi.',
            'end_time.date_format' => 'Format jam selesai harus JJ:MM.',
            'end_time.after' => 'Jam selesai harus lebih akhir dari jam mulai.',
            'quota.required' => 'Kuota kelas wajib diisi.',
            'quota.min' => 'Kuota kelas minimal 1 mahasiswa.',
            'quota.max' => 'Kuota kelas maksimal 500 mahasiswa.',
        ];
    }
}
