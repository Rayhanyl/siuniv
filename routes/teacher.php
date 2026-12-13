<?php

use App\Http\Controllers\Teacher\AttendanceController;
use App\Http\Controllers\Teacher\DashboardController;
use App\Http\Controllers\Teacher\GradeController;
use App\Http\Controllers\Teacher\GradingConfigController;
use App\Http\Controllers\Teacher\ScheduleController;
use Illuminate\Support\Facades\Route;

Route::prefix('teacher')
    ->name('teacher.')
    ->middleware(['auth', 'active', 'password.changed', 'no_cache', 'role:Teacher'])
    ->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])
            ->name('dashboard');

        Route::get('/schedules', [ScheduleController::class, 'index'])->name('schedules.index');
        Route::get('/schedules/{schedule}', [ScheduleController::class, 'show'])->name('schedules.show');

        Route::prefix('attendances')
            ->name('attendances.')
            ->group(function () {
                Route::get('/', [AttendanceController::class, 'index'])->name('index');
                Route::get('/{schedule}', [AttendanceController::class, 'manage'])->name('manage');
                Route::post('/{schedule}', [AttendanceController::class, 'store'])->name('store');
                Route::get('/{schedule}/export', [AttendanceController::class, 'export'])->name('export');
            });

        Route::prefix('grades')
            ->name('grades.')
            ->group(function () {
                Route::get('/', [GradeController::class, 'index'])->name('index');
                Route::get('/{schedule}', [GradeController::class, 'manage'])->name('manage');
                Route::post('/{schedule}', [GradeController::class, 'store'])->name('store');
                Route::post('/{schedule}/finalize', [GradeController::class, 'finalize'])->name('finalize');
                Route::get('/{schedule}/export', [GradeController::class, 'export'])->name('export');
            });

        Route::prefix('grading-configs')
            ->name('grading-configs.')
            ->group(function () {
                Route::get('/', [GradingConfigController::class, 'index'])->name('index');
                Route::post('/weights', [GradingConfigController::class, 'saveWeight'])->name('weights.save');
                Route::delete('/weights/{gradeWeightConfig}', [GradingConfigController::class, 'destroyWeight'])->name('weights.destroy');
            });
    });
