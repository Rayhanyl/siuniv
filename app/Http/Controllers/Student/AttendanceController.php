<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Services\AttendanceService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    public function __construct(
        protected AttendanceService $attendanceService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Attendance::class);
        $student = $request->user()->student()->with('department:id,name')->firstOrFail();
        $activeYear = activeAcademicYear();

        return Inertia::render('Student/Attendances/Index', [
            'activeYear' => $activeYear?->only(['id', 'name', 'semester']),
            'department' => $student->department?->only(['id', 'name']),
            'recap' => $this->attendanceService->getStudentAttendanceRecap($student, $activeYear),
        ]);
    }
}
