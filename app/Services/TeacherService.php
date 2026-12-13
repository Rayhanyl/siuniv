<?php

namespace App\Services;

use App\Models\Teachers;
use App\Services\Concerns\ManagesUserAccounts;
use App\Traits\AppliesTableQuery;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TeacherService
{
    use AppliesTableQuery, ManagesUserAccounts;

    public function paginateForIndex(
        Request $request,
        ?int $facultyId = null,
        ?int $departmentId = null,
    ): LengthAwarePaginator {
        $query = Teachers::query()
            ->with(['user:id,name,email,avatar', 'faculty:id,name,code', 'department:id,name,code'])
            ->withCount(['courses', 'schedules']);

        if ($facultyId) {
            $query->where('faculty_id', $facultyId);
        }

        if ($departmentId) {
            $query->where('department_id', $departmentId);
        } elseif ($request->filled('department_id')) {
            $query->where('department_id', (int) $request->input('department_id'));
        }

        $search = trim((string) $request->input('search', ''));
        if ($search !== '') {
            $query->where(function ($sub) use ($search) {
                $sub->where('teacher_number', 'like', "%{$search}%")
                    ->orWhere('academic_title', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($u) => $u
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%"));
            });
        }

        $this->applyTableQuery(
            $query,
            $request,
            [],
            ['id' => 'id', 'teacher_number' => 'teacher_number', 'created_at' => 'created_at'],
            'id',
            'desc',
        );

        return $query->paginate($this->resolvePerPage($request))->withQueryString();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, ?UploadedFile $avatar = null): Teachers
    {
        return DB::transaction(function () use ($data, $avatar) {
            $user = $this->createUserAccount($data, 'Teacher', $avatar);

            return Teachers::query()->create([
                'user_id' => $user->id,
                'faculty_id' => $data['faculty_id'],
                'department_id' => $data['department_id'],
                'teacher_number' => $data['teacher_number'],
                'academic_title' => $data['academic_title'] ?? null,
            ]);
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Teachers $teacher, array $data, ?UploadedFile $avatar = null): Teachers
    {
        return DB::transaction(function () use ($teacher, $data, $avatar) {
            if ($teacher->user) {
                $this->updateUserAccount($teacher->user, $data, $avatar);
            }

            $teacher->update([
                'faculty_id' => $data['faculty_id'],
                'department_id' => $data['department_id'],
                'teacher_number' => $data['teacher_number'],
                'academic_title' => $data['academic_title'] ?? null,
            ]);

            return $teacher;
        });
    }

    public function delete(Teachers $teacher): void
    {
        if ($teacher->courses()->exists() || $teacher->schedules()->exists()) {
            throw ValidationException::withMessages([
                'teacher' => 'Dosen tidak dapat dihapus karena masih mengampu mata kuliah atau jadwal kuliah.',
            ]);
        }

        DB::transaction(function () use ($teacher) {
            $user = $teacher->user;
            $teacher->delete();
            $this->deleteUserAccount($user);
        });
    }
}
