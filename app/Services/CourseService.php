<?php

namespace App\Services;

use App\Models\Course;
use App\Traits\AppliesTableQuery;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class CourseService
{
    use AppliesTableQuery;

    public function paginateForIndex(
        Request $request,
        ?int $facultyId = null,
        ?int $departmentId = null,
    ): LengthAwarePaginator {
        $query = Course::query()
            ->with([
                'faculty:id,name,code',
                'department:id,name,code',
                'teacher.user:id,name',
                'academicYear:id,name,semester',
            ])
            ->withCount('schedules');

        if ($facultyId) {
            $query->where('faculty_id', $facultyId);
        }

        if ($departmentId) {
            $query->where('department_id', $departmentId);
        } elseif ($request->filled('department_id')) {
            $query->where('department_id', (int) $request->input('department_id'));
        }

        if ($request->filled('semester')) {
            $query->where('semester', (int) $request->input('semester'));
        }

        $this->applyTableQuery(
            $query,
            $request,
            ['code', 'name'],
            [
                'id' => 'id',
                'code' => 'code',
                'name' => 'name',
                'credit' => 'credit',
                'semester' => 'semester',
            ],
            'semester',
            'asc',
        );

        return $query->paginate($this->resolvePerPage($request))->withQueryString();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Course
    {
        $data['code'] = strtoupper(trim($data['code']));

        return Course::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Course $course, array $data): Course
    {
        $data['code'] = strtoupper(trim($data['code']));
        $course->update($data);

        return $course;
    }

    public function delete(Course $course): void
    {
        if ($course->schedules()->exists() || $course->studyResultGrades()->exists()) {
            throw ValidationException::withMessages([
                'course' => 'Mata kuliah tidak dapat dihapus karena masih digunakan pada jadwal atau riwayat nilai.',
            ]);
        }

        $course->delete();
    }
}
