<?php

namespace App\Http\Controllers\Admin;

use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveDepartmentRequest;
use App\Models\Department;
use App\Models\Faculty;
use App\Traits\AppliesTableQuery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class DepartmentController extends Controller
{
    use AppliesTableQuery;

    public function index(Request $request): Response
    {
        $query = Department::query()
            ->with('faculty:id,name,code')
            ->withCount(['students', 'courses']);

        if ($request->filled('faculty_id')) {
            $query->where('faculty_id', (int) $request->input('faculty_id'));
        }

        if ($request->filled('degree')) {
            $query->where('degree', $request->string('degree')->trim()->value());
        }

        $this->applyTableQuery(
            $query,
            $request,
            ['name', 'code', 'accreditation'],
            ['id' => 'id', 'name' => 'name', 'code' => 'code', 'degree' => 'degree'],
            'name',
            'asc',
        );

        return Inertia::render('Admin/Departments/Index', [
            'departments' => $query->paginate($this->resolvePerPage($request))->withQueryString(),
            'filters' => $request->only(['search', 'faculty_id', 'degree', 'sort', 'direction', 'per_page']),
            'faculties' => Faculty::query()->orderBy('name')->get(['id', 'name', 'code']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Departments/Create', [
            'faculties' => Faculty::query()->orderBy('name')->get(['id', 'name', 'code']),
        ]);
    }

    public function store(SaveDepartmentRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['slug'] = $this->generateUniqueSlug($data['name']);

        Department::query()->create($data);

        flashMessage(MessageType::CREATED->message('program studi'));

        return redirect()->route('admin.departments.index');
    }

    public function edit(Department $department): Response
    {
        return Inertia::render('Admin/Departments/Edit', [
            'department' => $department,
            'faculties' => Faculty::query()->orderBy('name')->get(['id', 'name', 'code']),
        ]);
    }

    public function update(SaveDepartmentRequest $request, Department $department): RedirectResponse
    {
        $data = $request->validated();
        $data['slug'] = $this->generateUniqueSlug($data['name'], $department->id);

        $department->update($data);

        flashMessage(MessageType::UPDATED->message('program studi'));

        return redirect()->route('admin.departments.index');
    }

    public function destroy(Department $department): RedirectResponse
    {
        if ($department->students()->exists() || $department->courses()->exists()) {
            flashMessage(
                'Program studi tidak dapat dihapus karena masih memiliki mahasiswa atau mata kuliah terdaftar.',
                'error',
            );

            return redirect()->route('admin.departments.index');
        }

        $department->delete();

        flashMessage(MessageType::DELETED->message('program studi'));

        return redirect()->route('admin.departments.index');
    }

    protected function generateUniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name) ?: 'prodi';
        $slug = $base;
        $counter = 2;

        while (
            Department::query()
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
