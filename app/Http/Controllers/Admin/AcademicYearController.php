<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AcademicYearSemester;
use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveAcademicYearRequest;
use App\Models\AcademicYear;
use App\Traits\AppliesTableQuery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AcademicYearController extends Controller
{
    use AppliesTableQuery;

    public function index(Request $request): Response
    {
        $query = AcademicYear::query()->withCount(['schedules', 'fees', 'studyPlans']);

        $this->applyTableQuery(
            $query,
            $request,
            ['name', 'semester'],
            ['id' => 'id', 'name' => 'name', 'start_date' => 'start_date', 'is_active' => 'is_active'],
            'start_date',
            'desc',
        );

        return Inertia::render('Admin/AcademicYears/Index', [
            'academicYears' => $query->paginate($this->resolvePerPage($request))->withQueryString(),
            'filters' => $request->only(['search', 'sort', 'direction', 'per_page']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/AcademicYears/Create', [
            'semesters' => AcademicYearSemester::options(),
        ]);
    }

    public function store(SaveAcademicYearRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['slug'] = $this->generateUniqueSlug("{$data['name']}-{$data['semester']}");

        DB::transaction(function () use ($data) {
            if ($data['is_active']) {
                AcademicYear::query()->where('is_active', true)->update(['is_active' => false]);
            }

            AcademicYear::query()->create($data);
        });

        flashMessage(MessageType::CREATED->message('tahun akademik'));

        return redirect()->route('admin.academic-years.index');
    }

    public function edit(AcademicYear $academicYear): Response
    {
        return Inertia::render('Admin/AcademicYears/Edit', [
            'academicYear' => $academicYear,
            'semesters' => AcademicYearSemester::options(),
        ]);
    }

    public function update(SaveAcademicYearRequest $request, AcademicYear $academicYear): RedirectResponse
    {
        $data = $request->validated();
        $data['slug'] = $this->generateUniqueSlug("{$data['name']}-{$data['semester']}", $academicYear->id);

        if ($academicYear->is_active && ! $data['is_active']) {
            $otherActiveExists = AcademicYear::query()
                ->where('id', '!=', $academicYear->id)
                ->where('is_active', true)
                ->exists();

            if (! $otherActiveExists) {
                throw ValidationException::withMessages([
                    'is_active' => 'Tidak dapat menonaktifkan satu-satunya tahun akademik aktif. Aktifkan tahun akademik lain terlebih dahulu.',
                ]);
            }
        }

        DB::transaction(function () use ($academicYear, $data) {
            if ($data['is_active']) {
                AcademicYear::query()
                    ->where('id', '!=', $academicYear->id)
                    ->where('is_active', true)
                    ->update(['is_active' => false]);
            }

            $academicYear->update($data);
        });

        flashMessage(MessageType::UPDATED->message('tahun akademik'));

        return redirect()->route('admin.academic-years.index');
    }

    public function destroy(AcademicYear $academicYear): RedirectResponse
    {
        if ($academicYear->is_active) {
            flashMessage('Tahun akademik yang sedang aktif tidak dapat dihapus.', 'error');

            return redirect()->route('admin.academic-years.index');
        }

        if ($academicYear->schedules()->exists() || $academicYear->fees()->exists() || $academicYear->studyPlans()->exists()) {
            flashMessage(
                'Tahun akademik tidak dapat dihapus karena sudah dipakai pada jadwal, tagihan UKT, atau KRS.',
                'error',
            );

            return redirect()->route('admin.academic-years.index');
        }

        $academicYear->delete();

        flashMessage(MessageType::DELETED->message('tahun akademik'));

        return redirect()->route('admin.academic-years.index');
    }

    protected function generateUniqueSlug(string $source, ?int $ignoreId = null): string
    {
        $base = Str::slug($source) ?: 'tahun-akademik';
        $slug = $base;
        $counter = 2;

        while (
            AcademicYear::query()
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
