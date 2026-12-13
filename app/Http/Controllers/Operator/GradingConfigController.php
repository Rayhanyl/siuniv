<?php

namespace App\Http\Controllers\Operator;

use App\Enums\GradingScope;
use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\SaveGradeScaleRequest;
use App\Http\Requests\Academic\SaveGradeWeightConfigRequest;
use App\Models\AcademicYear;
use App\Models\Course;
use App\Models\GradeWeightConfig;
use App\Services\GradingConfigService;
use App\Traits\HasAcademicScope;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class GradingConfigController extends Controller
{
    use HasAcademicScope;

    public function __construct(
        protected GradingConfigService $gradingConfigService,
    ) {}

    public function index(): Response
    {
        $operator = $this->currentOperator();
        $departmentId = $operator?->department_id;

        return Inertia::render('Operator/GradingConfigs/Index', [
            'weightConfigs' => $this->gradingConfigService->getWeightConfigs($departmentId),
            'scaleSets' => $this->gradingConfigService->getScaleSets($departmentId),
            'scopes' => collect(GradingScope::options())
                ->reject(fn ($item) => $item['value'] === GradingScope::GLOBAL->value)
                ->values()
                ->all(),
            'courses' => Course::query()
                ->where('department_id', $departmentId)
                ->orderBy('code')
                ->get(['id', 'department_id', 'code', 'name']),
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'semester']),
            'lockedScope' => [
                'faculty_id' => $operator?->faculty_id,
                'department_id' => $operator?->department_id,
                'faculty_name' => $operator?->faculty?->name,
                'department_name' => $operator?->department?->name,
            ],
        ]);
    }

    public function saveWeight(SaveGradeWeightConfigRequest $request): RedirectResponse
    {
        $this->gradingConfigService->saveWeightConfig($request->validated());

        flashMessage(MessageType::UPDATED->message('konfigurasi bobot nilai'));

        return redirect()->route('operator.grading-configs.index');
    }

    public function destroyWeight(GradeWeightConfig $gradeWeightConfig): RedirectResponse
    {
        $this->authorize('deleteWeight', $gradeWeightConfig);
        $this->gradingConfigService->deleteWeightConfig($gradeWeightConfig);

        flashMessage(MessageType::DELETED->message('konfigurasi bobot nilai'));

        return redirect()->route('operator.grading-configs.index');
    }

    public function saveScale(SaveGradeScaleRequest $request): RedirectResponse
    {
        $this->gradingConfigService->saveScaleSet($request->validated());

        flashMessage(MessageType::UPDATED->message('skala nilai huruf prodi'));

        return redirect()->route('operator.grading-configs.index');
    }

    public function destroyDepartmentScale(): RedirectResponse
    {
        $operator = $this->currentOperator();
        abort_unless($operator, 403);

        $this->authorize('deleteDepartmentScale', [GradeWeightConfig::class, (int) $operator->department_id]);
        $this->gradingConfigService->deleteDepartmentScaleSet((int) $operator->department_id);

        flashMessage(MessageType::DELETED->message('override skala nilai prodi'));

        return redirect()->route('operator.grading-configs.index');
    }
}
