<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardRedirectController extends Controller
{
    public function __invoke(Request $request): RedirectResponse|Response
    {
        $user = $request->user();

        if ($user?->hasRole('Admin')) {
            return redirect()->route('admin.dashboard');
        }

        if ($user?->hasRole('Operator')) {
            return redirect()->route('operator.dashboard');
        }

        if ($user?->hasRole('Teacher')) {
            return redirect()->route('teacher.dashboard');
        }

        if ($user?->hasRole('Student')) {
            return redirect()->route('student.dashboard');
        }

        return Inertia::render('Dashboard');
    }
}
