<?php

namespace App\Providers;

use App\Models\Classroom;
use App\Models\Course;
use App\Models\GradeScale;
use App\Models\GradeWeightConfig;
use App\Policies\ClassroomPolicy;
use App\Policies\CoursePolicy;
use App\Policies\GradingConfigPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        Gate::policy(Classroom::class, ClassroomPolicy::class);
        Gate::policy(Course::class, CoursePolicy::class);
        Gate::policy(GradeWeightConfig::class, GradingConfigPolicy::class);
        Gate::policy(GradeScale::class, GradingConfigPolicy::class);
    }
}
