<?php

namespace App\Providers;

use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\Course;
use App\Models\Fee;
use App\Models\Grade;
use App\Models\GradeScale;
use App\Models\GradeWeightConfig;
use App\Models\Operator;
use App\Models\Schedule;
use App\Models\Student;
use App\Models\StudyPlan;
use App\Models\StudyResult;
use App\Models\Teachers;
use App\Policies\AttendancePolicy;
use App\Policies\ClassroomPolicy;
use App\Policies\CoursePolicy;
use App\Policies\FeePolicy;
use App\Policies\GradePolicy;
use App\Policies\GradingConfigPolicy;
use App\Policies\OperatorPolicy;
use App\Policies\SchedulePolicy;
use App\Policies\StudentPolicy;
use App\Policies\StudyPlanPolicy;
use App\Policies\StudyResultPolicy;
use App\Policies\TeacherPolicy;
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
        Gate::policy(Operator::class, OperatorPolicy::class);
        Gate::policy(Teachers::class, TeacherPolicy::class);
        Gate::policy(Student::class, StudentPolicy::class);
        Gate::policy(Schedule::class, SchedulePolicy::class);
        Gate::policy(Fee::class, FeePolicy::class);
        Gate::policy(StudyPlan::class, StudyPlanPolicy::class);
        Gate::policy(Attendance::class, AttendancePolicy::class);
        Gate::policy(Grade::class, GradePolicy::class);
        Gate::policy(StudyResult::class, StudyResultPolicy::class);
    }
}
