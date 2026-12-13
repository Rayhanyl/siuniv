<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Services\StudentDashboardService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        protected StudentDashboardService $dashboardService,
    ) {}

    public function index(Request $request): Response
    {
        $student = $request->user()->student()->with(['department:id,name,code', 'classroom:id,name'])->first();
        $activeYear = activeAcademicYear();

        return Inertia::render('Student/Dashboard', [
            'student' => $student?->only(['id', 'student_number', 'semester', 'batch', 'status', 'department', 'classroom']),
            'activeYear' => $activeYear?->only(['id', 'name', 'semester', 'is_krs_open']),
            'summary' => $this->dashboardService->getSummary($student, $activeYear),
        ]);
    }
}
