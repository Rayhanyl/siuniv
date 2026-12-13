<?php

namespace Database\Seeders;

use App\Models\FeeSetting;
use Illuminate\Database\Seeder;

class FeeSettingSeeder extends Seeder
{
    public function run(): void
    {
        FeeSetting::updateOrCreate(
            [
                'academic_year_id' => null,
                'department_id' => null,
            ],
            [
                'allow_installment' => true,
                'max_installments' => 3,
                'min_first_installment_percent' => 50,
                'min_installment_amount' => 500000,
            ],
        );
    }
}
