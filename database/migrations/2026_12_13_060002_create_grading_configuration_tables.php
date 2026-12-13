<?php

use App\Enums\GradingScope;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('grade_weight_configs', function (Blueprint $table) {
            $table->id();
            $table->string('scope_type', 20)->default(GradingScope::GLOBAL->value);
            $table->foreignId('department_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('course_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('academic_year_id')->nullable()->constrained()->cascadeOnDelete();
            $table->json('components');
            $table->timestamps();
        });

        Schema::create('grade_scales', function (Blueprint $table) {
            $table->id();
            $table->string('scope_type', 20)->default(GradingScope::GLOBAL->value);
            $table->foreignId('department_id')->nullable()->constrained()->cascadeOnDelete();
            $table->char('letter', 2);
            $table->decimal('min_score', 5, 2);
            $table->decimal('max_score', 5, 2);
            $table->decimal('weight_of_value', 4, 2);
            $table->boolean('is_passing')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('grade_scales');
        Schema::dropIfExists('grade_weight_configs');
    }
};
