<?php

namespace App\Services;

use App\Enums\FeeInvoiceStatus;
use App\Enums\FeeStatus;
use App\Enums\StudentStatus;
use App\Models\Fee;
use App\Models\FeeInstallment;
use App\Models\FeeSetting;
use App\Models\Student;
use App\Models\User;
use App\Traits\AppliesTableQuery;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class FeeBillingService
{
    use AppliesTableQuery;

    public function __construct(
        protected MidtransService $midtransService,
    ) {}

    public function buildFilteredQuery(
        Request $request,
        ?int $facultyId = null,
        ?int $departmentId = null,
        ?int $studentId = null,
    ): Builder {
        $query = Fee::query()
            ->with([
                'student.user:id,name,email',
                'student.department:id,faculty_id,name,code',
                'student.classroom:id,name',
                'feeGroup:id,group,amount',
                'academicYear:id,name,semester,is_active',
            ])
            ->withCount([
                'installments as pending_installments_count' => fn ($q) => $q->where('status', FeeStatus::PENDING->value),
                'installments as success_installments_count' => fn ($q) => $q->where('status', FeeStatus::SUCCESS->value),
            ]);

        if ($studentId) {
            $query->where('student_id', $studentId);
        }

        if ($facultyId) {
            $query->whereHas('student', fn ($q) => $q->where('faculty_id', $facultyId));
        }

        if ($departmentId) {
            $query->whereHas('student', fn ($q) => $q->where('department_id', $departmentId));
        } elseif ($request->filled('department_id')) {
            $deptFilter = (int) $request->input('department_id');
            $query->whereHas('student', fn ($q) => $q->where('department_id', $deptFilter));
        }

        if ($request->filled('academic_year_id')) {
            $query->where('academic_year_id', (int) $request->input('academic_year_id'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->string('status')->trim()->value());
        }

        $search = trim((string) $request->input('search', ''));
        if ($search !== '') {
            $query->where(function ($sub) use ($search) {
                $sub->where('fee_code', 'like', "%{$search}%")
                    ->orWhereHas('student', fn ($s) => $s
                        ->where('student_number', 'like', "%{$search}%")
                        ->orWhereHas('user', fn ($u) => $u
                            ->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%")));
            });
        }

        return $query;
    }

    public function paginateForIndex(
        Request $request,
        ?int $facultyId = null,
        ?int $departmentId = null,
        ?int $studentId = null,
    ): LengthAwarePaginator {
        $query = $this->buildFilteredQuery($request, $facultyId, $departmentId, $studentId);

        $this->applyTableQuery(
            $query,
            $request,
            [],
            [
                'id' => 'id',
                'fee_code' => 'fee_code',
                'semester' => 'semester',
                'total_amount' => 'total_amount',
                'paid_amount' => 'paid_amount',
                'remaining_amount' => 'remaining_amount',
                'status' => 'status',
            ],
            'id',
            'desc',
        );

        return $query->paginate($this->resolvePerPage($request))->withQueryString();
    }

    /**
     * @return Collection<int, Fee>
     */
    public function listForExport(
        Request $request,
        ?int $facultyId = null,
        ?int $departmentId = null,
    ): Collection {
        return $this->buildFilteredQuery($request, $facultyId, $departmentId)
            ->orderByDesc('id')
            ->get();
    }

    public function resolveFeeSetting(?int $academicYearId, ?int $departmentId): FeeSetting
    {
        $candidates = [
            [$academicYearId, $departmentId],
            [$academicYearId, null],
            [null, $departmentId],
            [null, null],
        ];

        foreach ($candidates as [$yearId, $deptId]) {
            $setting = FeeSetting::query()
                ->where('academic_year_id', $yearId)
                ->where('department_id', $deptId)
                ->first();

            if ($setting) {
                return $setting;
            }
        }

        return new FeeSetting([
            'allow_installment' => true,
            'max_installments' => 3,
            'min_first_installment_percent' => 50,
            'min_installment_amount' => 500000,
        ]);
    }

    public function countEligibleForGeneration(int $academicYearId, ?int $departmentId = null): int
    {
        return Student::query()
            ->where('status', StudentStatus::ACTIVE->value)
            ->whereNotNull('fee_group_id')
            ->when($departmentId, fn ($q) => $q->where('department_id', $departmentId))
            ->whereDoesntHave('fees', function ($q) use ($academicYearId) {
                $q->where('academic_year_id', $academicYearId)
                    ->whereColumn('fees.semester', 'students.semester');
            })
            ->count();
    }

    public function generateMassFees(int $academicYearId, ?int $departmentId = null): int
    {
        return DB::transaction(function () use ($academicYearId, $departmentId) {
            $students = Student::query()
                ->with('feeGroup:id,amount')
                ->where('status', StudentStatus::ACTIVE->value)
                ->whereNotNull('fee_group_id')
                ->when($departmentId, fn ($q) => $q->where('department_id', $departmentId))
                ->whereDoesntHave('fees', function ($q) use ($academicYearId) {
                    $q->where('academic_year_id', $academicYearId)
                        ->whereColumn('fees.semester', 'students.semester');
                })
                ->get();

            $createdCount = 0;

            foreach ($students as $student) {
                $totalAmount = (int) ($student->feeGroup?->amount ?? 0);
                $isZero = $totalAmount === 0;

                $feeCode = sprintf(
                    'UKT-%s-%d-%05d',
                    now()->format('y'),
                    $academicYearId,
                    $student->id,
                ) . '-S' . $student->semester;

                if (Fee::withTrashed()->where('fee_code', $feeCode)->exists()) {
                    $feeCode .= '-' . Str::upper(Str::random(4));
                }

                Fee::query()->create([
                    'fee_code' => $feeCode,
                    'student_id' => $student->id,
                    'fee_group_id' => $student->fee_group_id,
                    'academic_year_id' => $academicYearId,
                    'semester' => (int) $student->semester,
                    'total_amount' => $totalAmount,
                    'paid_amount' => 0,
                    'remaining_amount' => $totalAmount,
                    'status' => $isZero
                        ? FeeInvoiceStatus::PAID->value
                        : FeeInvoiceStatus::UNPAID->value,
                ]);

                $createdCount++;
            }

            return $createdCount;
        });
    }

    /**
     * @return array<string, mixed>
     */
    public function computePaymentConstraints(Fee $fee, FeeSetting $setting): array
    {
        $successCount = $fee->installments()
            ->where('status', FeeStatus::SUCCESS->value)
            ->count();

        $hasPending = $fee->installments()
            ->where('status', FeeStatus::PENDING->value)
            ->exists();

        $allowInstallment = (bool) $setting->allow_installment && (int) $setting->max_installments > 1;
        $maxInstallments = $allowInstallment ? max(1, (int) $setting->max_installments) : 1;
        $remainingAmount = (int) $fee->remaining_amount;
        $paidAmount = (int) $fee->paid_amount;
        $totalAmount = (int) $fee->total_amount;

        $isFirstInstallment = $paidAmount === 0;
        $mustPayFull = !$allowInstallment || ($successCount + 1 >= $maxInstallments);
        $minDpAmount = min(
            $remainingAmount,
            (int) ceil($totalAmount * (int) $setting->min_first_installment_percent / 100),
        );
        $minInstallmentAmount = (int) $setting->min_installment_amount;

        if ($remainingAmount <= 0) {
            $minPayable = 0;
        } elseif ($mustPayFull) {
            $minPayable = $remainingAmount;
        } else {
            $floor = $isFirstInstallment ? $minDpAmount : 1;
            if ($remainingAmount > $minInstallmentAmount) {
                $floor = max($floor, $minInstallmentAmount);
            }
            $minPayable = min($remainingAmount, $floor);
        }

        return [
            'allow_installment' => $allowInstallment,
            'max_installments' => $maxInstallments,
            'success_count' => $successCount,
            'has_pending' => $hasPending,
            'must_pay_full' => $mustPayFull,
            'min_first_installment_percent' => (int) $setting->min_first_installment_percent,
            'min_dp_amount' => $minDpAmount,
            'min_installment_amount' => $minInstallmentAmount,
            'min_payable_amount' => $minPayable,
            'remaining_amount' => $remainingAmount,
            'can_pay' => $remainingAmount > 0 && !$hasPending && $successCount < $maxInstallments,
        ];
    }

    public function initiatePayment(Fee $fee, Student $student, int $amount): FeeInstallment
    {
        return DB::transaction(function () use ($fee, $student, $amount) {
            $lockedFee = Fee::query()->whereKey($fee->id)->lockForUpdate()->firstOrFail();

            if ((int) $lockedFee->student_id !== (int) $student->id) {
                abort(403, 'Anda tidak berhak membayar tagihan ini.');
            }

            if ((int) $lockedFee->remaining_amount <= 0) {
                throw ValidationException::withMessages([
                    'amount' => 'Tagihan UKT ini sudah berstatus Lunas.',
                ]);
            }

            $setting = $this->resolveFeeSetting(
                $lockedFee->academic_year_id,
                $student->department_id,
            );
            $constraints = $this->computePaymentConstraints($lockedFee, $setting);

            if ($constraints['has_pending']) {
                throw ValidationException::withMessages([
                    'amount' => 'Masih terdapat transaksi pembayaran Tertunda. Selesaikan atau batalkan terlebih dahulu.',
                ]);
            }

            if ($constraints['success_count'] >= $constraints['max_installments']) {
                throw ValidationException::withMessages([
                    'amount' => 'Batas maksimal jumlah cicilan telah tercapai.',
                ]);
            }

            if ($amount <= 0 || $amount > (int) $lockedFee->remaining_amount) {
                throw ValidationException::withMessages([
                    'amount' => 'Nominal pembayaran harus antara Rp 1 hingga sisa tagihan (' . formatRupiah($lockedFee->remaining_amount) . ').',
                ]);
            }

            if ($constraints['must_pay_full'] && $amount !== (int) $lockedFee->remaining_amount) {
                throw ValidationException::withMessages([
                    'amount' => 'Pembayaran ini wajib melunasi seluruh sisa tagihan (' . formatRupiah($lockedFee->remaining_amount) . ').',
                ]);
            }

            if ((int) $lockedFee->paid_amount === 0 && $amount < $constraints['min_dp_amount']) {
                throw ValidationException::withMessages([
                    'amount' => 'Pembayaran pertama minimal sebesar ' . $constraints['min_first_installment_percent'] . '% (' . formatRupiah($constraints['min_dp_amount']) . ').',
                ]);
            }

            if (
                $amount < (int) $lockedFee->remaining_amount
                && (int) $lockedFee->remaining_amount > $constraints['min_installment_amount']
                && $amount < $constraints['min_installment_amount']
            ) {
                throw ValidationException::withMessages([
                    'amount' => 'Minimal cicilan per transaksi adalah ' . formatRupiah($constraints['min_installment_amount']) . '.',
                ]);
            }

            $installmentNumber = $constraints['success_count'] + 1;
            $orderId = 'UKT-' . $lockedFee->id . '-' . now()->format('YmdHis') . '-' . Str::upper(Str::random(5));

            $installment = FeeInstallment::query()->create([
                'fee_id' => $lockedFee->id,
                'installment_number' => $installmentNumber,
                'order_id' => $orderId,
                'amount' => $amount,
                'status' => FeeStatus::PENDING->value,
                'payment_method' => 'midtrans',
            ]);

            $snapToken = $this->midtransService->createSnapTransaction($installment, $lockedFee, $student);
            $installment->update(['snap_token' => $snapToken]);

            return $installment;
        });
    }

    public function cancelPendingInstallment(FeeInstallment $installment, Student $student): void
    {
        DB::transaction(function () use ($installment, $student) {
            $lockedInstallment = FeeInstallment::query()
                ->with('fee')
                ->whereKey($installment->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (!$lockedInstallment->fee || (int) $lockedInstallment->fee->student_id !== (int) $student->id) {
                abort(403, 'Anda tidak berhak membatalkan transaksi ini.');
            }

            if ($lockedInstallment->status !== FeeStatus::PENDING) {
                throw ValidationException::withMessages([
                    'installment' => 'Hanya transaksi berstatus Tertunda yang dapat dibatalkan.',
                ]);
            }

            $lockedInstallment->update([
                'status' => FeeStatus::FAILED->value,
            ]);
        });
    }

    public function verifyManually(FeeInstallment $installment, string $targetStatus, User $verifier): FeeInstallment
    {
        return DB::transaction(function () use ($installment, $targetStatus, $verifier) {
            $lockedInstallment = FeeInstallment::query()
                ->whereKey($installment->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedInstallment->status !== FeeStatus::PENDING) {
                throw ValidationException::withMessages([
                    'status' => 'Hanya transaksi berstatus Tertunda yang dapat diverifikasi manual.',
                ]);
            }

            $lockedFee = Fee::query()->whereKey($lockedInstallment->fee_id)->lockForUpdate()->firstOrFail();

            if ($targetStatus === FeeStatus::SUCCESS->value) {
                $this->applySuccessfulPayment($lockedFee, $lockedInstallment, $verifier->id, 'manual');
            } else {
                $lockedInstallment->update([
                    'status' => FeeStatus::FAILED->value,
                    'verified_by' => $verifier->id,
                ]);
            }

            Log::info('Verifikasi pembayaran manual cicilan UKT.', [
                'fee_id' => $lockedFee->id,
                'installment_id' => $lockedInstallment->id,
                'status' => $targetStatus,
                'verified_by' => $verifier->id,
            ]);

            return $lockedInstallment->fresh();
        });
    }

    public function recordManualPayment(
        Fee $fee,
        int $amount,
        User $staff,
        string $paymentMethod = 'manual',
    ): FeeInstallment {
        return DB::transaction(function () use ($fee, $amount, $staff, $paymentMethod) {
            $lockedFee = Fee::query()
                ->with('student:id,department_id')
                ->whereKey($fee->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ((int) $lockedFee->remaining_amount <= 0) {
                throw ValidationException::withMessages([
                    'amount' => 'Tagihan UKT ini sudah berstatus Lunas.',
                ]);
            }

            $setting = $this->resolveFeeSetting(
                $lockedFee->academic_year_id,
                $lockedFee->student?->department_id,
            );
            $constraints = $this->computePaymentConstraints($lockedFee, $setting);

            if ($constraints['has_pending']) {
                throw ValidationException::withMessages([
                    'amount' => 'Masih ada transaksi Tertunda. Verifikasi atau batalkan transaksi tersebut terlebih dahulu.',
                ]);
            }

            if ($constraints['success_count'] >= $constraints['max_installments']) {
                throw ValidationException::withMessages([
                    'amount' => 'Batas maksimal jumlah cicilan telah tercapai.',
                ]);
            }

            if ($amount <= 0 || $amount > (int) $lockedFee->remaining_amount) {
                throw ValidationException::withMessages([
                    'amount' => 'Nominal pembayaran harus antara Rp 1 hingga sisa tagihan (' . formatRupiah($lockedFee->remaining_amount) . ').',
                ]);
            }

            if ($constraints['must_pay_full'] && $amount !== (int) $lockedFee->remaining_amount) {
                throw ValidationException::withMessages([
                    'amount' => 'Termin ini wajib melunasi seluruh sisa tagihan (' . formatRupiah($lockedFee->remaining_amount) . ').',
                ]);
            }

            $installmentNumber = $constraints['success_count'] + 1;
            $orderId = 'MNL-' . $lockedFee->id . '-' . now()->format('YmdHis') . '-' . Str::upper(Str::random(5));

            $installment = FeeInstallment::query()->create([
                'fee_id' => $lockedFee->id,
                'installment_number' => $installmentNumber,
                'order_id' => $orderId,
                'amount' => $amount,
                'status' => FeeStatus::PENDING->value,
                'payment_method' => $paymentMethod,
            ]);

            $this->applySuccessfulPayment($lockedFee, $installment, $staff->id, $paymentMethod);

            Log::info('Pencatatan pembayaran manual UKT di loket/staf.', [
                'fee_id' => $lockedFee->id,
                'installment_id' => $installment->id,
                'amount' => $amount,
                'payment_method' => $paymentMethod,
                'verified_by' => $staff->id,
            ]);

            return $installment->fresh();
        });
    }

    /**
     * Memproses notifikasi webhook server-to-server Midtrans secara idempotent.
     *
     * @param  array<string, mixed>  $payload
     * @return array<string, string>
     */
    public function handleMidtransWebhook(array $payload): array
    {
        $orderId = (string) ($payload['order_id'] ?? '');
        $statusCode = (string) ($payload['status_code'] ?? '');
        $grossAmount = (string) ($payload['gross_amount'] ?? '');
        $signatureKey = (string) ($payload['signature_key'] ?? '');
        $transactionStatus = (string) ($payload['transaction_status'] ?? '');
        $fraudStatus = isset($payload['fraud_status']) ? (string) $payload['fraud_status'] : null;

        if (!$this->midtransService->verifySignature($orderId, $statusCode, $grossAmount, $signatureKey)) {
            Log::warning('Validasi signature webhook Midtrans gagal.', [
                'order_id' => $orderId,
                'status_code' => $statusCode,
            ]);
            abort(403, 'Signature Midtrans tidak valid.');
        }

        return DB::transaction(function () use ($orderId, $grossAmount, $transactionStatus, $fraudStatus, $payload) {
            $installment = FeeInstallment::query()
                ->where('order_id', $orderId)
                ->lockForUpdate()
                ->first();

            if (!$installment) {
                abort(404, 'Transaksi cicilan tidak ditemukan.');
            }

            if ((int) round((float) $grossAmount) !== (int) $installment->amount) {
                abort(422, 'Nominal gross_amount tidak sesuai dengan tagihan cicilan.');
            }

            if ($installment->status === FeeStatus::SUCCESS) {
                return ['status' => 'already_processed'];
            }

            $outcome = $this->midtransService->mapTransactionOutcome($transactionStatus, $fraudStatus);
            $lockedFee = Fee::query()->whereKey($installment->fee_id)->lockForUpdate()->firstOrFail();

            if ($outcome === FeeStatus::SUCCESS) {
                $paymentType = (string) ($payload['payment_type'] ?? 'midtrans');
                $this->applySuccessfulPayment($lockedFee, $installment, null, $paymentType);

                return ['status' => 'paid'];
            }

            if ($outcome === FeeStatus::FAILED) {
                $installment->update([
                    'status' => FeeStatus::FAILED->value,
                ]);

                return ['status' => 'failed'];
            }

            return ['status' => 'pending'];
        });
    }

    public function syncTransactionStatus(FeeInstallment $installment, Student $student): string
    {
        if (!$installment->fee || (int) $installment->fee->student_id !== (int) $student->id) {
            abort(403, 'Akses ditolak.');
        }

        if ($installment->status === FeeStatus::SUCCESS) {
            return 'already_paid';
        }

        $remote = $this->midtransService->fetchTransactionStatus($installment->order_id);
        $transactionStatus = (string) ($remote['transaction_status'] ?? '');
        $fraudStatus = isset($remote['fraud_status']) ? (string) $remote['fraud_status'] : null;

        if ($transactionStatus === '') {
            return 'unchanged';
        }

        return DB::transaction(function () use ($installment, $transactionStatus, $fraudStatus, $remote) {
            $lockedInstallment = FeeInstallment::query()
                ->whereKey($installment->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedInstallment->status === FeeStatus::SUCCESS) {
                return 'already_paid';
            }

            $outcome = $this->midtransService->mapTransactionOutcome($transactionStatus, $fraudStatus);
            $lockedFee = Fee::query()->whereKey($lockedInstallment->fee_id)->lockForUpdate()->firstOrFail();

            if ($outcome === FeeStatus::SUCCESS) {
                $paymentType = (string) ($remote['payment_type'] ?? 'midtrans');
                $this->applySuccessfulPayment($lockedFee, $lockedInstallment, null, $paymentType);

                return 'paid';
            }

            if ($outcome === FeeStatus::FAILED) {
                $lockedInstallment->update(['status' => FeeStatus::FAILED->value]);

                return 'failed';
            }

            return 'pending';
        });
    }

    protected function applySuccessfulPayment(
        Fee $lockedFee,
        FeeInstallment $lockedInstallment,
        ?int $verifiedBy = null,
        ?string $paymentMethod = null,
    ): void {
        $lockedInstallment->update([
            'status' => FeeStatus::SUCCESS->value,
            'paid_at' => $lockedInstallment->paid_at ?? now(),
            'verified_by' => $verifiedBy ?? $lockedInstallment->verified_by,
            'payment_method' => $paymentMethod ?? $lockedInstallment->payment_method,
        ]);

        $totalPaid = (int) FeeInstallment::query()
            ->where('fee_id', $lockedFee->id)
            ->where('status', FeeStatus::SUCCESS->value)
            ->sum('amount');

        $paidAmount = min((int) $lockedFee->total_amount, $totalPaid);
        $remainingAmount = max(0, (int) $lockedFee->total_amount - $paidAmount);

        $invoiceStatus = match (true) {
            $remainingAmount === 0 => FeeInvoiceStatus::PAID->value,
            $paidAmount > 0 => FeeInvoiceStatus::PARTIAL->value,
            default => FeeInvoiceStatus::UNPAID->value,
        };

        $lockedFee->update([
            'paid_amount' => $paidAmount,
            'remaining_amount' => $remainingAmount,
            'status' => $invoiceStatus,
        ]);
    }
}
