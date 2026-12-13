<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Services\TeacherDashboardService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        protected TeacherDashboardService $dashboardService,
    ) {}

    public function index(Request $request): Response
    {
        $teacher = $request->user()->teacher()->with(['department:id,name,code'])->first();
        $activeYear = activeAcademicYear();

        return Inertia::render('Teacher/Dashboard', [
            'department' => $teacher?->department?->only(['id', 'name', 'code']),
            'activeYear' => $activeYear?->only(['id', 'name', 'semester', 'is_grade_open']),
            'summary' => $this->dashboardService->getSummary($teacher, $activeYear),
        ]);
    }
}
