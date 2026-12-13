<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            MasterAcademicSeeder::class,
            DemoUserSeeder::class,
            FeeSettingSeeder::class,
            GradingDefaultSeeder::class,
            LandingPageSeeder::class,
        ]);
    }
}
