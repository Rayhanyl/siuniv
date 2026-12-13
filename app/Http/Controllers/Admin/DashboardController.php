<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\AdminDashboardService;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        protected AdminDashboardService $dashboardService,
    ) {}

    public function index(): Response
    {
        $activeYear = activeAcademicYear();

        return Inertia::render('Admin/Dashboard', [
            'summary' => $this->dashboardService->getSummary($activeYear),
        ]);
    }
}
