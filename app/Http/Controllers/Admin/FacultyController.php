<?php

namespace App\Http\Controllers\Admin;

use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveFacultyRequest;
use App\Models\Faculty;
use App\Traits\AppliesTableQuery;
use App\Traits\Hasfile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class FacultyController extends Controller
{
    use AppliesTableQuery, Hasfile;

    public function index(Request $request): Response
    {
        $query = Faculty::query()->withCount(['departments', 'students']);

        $this->applyTableQuery(
            $query,
            $request,
            ['name', 'code'],
            ['id' => 'id', 'name' => 'name', 'code' => 'code', 'created_at' => 'created_at'],
            'name',
            'asc',
        );

        return Inertia::render('Admin/Faculties/Index', [
            'faculties' => $query->paginate($this->resolvePerPage($request))->withQueryString(),
            'filters' => $request->only(['search', 'sort', 'direction', 'per_page']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Faculties/Create');
    }

    public function store(SaveFacultyRequest $request): RedirectResponse
    {
        $data = $request->safe()->except(['logo']);
        $data['slug'] = $this->generateUniqueSlug($data['name']);
        $data['logo'] = $this->upload_file($request, 'logo', 'faculties');

        Faculty::query()->create($data);

        flashMessage(MessageType::CREATED->message('fakultas'));

        return redirect()->route('admin.faculties.index');
    }

    public function edit(Faculty $faculty): Response
    {
        return Inertia::render('Admin/Faculties/Edit', [
            'faculty' => $faculty,
        ]);
    }

    public function update(SaveFacultyRequest $request, Faculty $faculty): RedirectResponse
    {
        $data = $request->safe()->except(['logo']);
        $data['slug'] = $this->generateUniqueSlug($data['name'], $faculty->id);
        $data['logo'] = $this->update_file($request, $faculty, 'logo', 'faculties');

        $faculty->update($data);

        flashMessage(MessageType::UPDATED->message('fakultas'));

        return redirect()->route('admin.faculties.index');
    }

    public function destroy(Faculty $faculty): RedirectResponse
    {
        if ($faculty->departments()->exists() || $faculty->students()->exists()) {
            flashMessage(
                'Fakultas tidak dapat dihapus karena masih memiliki program studi atau mahasiswa aktif.',
                'error',
            );

            return redirect()->route('admin.faculties.index');
        }

        $this->delete_file($faculty, 'logo');
        $faculty->delete();

        flashMessage(MessageType::DELETED->message('fakultas'));

        return redirect()->route('admin.faculties.index');
    }

    protected function generateUniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name) ?: 'fakultas';
        $slug = $base;
        $counter = 2;

        while (
            Faculty::query()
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
