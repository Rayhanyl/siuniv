<?php

use App\Http\Controllers\Academic\GradeUnlockController;
use App\Http\Controllers\Academic\ScheduleRecapController;
use App\Http\Controllers\Admin\AcademicYearController;
use App\Http\Controllers\Admin\ArticleController;
use App\Http\Controllers\Admin\ClassroomController;
use App\Http\Controllers\Admin\ContactMessageController;
use App\Http\Controllers\Admin\CourseController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\DepartmentController;
use App\Http\Controllers\Admin\FacultyController;
use App\Http\Controllers\Admin\FaqController;
use App\Http\Controllers\Admin\FeeController;
use App\Http\Controllers\Admin\FeeGroupController;
use App\Http\Controllers\Admin\FeeSettingController;
use App\Http\Controllers\Admin\GradingConfigController;
use App\Http\Controllers\Admin\OperatorController;
use App\Http\Controllers\Admin\ScheduleController;
use App\Http\Controllers\Admin\StudentController;
use App\Http\Controllers\Admin\StudyPlanController;
use App\Http\Controllers\Admin\TeacherController;
use App\Http\Controllers\Admin\TestimonialController;
use App\Http\Controllers\Admin\UniversityProfileController;
use Illuminate\Support\Facades\Route;

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'active', 'password.changed', 'no_cache', 'role:Admin'])
    ->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])
            ->name('dashboard');

        Route::resource('faculties', FacultyController::class)->except(['show']);
        Route::resource('departments', DepartmentController::class)->except(['show']);
        Route::resource('academic-years', AcademicYearController::class)->except(['show']);
        Route::resource('classrooms', ClassroomController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::resource('courses', CourseController::class)->except(['show']);
        Route::resource('schedules', ScheduleController::class)->except(['show']);
        Route::get('schedules/{schedule}/recap/attendance', [ScheduleRecapController::class, 'attendance'])
            ->name('schedules.recap-attendance');
        Route::get('schedules/{schedule}/recap/grades', [ScheduleRecapController::class, 'grades'])
            ->name('schedules.recap-grades');
        Route::resource('fee-groups', FeeGroupController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::resource('fee-settings', FeeSettingController::class)->only(['index', 'store', 'update', 'destroy']);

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

        Route::resource('operators', OperatorController::class)->except(['show']);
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
                Route::delete('/scales/{department}', [GradingConfigController::class, 'destroyDepartmentScale'])->name('scales.destroy-department');
            });

        Route::patch('grades/{schedule}/unlock', GradeUnlockController::class)->name('grades.unlock');

        Route::prefix('cms')
            ->name('cms.')
            ->group(function () {
                Route::get('university-profile', [UniversityProfileController::class, 'edit'])
                    ->name('university-profile.edit');
                Route::patch('university-profile', [UniversityProfileController::class, 'update'])
                    ->name('university-profile.update');

                Route::resource('articles', ArticleController::class)
                    ->except(['show']);

                Route::resource('testimonials', TestimonialController::class)
                    ->only(['index', 'store', 'update', 'destroy']);

                Route::resource('faqs', FaqController::class)
                    ->only(['index', 'store', 'update', 'destroy']);

                Route::get('contact-messages', [ContactMessageController::class, 'index'])
                    ->name('contact-messages.index');
                Route::patch('contact-messages/{contactMessage}/toggle-read', [ContactMessageController::class, 'toggleRead'])
                    ->name('contact-messages.toggle-read');
                Route::delete('contact-messages/{contactMessage}', [ContactMessageController::class, 'destroy'])
                    ->name('contact-messages.destroy');
            });
    });
