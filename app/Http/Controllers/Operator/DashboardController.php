<?php

namespace App\Http\Controllers\Operator;

use App\Http\Controllers\Controller;
use App\Services\OperatorDashboardService;
use App\Traits\HasAcademicScope;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    use HasAcademicScope;

    public function __construct(
        protected OperatorDashboardService $dashboardService,
    ) {}

    public function index(): Response
    {
        $activeYear = activeAcademicYear();
        $operator = $this->currentOperator()?->loadMissing(['faculty:id,name', 'department:id,name,code']);

        return Inertia::render('Operator/Dashboard', [
            'summary' => $this->dashboardService->getSummary($operator, $activeYear),
            'activeYear' => $activeYear?->only(['id', 'name', 'semester', 'is_krs_open', 'start_date', 'end_date']),
        ]);
    }
}
