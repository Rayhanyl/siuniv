<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Schedule;
use App\Services\ScheduleService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ScheduleController extends Controller
{
    public function __construct(
        protected ScheduleService $scheduleService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Schedule::class);
        $student = $request->user()->student()->with(['department:id,name,code'])->firstOrFail();
        $activeYear = activeAcademicYear();
        $data = $this->scheduleService->getStudentSemesterSchedules($student, $activeYear);

        return Inertia::render('Student/Schedules/Index', [
            'activeYear' => $activeYear?->only(['id', 'name', 'semester']),
            'department' => $student->department?->only(['id', 'name', 'code']),
            'schedules' => $data['schedules'],
            'enrolledScheduleIds' => $data['enrolled_schedule_ids'],
        ]);
    }
}
