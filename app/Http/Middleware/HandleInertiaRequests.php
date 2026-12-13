<?php

namespace App\Http\Middleware;

use App\Enums\FeeInvoiceStatus;
use App\Enums\FeeStatus;
use App\Http\Resources\UserSingleResource;
use App\Models\AcademicYear;
use App\Models\Fee;
use App\Models\UniversityProfile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? (new UserSingleResource($user))->resolve($request) : null,
            ],
            'flash_message' => fn () => [
                'type' => $request->session()->get('type'),
                'message' => $request->session()->get('message'),
            ],
            'ziggy' => fn () => [
                ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],
            'academic_year' => fn () => Schema::hasTable('academic_years')
                ? AcademicYear::query()->where('is_active', true)->first()
                : null,
            'university_profile' => fn () => Schema::hasTable('university_profiles')
                ? Cache::remember('university_profile_shared', now()->addMinutes(30), fn () => UniversityProfile::query()->first())
                : null,
            'checkFee' => fn () => $this->resolveStudentFeeSummary($user),
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    protected function resolveStudentFeeSummary(mixed $user): ?array
    {
        if (! $user || ! $user->hasRole('Student') || ! $user->student) {
            return null;
        }

        $activeYear = activeAcademicYear();

        if (! $activeYear) {
            return null;
        }

        $fee = Fee::query()
            ->where('student_id', $user->student->id)
            ->where('academic_year_id', $activeYear->id)
            ->where('semester', $user->student->semester)
            ->first();

        if (! $fee) {
            return [
                'has_fee' => false,
                'status' => FeeInvoiceStatus::UNPAID->value,
                'total_amount' => 0,
                'paid_amount' => 0,
                'remaining_amount' => 0,
                'can_take_krs' => false,
                'can_view_khs' => false,
            ];
        }

        $hasPaidFirstInstallment = Schema::hasTable('fee_installments')
            ? $fee->installments()->where('status', FeeStatus::SUCCESS->value)->exists()
            : ($fee->paid_amount > 0);

        $isPaidOff = (int) $fee->remaining_amount === 0
            && (int) $fee->total_amount > 0
            && (int) $fee->paid_amount >= (int) $fee->total_amount;

        return [
            'has_fee' => true,
            'id' => $fee->id,
            'fee_code' => $fee->fee_code,
            'status' => $fee->status?->value ?? $fee->status,
            'total_amount' => (int) $fee->total_amount,
            'paid_amount' => (int) $fee->paid_amount,
            'remaining_amount' => (int) $fee->remaining_amount,
            'can_take_krs' => $hasPaidFirstInstallment || $isPaidOff,
            'can_view_khs' => $isPaidOff,
        ];
    }
}
