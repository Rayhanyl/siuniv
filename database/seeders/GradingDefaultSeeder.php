<?php

namespace Database\Seeders;

use App\Enums\GradingScope;
use App\Models\GradeScale;
use App\Models\GradeWeightConfig;
use Illuminate\Database\Seeder;

class GradingDefaultSeeder extends Seeder
{
    public function run(): void
    {
        GradeWeightConfig::updateOrCreate(
            [
                'scope_type' => GradingScope::GLOBAL->value,
                'department_id' => null,
                'course_id' => null,
                'academic_year_id' => null,
            ],
            [
                'components' => [
                    ['category' => 'Tugas', 'weight' => 30],
                    ['category' => 'UTS', 'weight' => 30],
                    ['category' => 'UAS', 'weight' => 40],
                ],
            ],
        );

        $scales = [
            ['letter' => 'A', 'min_score' => 90.00, 'max_score' => 100.00, 'weight_of_value' => 4.00, 'is_passing' => true],
            ['letter' => 'A-', 'min_score' => 85.00, 'max_score' => 89.99, 'weight_of_value' => 3.75, 'is_passing' => true],
            ['letter' => 'B+', 'min_score' => 80.00, 'max_score' => 84.99, 'weight_of_value' => 3.50, 'is_passing' => true],
            ['letter' => 'B', 'min_score' => 75.00, 'max_score' => 79.99, 'weight_of_value' => 3.00, 'is_passing' => true],
            ['letter' => 'B-', 'min_score' => 70.00, 'max_score' => 74.99, 'weight_of_value' => 2.75, 'is_passing' => true],
            ['letter' => 'C+', 'min_score' => 65.00, 'max_score' => 69.99, 'weight_of_value' => 2.50, 'is_passing' => true],
            ['letter' => 'C', 'min_score' => 60.00, 'max_score' => 64.99, 'weight_of_value' => 2.00, 'is_passing' => true],
            ['letter' => 'C-', 'min_score' => 55.00, 'max_score' => 59.99, 'weight_of_value' => 1.75, 'is_passing' => true],
            ['letter' => 'D', 'min_score' => 50.00, 'max_score' => 54.99, 'weight_of_value' => 1.00, 'is_passing' => false],
            ['letter' => 'E', 'min_score' => 0.00, 'max_score' => 49.99, 'weight_of_value' => 0.00, 'is_passing' => false],
        ];

        foreach ($scales as $scale) {
            GradeScale::updateOrCreate(
                [
                    'scope_type' => GradingScope::GLOBAL->value,
                    'department_id' => null,
                    'letter' => $scale['letter'],
                ],
                [
                    'min_score' => $scale['min_score'],
                    'max_score' => $scale['max_score'],
                    'weight_of_value' => $scale['weight_of_value'],
                    'is_passing' => $scale['is_passing'],
                ],
            );
        }
    }
}
