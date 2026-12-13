<?php

namespace App\Services;

use App\Models\Operator;
use App\Services\Concerns\ManagesUserAccounts;
use App\Traits\AppliesTableQuery;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class OperatorService
{
    use AppliesTableQuery, ManagesUserAccounts;

    public function paginateForIndex(Request $request): LengthAwarePaginator
    {
        $query = Operator::query()
            ->with(['user:id,name,email,avatar', 'faculty:id,name,code', 'department:id,name,code']);

        if ($request->filled('faculty_id')) {
            $query->where('faculty_id', (int) $request->input('faculty_id'));
        }

        if ($request->filled('department_id')) {
            $query->where('department_id', (int) $request->input('department_id'));
        }

        $search = trim((string) $request->input('search', ''));
        if ($search !== '') {
            $query->where(function ($sub) use ($search) {
                $sub->where('employee_number', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($u) => $u
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%"));
            });
        }

        $this->applyTableQuery(
            $query,
            $request,
            [],
            ['id' => 'id', 'employee_number' => 'employee_number', 'created_at' => 'created_at'],
            'id',
            'desc',
        );

        return $query->paginate($this->resolvePerPage($request))->withQueryString();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, ?UploadedFile $avatar = null): Operator
    {
        return DB::transaction(function () use ($data, $avatar) {
            $user = $this->createUserAccount($data, 'Operator', $avatar);

            return Operator::query()->create([
                'user_id' => $user->id,
                'faculty_id' => $data['faculty_id'],
                'department_id' => $data['department_id'],
                'employee_number' => $data['employee_number'],
            ]);
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Operator $operator, array $data, ?UploadedFile $avatar = null): Operator
    {
        return DB::transaction(function () use ($operator, $data, $avatar) {
            if ($operator->user) {
                $this->updateUserAccount($operator->user, $data, $avatar);
            }

            $operator->update([
                'faculty_id' => $data['faculty_id'],
                'department_id' => $data['department_id'],
                'employee_number' => $data['employee_number'],
            ]);

            return $operator;
        });
    }

    public function delete(Operator $operator): void
    {
        DB::transaction(function () use ($operator) {
            $user = $operator->user;
            $operator->delete();
            $this->deleteUserAccount($user);
        });
    }
}
