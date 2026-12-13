<?php

namespace App\Http\Controllers\Teacher;

use App\Enums\GradingScope;
use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\SaveGradeWeightConfigRequest;
use App\Models\AcademicYear;
use App\Models\Course;
use App\Models\GradeWeightConfig;
use App\Models\Schedule;
use App\Services\GradingConfigService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GradingConfigController extends Controller
{
    public function __construct(
        protected GradingConfigService $gradingConfigService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', GradeWeightConfig::class);
        $teacher = $request->user()->teacher()->firstOrFail();

        $taughtCourseIds = Schedule::query()
            ->where('teacher_id', $teacher->id)
            ->pluck('course_id')
            ->merge(
                Course::query()->where('teacher_id', $teacher->id)->pluck('id'),
            )
            ->unique()
            ->values();

        $courses = Course::query()
            ->whereIn('id', $taughtCourseIds)
            ->orderBy('code')
            ->get(['id', 'department_id', 'code', 'name']);

        $weightConfigs = GradeWeightConfig::query()
            ->with(['course:id,code,name,department_id', 'academicYear:id,name,semester'])
            ->where('scope_type', GradingScope::COURSE->value)
            ->whereIn('course_id', $taughtCourseIds)
            ->orderByDesc('id')
            ->get();

        return Inertia::render('Teacher/GradingConfigs/Index', [
            'weightConfigs' => $weightConfigs,
            'courses' => $courses,
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'semester']),
        ]);
    }

    public function saveWeight(SaveGradeWeightConfigRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['scope_type'] = GradingScope::COURSE->value;

        $this->gradingConfigService->saveWeightConfig($data);

        flashMessage(MessageType::UPDATED->message('bobot penilaian mata kuliah'));

        return redirect()->route('teacher.grading-configs.index');
    }

    public function destroyWeight(GradeWeightConfig $gradeWeightConfig): RedirectResponse
    {
        $this->authorize('deleteWeight', $gradeWeightConfig);
        $this->gradingConfigService->deleteWeightConfig($gradeWeightConfig);

        flashMessage(MessageType::DELETED->message('bobot penilaian mata kuliah'));

        return redirect()->route('teacher.grading-configs.index');
    }
}
