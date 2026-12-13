<?php

namespace App\Http\Controllers\Admin;

use App\Enums\GradingScope;
use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\SaveGradeScaleRequest;
use App\Http\Requests\Academic\SaveGradeWeightConfigRequest;
use App\Models\AcademicYear;
use App\Models\Course;
use App\Models\Department;
use App\Models\GradeWeightConfig;
use App\Services\GradingConfigService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class GradingConfigController extends Controller
{
    public function __construct(
        protected GradingConfigService $gradingConfigService,
    ) {}

    public function index(): Response
    {
        return Inertia::render('Admin/GradingConfigs/Index', [
            'weightConfigs' => $this->gradingConfigService->getWeightConfigs(),
            'scaleSets' => $this->gradingConfigService->getScaleSets(),
            'scopes' => GradingScope::options(),
            'departments' => Department::query()->orderBy('name')->get(['id', 'name', 'code']),
            'courses' => Course::query()->orderBy('code')->get(['id', 'department_id', 'code', 'name']),
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'semester']),
        ]);
    }

    public function saveWeight(SaveGradeWeightConfigRequest $request): RedirectResponse
    {
        $this->gradingConfigService->saveWeightConfig($request->validated());

        flashMessage(MessageType::UPDATED->message('konfigurasi bobot nilai'));

        return redirect()->route('admin.grading-configs.index');
    }

    public function destroyWeight(GradeWeightConfig $gradeWeightConfig): RedirectResponse
    {
        $this->authorize('deleteWeight', $gradeWeightConfig);
        $this->gradingConfigService->deleteWeightConfig($gradeWeightConfig);

        flashMessage(MessageType::DELETED->message('konfigurasi bobot nilai'));

        return redirect()->route('admin.grading-configs.index');
    }

    public function saveScale(SaveGradeScaleRequest $request): RedirectResponse
    {
        $this->gradingConfigService->saveScaleSet($request->validated());

        flashMessage(MessageType::UPDATED->message('skala nilai huruf'));

        return redirect()->route('admin.grading-configs.index');
    }

    public function destroyDepartmentScale(Department $department): RedirectResponse
    {
        $this->authorize('deleteDepartmentScale', [GradeWeightConfig::class, $department->id]);
        $this->gradingConfigService->deleteDepartmentScaleSet($department->id);

        flashMessage(MessageType::DELETED->message('override skala nilai prodi'));

        return redirect()->route('admin.grading-configs.index');
    }
}
