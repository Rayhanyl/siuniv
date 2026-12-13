<?php

use App\Http\Controllers\Academic\GradeUnlockController;
use App\Http\Controllers\Academic\ScheduleRecapController;
use App\Http\Controllers\Operator\ClassroomController;
use App\Http\Controllers\Operator\CourseController;
use App\Http\Controllers\Operator\DashboardController;
use App\Http\Controllers\Operator\FeeController;
use App\Http\Controllers\Operator\GradingConfigController;
use App\Http\Controllers\Operator\ScheduleController;
use App\Http\Controllers\Operator\StudentController;
use App\Http\Controllers\Operator\StudyPlanController;
use App\Http\Controllers\Operator\TeacherController;
use Illuminate\Support\Facades\Route;

Route::prefix('operator')
    ->name('operator.')
    ->middleware(['auth', 'active', 'password.changed', 'no_cache', 'role:Operator'])
    ->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])
            ->name('dashboard');

        Route::resource('classrooms', ClassroomController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::resource('courses', CourseController::class)->except(['show']);
        Route::resource('schedules', ScheduleController::class)->except(['show']);
        Route::get('schedules/{schedule}/recap/attendance', [ScheduleRecapController::class, 'attendance'])
            ->name('schedules.recap-attendance');
        Route::get('schedules/{schedule}/recap/grades', [ScheduleRecapController::class, 'grades'])
            ->name('schedules.recap-grades');
        Route::resource('teachers', TeacherController::class)->except(['show']);
        Route::get('students/promote/preview', [StudentController::class, 'previewPromotion'])
            ->name('students.promote-preview');
        Route::post('students/promote', [StudentController::class, 'promote'])
            ->name('students.promote');
        Route::resource('students', StudentController::class)->except(['show']);

        Route::prefix('grading-configs')
            ->name('grading-configs.')
            ->group(function () {
                Route::get('/', [GradingConfigController::class, 'index'])->name('index');
                Route::post('/weights', [GradingConfigController::class, 'saveWeight'])->name('weights.save');
                Route::delete('/weights/{gradeWeightConfig}', [GradingConfigController::class, 'destroyWeight'])->name('weights.destroy');
                Route::post('/scales', [GradingConfigController::class, 'saveScale'])->name('scales.save');
                Route::delete('/scales/department', [GradingConfigController::class, 'destroyDepartmentScale'])->name('scales.destroy-department');
            });

        Route::prefix('fees')
            ->name('fees.')
            ->group(function () {
                Route::get('/', [FeeController::class, 'index'])->name('index');
                Route::get('/generate/preview', [FeeController::class, 'previewGenerate'])->name('generate-preview');
                Route::post('/generate', [FeeController::class, 'generate'])->name('generate');
                Route::get('/export', [FeeController::class, 'export'])->name('export');
                Route::get('/{fee}', [FeeController::class, 'show'])->name('show');
                Route::get('/{fee}/receipt', [FeeController::class, 'receipt'])->name('receipt');
                Route::post('/{fee}/manual-payment', [FeeController::class, 'recordManual'])->name('manual-payment');
                Route::patch('/{fee}/installments/{installment}/verify', [FeeController::class, 'verifyInstallment'])->name('verify');
            });

        Route::prefix('study-plans')
            ->name('study-plans.')
            ->group(function () {
                Route::get('/', [StudyPlanController::class, 'index'])->name('index');
                Route::get('/{studyPlan}', [StudyPlanController::class, 'show'])->name('show');
                Route::patch('/{studyPlan}/review', [StudyPlanController::class, 'review'])->name('review');
                Route::get('/{studyPlan}/card', [StudyPlanController::class, 'card'])->name('card');
            });

        Route::patch('grades/{schedule}/unlock', GradeUnlockController::class)->name('grades.unlock');
    });
