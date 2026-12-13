<?php

namespace App\Services;

use App\Models\Classroom;
use App\Traits\AppliesTableQuery;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ClassroomService
{
    use AppliesTableQuery;

    public function paginateForIndex(
        Request $request,
        ?int $facultyId = null,
        ?int $departmentId = null,
    ): LengthAwarePaginator {
        $query = Classroom::query()
            ->with(['faculty:id,name,code', 'department:id,name,code', 'academicYear:id,name,semester'])
            ->withCount(['students', 'schedules']);

        if ($facultyId) {
            $query->where('faculty_id', $facultyId);
        }

        if ($departmentId) {
            $query->where('department_id', $departmentId);
        } elseif ($request->filled('department_id')) {
            $query->where('department_id', (int) $request->input('department_id'));
        }

        if ($request->filled('academic_year_id')) {
            $query->where('academic_year_id', (int) $request->input('academic_year_id'));
        }

        $this->applyTableQuery(
            $query,
            $request,
            ['name', 'slug'],
            ['id' => 'id', 'name' => 'name', 'created_at' => 'created_at'],
            'id',
            'desc',
        );

        return $query->paginate($this->resolvePerPage($request))->withQueryString();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Classroom
    {
        $data['slug'] = $this->generateUniqueSlug($data['name'], (int) $data['department_id']);

        return Classroom::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Classroom $classroom, array $data): Classroom
    {
        $data['slug'] = $this->generateUniqueSlug(
            $data['name'],
            (int) $data['department_id'],
            $classroom->id,
        );

        $classroom->update($data);

        return $classroom;
    }

    public function delete(Classroom $classroom): void
    {
        if ($classroom->students()->exists() || $classroom->schedules()->exists()) {
            throw ValidationException::withMessages([
                'classroom' => 'Kelas tidak dapat dihapus karena masih memiliki mahasiswa atau jadwal kuliah terkait.',
            ]);
        }

        $classroom->delete();
    }

    protected function generateUniqueSlug(string $name, int $departmentId, ?int $ignoreId = null): string
    {
        $base = Str::slug("{$name}-{$departmentId}") ?: 'kelas';
        $slug = $base;
        $counter = 2;

        while (
            Classroom::query()
                ->where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
