<?php

use App\Http\Controllers\Student\AttendanceController;
use App\Http\Controllers\Student\DashboardController;
use App\Http\Controllers\Student\FeeController;
use App\Http\Controllers\Student\ScheduleController;
use App\Http\Controllers\Student\StudyPlanController;
use App\Http\Controllers\Student\StudyResultController;
use Illuminate\Support\Facades\Route;

Route::prefix('student')
    ->name('student.')
    ->middleware(['auth', 'active', 'password.changed', 'no_cache', 'role:Student'])
    ->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])
            ->name('dashboard');

        Route::get('/schedules', [ScheduleController::class, 'index'])->name('schedules.index');
        Route::get('/attendances', [AttendanceController::class, 'index'])->name('attendances.index');

        Route::prefix('fees')
            ->name('fees.')
            ->group(function () {
                Route::get('/', [FeeController::class, 'index'])->name('index');
                Route::get('/{fee}', [FeeController::class, 'show'])->name('show');
                Route::get('/{fee}/receipt', [FeeController::class, 'receipt'])->name('receipt');
                Route::post('/{fee}/pay', [FeeController::class, 'pay'])
                    ->middleware('throttle:10,1')
                    ->name('pay');
                Route::delete('/{fee}/installments/{installment}', [FeeController::class, 'cancelInstallment'])->name('cancel');
                Route::post('/{fee}/installments/{installment}/sync', [FeeController::class, 'syncInstallment'])->name('sync');
            });

        Route::prefix('study-plans')
            ->name('study-plans.')
            ->group(function () {
                Route::get('/', [StudyPlanController::class, 'index'])->name('index');
                Route::post('/', [StudyPlanController::class, 'store'])->name('store');
                Route::get('/{studyPlan}/card', [StudyPlanController::class, 'card'])->name('card');
            });

        Route::prefix('study-results')
            ->name('study-results.')
            ->group(function () {
                Route::get('/', [StudyResultController::class, 'index'])->name('index');
                Route::get('/{studyResult}', [StudyResultController::class, 'show'])->name('show');
                Route::get('/{studyResult}/pdf', [StudyResultController::class, 'pdf'])->name('pdf');
            });
    });
