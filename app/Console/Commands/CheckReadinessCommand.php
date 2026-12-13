<?php

namespace App\Console\Commands;

use App\Models\AcademicYear;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;

class CheckReadinessCommand extends Command
{
    protected $signature = 'akadema:check-readiness';

    protected $description = 'Periksa kesiapan konfigurasi keamanan, storage, Midtrans, dan master akademik AKADEMA.';

    public function handle(): int
    {
        $this->info('Memeriksa kesiapan environment AKADEMA...');

        $isProduction = app()->isProduction();
        $hasWarnings = false;

        $checks = [
            [
                'APP_KEY tersedia',
                ! empty(config('app.key')),
                'Jalankan php artisan key:generate',
            ],
            [
                'Storage symlink (public/storage)',
                File::exists(public_path('storage')),
                'Jalankan php artisan storage:link',
            ],
            [
                'Bundle Vite (public/build/manifest.json)',
                File::exists(public_path('build/manifest.json')),
                'Jalankan npm run build',
            ],
            [
                'Tahun akademik aktif tersedia',
                AcademicYear::query()->where('is_active', true)->exists(),
                'Aktifkan minimal 1 Tahun Akademik atau jalankan seeder',
            ],
            [
                'Kredensial Midtrans (client_key & server_key)',
                ! empty(config('midtrans.client_key')) && ! empty(config('midtrans.server_key')),
                'Isi MIDTRANS_MERCHANT_ID, MIDTRANS_CLIENT_KEY, dan MIDTRANS_SERVER_KEY di .env',
            ],
            [
                'Mode produksi APP_DEBUG=false',
                ! $isProduction || ! config('app.debug'),
                'Set APP_DEBUG=false di .env produksi',
            ],
            [
                'Enkripsi & Cookie Sesi HTTPS produksi',
                ! $isProduction || (config('session.encrypt') && config('session.secure')),
                'Set SESSION_ENCRYPT=true dan SESSION_SECURE_COOKIE=true di .env produksi',
            ],
            [
                'TRUSTED_PROXIES dikonfigurasi saat produksi',
                ! $isProduction || ! empty(env('TRUSTED_PROXIES')),
                'Isi TRUSTED_PROXIES di .env jika memakai Nginx/Cloudflare/Load Balancer',
            ],
        ];

        foreach ($checks as [$label, $passed, $hint]) {
            if ($passed) {
                $this->line("  <fg=green>[OK]</> {$label}");
            } else {
                $hasWarnings = true;
                $this->line("  <fg=yellow>[PERHATIAN]</> {$label} -> {$hint}");
            }
        }

        return $hasWarnings ? self::INVALID : self::SUCCESS;
    }
}
