<?php

namespace App\Services;

use App\Models\Student;
use App\Services\Concerns\ManagesUserAccounts;
use App\Traits\AppliesTableQuery;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StudentService
{
    use AppliesTableQuery, ManagesUserAccounts;

    public function paginateForIndex(
        Request $request,
        ?int $facultyId = null,
        ?int $departmentId = null,
    ): LengthAwarePaginator {
        $query = Student::query()
            ->with([
                'user:id,name,email,avatar',
                'faculty:id,name,code',
                'department:id,name,code',
                'classroom:id,name',
                'feeGroup:id,group,amount',
            ]);

        if ($facultyId) {
            $query->where('faculty_id', $facultyId);
        }

        if ($departmentId) {
            $query->where('department_id', $departmentId);
        } elseif ($request->filled('department_id')) {
            $query->where('department_id', (int) $request->input('department_id'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->string('status')->trim()->value());
        }

        if ($request->filled('batch')) {
            $query->where('batch', (int) $request->input('batch'));
        }

        $search = trim((string) $request->input('search', ''));
        if ($search !== '') {
            $query->where(function ($sub) use ($search) {
                $sub->where('student_number', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($u) => $u
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%"));
            });
        }

        $this->applyTableQuery(
            $query,
            $request,
            [],
            [
                'id' => 'id',
                'student_number' => 'student_number',
                'batch' => 'batch',
                'semester' => 'semester',
                'status' => 'status',
            ],
            'id',
            'desc',
        );

        return $query->paginate($this->resolvePerPage($request))->withQueryString();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, ?UploadedFile $avatar = null): Student
    {
        return DB::transaction(function () use ($data, $avatar) {
            $user = $this->createUserAccount($data, 'Student', $avatar);

            return Student::query()->create([
                'user_id' => $user->id,
                'faculty_id' => $data['faculty_id'],
                'department_id' => $data['department_id'],
                'classroom_id' => $data['classroom_id'] ?? null,
                'fee_group_id' => $data['fee_group_id'],
                'student_number' => $data['student_number'],
                'semester' => (int) $data['semester'],
                'batch' => (int) $data['batch'],
                'status' => $data['status'],
            ]);
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Student $student, array $data, ?UploadedFile $avatar = null): Student
    {
        return DB::transaction(function () use ($student, $data, $avatar) {
            if ($student->user) {
                $this->updateUserAccount($student->user, $data, $avatar);
            }

            $student->update([
                'faculty_id' => $data['faculty_id'],
                'department_id' => $data['department_id'],
                'classroom_id' => $data['classroom_id'] ?? null,
                'fee_group_id' => $data['fee_group_id'],
                'student_number' => $data['student_number'],
                'semester' => (int) $data['semester'],
                'batch' => (int) $data['batch'],
                'status' => $data['status'],
            ]);

            return $student;
        });
    }

    public function delete(Student $student): void
    {
        if ($student->fees()->exists() || $student->studyPlans()->exists()) {
            throw ValidationException::withMessages([
                'student' => 'Mahasiswa tidak dapat dihapus permanen karena telah memiliki riwayat tagihan UKT atau KRS. Ubah status menjadi Non-Aktif atau Lulus.',
            ]);
        }

        DB::transaction(function () use ($student) {
            $user = $student->user;
            $student->delete();
            $this->deleteUserAccount($user);
        });
    }
}
