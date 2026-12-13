<?php

namespace App\Http\Controllers\Public;

use App\Enums\StudentStatus;
use App\Http\Controllers\Controller;
use App\Models\Department;
use App\Models\Faculty;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProgramController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->string('search', '')->limit(100, ''));
        $facultySlug = trim((string) $request->string('faculty', ''));
        $degree = trim((string) $request->string('degree', ''));

        $faculties = Faculty::query()
            ->withCount('departments')
            ->orderBy('name')
            ->get();

        $departments = Department::query()
            ->with('faculty:id,name,code,slug')
            ->withCount([
                'courses',
                'teachers',
                'students' => fn ($query) => $query->where('status', StudentStatus::ACTIVE->value),
            ])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($sub) use ($search) {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('code', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            })
            ->when($facultySlug !== '', function ($query) use ($facultySlug) {
                $query->whereHas('faculty', fn ($q) => $q->where('slug', $facultySlug));
            })
            ->when(in_array($degree, ['D3', 'S1', 'S2', 'S3'], true), function ($query) use ($degree) {
                $query->where('degree', $degree);
            })
            ->orderBy('name')
            ->get();

        return Inertia::render('Public/Programs/Index', [
            'faculties' => $faculties,
            'departments' => $departments,
            'filters' => [
                'search' => $search,
                'faculty' => $facultySlug,
                'degree' => $degree,
            ],
        ]);
    }

    public function show(string $slug): Response
    {
        $department = Department::query()
            ->with([
                'faculty:id,name,code,slug,description',
                'teachers' => fn ($query) => $query
                    ->with('user:id,name,avatar')
                    ->orderBy('academic_title')
                    ->orderBy('id'),
                'courses' => fn ($query) => $query
                    ->orderBy('semester')
                    ->orderBy('code'),
            ])
            ->withCount([
                'students' => fn ($query) => $query->where('status', StudentStatus::ACTIVE->value),
            ])
            ->where('slug', $slug)
            ->firstOrFail();

        $relatedDepartments = Department::query()
            ->with('faculty:id,name,code,slug')
            ->where('id', '!=', $department->id)
            ->orderByRaw('CASE WHEN faculty_id = ? THEN 0 ELSE 1 END', [$department->faculty_id])
            ->orderBy('name')
            ->limit(3)
            ->get();

        return Inertia::render('Public/Programs/Show', [
            'department' => $department,
            'relatedDepartments' => $relatedDepartments,
        ]);
    }
}
