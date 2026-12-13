<?php

use App\Enums\FeeInvoiceStatus;
use App\Enums\StudentStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('must_change_password')->default(false)->after('avatar');
            $table->softDeletes();
        });

        Schema::table('faculties', function (Blueprint $table) {
            $table->text('description')->nullable()->after('slug');
        });

        Schema::table('departments', function (Blueprint $table) {
            $table->string('degree', 10)->default('S1')->after('slug');
            $table->string('accreditation', 50)->nullable()->after('degree');
            $table->text('description')->nullable()->after('accreditation');
        });

        Schema::table('academic_years', function (Blueprint $table) {
            $table->boolean('is_krs_open')->default(false)->after('is_active');
            $table->boolean('is_grade_open')->default(false)->after('is_krs_open');
            $table->unique(['name', 'semester']);
        });

        Schema::table('students', function (Blueprint $table) {
            $table->string('status', 20)->default(StudentStatus::ACTIVE->value)->after('batch');
            $table->softDeletes();
        });

        Schema::table('teachers', function (Blueprint $table) {
            $table->softDeletes();
        });

        Schema::table('courses', function (Blueprint $table) {
            $table->unsignedBigInteger('teacher_id')->nullable()->change();
        });

        Schema::table('schedules', function (Blueprint $table) {
            $table->foreignId('teacher_id')->nullable()->after('course_id')->constrained('teachers')->nullOnDelete();
            $table->string('room', 100)->nullable()->after('classroom_id');
        });

        Schema::table('study_plans', function (Blueprint $table) {
            $table->foreignId('reviewed_by')->nullable()->after('semester')->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable()->after('reviewed_by');
            $table->softDeletes();
        });

        Schema::table('attendances', function (Blueprint $table) {
            $table->foreignId('academic_year_id')->nullable()->after('id')->constrained()->nullOnDelete();
            $table->foreignId('schedule_id')->nullable()->after('academic_year_id')->constrained()->nullOnDelete();
        });

        Schema::table('grades', function (Blueprint $table) {
            $table->foreignId('academic_year_id')->nullable()->after('id')->constrained()->nullOnDelete();
            $table->foreignId('schedule_id')->nullable()->after('academic_year_id')->constrained()->nullOnDelete();
            $table->decimal('grade', 5, 2)->default(0)->change();
            $table->boolean('is_locked')->default(false)->after('category');
        });

        Schema::table('study_results', function (Blueprint $table) {
            $table->softDeletes();
        });

        Schema::table('fees', function (Blueprint $table) {
            $table->unsignedBigInteger('total_amount')->default(0)->after('semester');
            $table->unsignedBigInteger('paid_amount')->default(0)->after('total_amount');
            $table->unsignedBigInteger('remaining_amount')->default(0)->after('paid_amount');
            $table->string('status')->default(FeeInvoiceStatus::UNPAID->value)->change();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::table('fees', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropColumn(['total_amount', 'paid_amount', 'remaining_amount']);
        });

        Schema::table('study_results', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });

        Schema::table('grades', function (Blueprint $table) {
            $table->dropConstrainedForeignId('schedule_id');
            $table->dropConstrainedForeignId('academic_year_id');
            $table->dropColumn('is_locked');
        });

        Schema::table('attendances', function (Blueprint $table) {
            $table->dropConstrainedForeignId('schedule_id');
            $table->dropConstrainedForeignId('academic_year_id');
        });

        Schema::table('study_plans', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropConstrainedForeignId('reviewed_by');
            $table->dropColumn('reviewed_at');
        });

        Schema::table('schedules', function (Blueprint $table) {
            $table->dropConstrainedForeignId('teacher_id');
            $table->dropColumn('room');
        });

        Schema::table('teachers', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });

        Schema::table('students', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropColumn('status');
        });

        Schema::table('academic_years', function (Blueprint $table) {
            $table->dropUnique(['name', 'semester']);
            $table->dropColumn(['is_krs_open', 'is_grade_open']);
        });

        Schema::table('departments', function (Blueprint $table) {
            $table->dropColumn(['degree', 'accreditation', 'description']);
        });

        Schema::table('faculties', function (Blueprint $table) {
            $table->dropColumn('description');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropColumn('must_change_password');
        });
    }
};
