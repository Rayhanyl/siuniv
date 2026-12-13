<?php

use App\Enums\FeeStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fee_installments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fee_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('installment_number');
            $table->string('order_id')->unique();
            $table->unsignedBigInteger('amount');
            $table->string('status', 20)->default(FeeStatus::PENDING->value);
            $table->string('payment_method', 20)->default('midtrans');
            $table->string('snap_token')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('fee_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_year_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('department_id')->nullable()->constrained()->cascadeOnDelete();
            $table->boolean('allow_installment')->default(true);
            $table->unsignedInteger('max_installments')->default(3);
            $table->unsignedInteger('min_first_installment_percent')->default(50);
            $table->unsignedBigInteger('min_installment_amount')->default(500000);
            $table->timestamps();

            $table->unique(['academic_year_id', 'department_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fee_settings');
        Schema::dropIfExists('fee_installments');
    }
};
