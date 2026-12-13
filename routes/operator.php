<?php

use App\Http\Controllers\Operator\ClassroomController;
use App\Http\Controllers\Operator\CourseController;
use App\Http\Controllers\Operator\GradingConfigController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::prefix('operator')
    ->name('operator.')
    ->middleware(['auth', 'active', 'password.changed', 'no_cache', 'role:Operator'])
    ->group(function () {
        Route::get('/dashboard', fn () => Inertia::render('Dashboard', ['roleLabel' => 'Operator Fakultas / Prodi']))
            ->name('dashboard');

        Route::resource('classrooms', ClassroomController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::resource('courses', CourseController::class)->except(['show']);

        Route::prefix('grading-configs')
            ->name('grading-configs.')
            ->group(function () {
                Route::get('/', [GradingConfigController::class, 'index'])->name('index');
                Route::post('/weights', [GradingConfigController::class, 'saveWeight'])->name('weights.save');
                Route::delete('/weights/{gradeWeightConfig}', [GradingConfigController::class, 'destroyWeight'])->name('weights.destroy');
                Route::post('/scales', [GradingConfigController::class, 'saveScale'])->name('scales.save');
                Route::delete('/scales/department', [GradingConfigController::class, 'destroyDepartmentScale'])->name('scales.destroy-department');
            });
    });
