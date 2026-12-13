<?php

namespace App\Http\Controllers\Student;

use App\Enums\FeeStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\PayFeeRequest;
use App\Models\Fee;
use App\Models\FeeInstallment;
use App\Services\FeeBillingService;
use App\Services\MidtransService;
use App\Services\PdfExportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class FeeController extends Controller
{
    public function __construct(
        protected FeeBillingService $feeBillingService,
        protected MidtransService $midtransService,
        protected PdfExportService $pdfExportService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Fee::class);
        $student = $request->user()->student()->firstOrFail();

        return Inertia::render('Student/Fees/Index', [
            'fees' => $this->feeBillingService->paginateForIndex($request, studentId: $student->id),
            'filters' => $request->only(['search', 'status', 'sort', 'direction', 'per_page']),
        ]);
    }

    public function show(Request $request, Fee $fee): Response
    {
        $this->authorize('view', $fee);

        $fee->load([
            'student.user:id,name,email',
            'student.department:id,name,code',
            'feeGroup:id,group,amount',
            'academicYear:id,name,semester',
            'installments' => fn ($q) => $q->with('verifier:id,name')->orderBy('installment_number'),
        ]);

        $setting = $this->feeBillingService->resolveFeeSetting(
            $fee->academic_year_id,
            $fee->student?->department_id,
        );
        $constraints = $this->feeBillingService->computePaymentConstraints($fee, $setting);
        $pendingInstallment = $fee->installments->firstWhere('status', FeeStatus::PENDING);

        return Inertia::render('Student/Fees/Show', [
            'fee' => $fee,
            'setting' => $setting,
            'constraints' => $constraints,
            'activePendingSnapToken' => $pendingInstallment?->snap_token,
            'midtrans' => [
                'configured' => $this->midtransService->isConfigured(),
                'client_key' => config('midtrans.client_key'),
                'snap_url' => config('midtrans.snap_url'),
            ],
        ]);
    }

    public function pay(PayFeeRequest $request, Fee $fee): JsonResponse|RedirectResponse
    {
        $this->authorize('pay', $fee);
        $student = $request->user()->student()->with('user:id,name,email')->firstOrFail();

        $installment = $this->feeBillingService->initiatePayment(
            $fee,
            $student,
            (int) $request->validated('amount'),
        );

        if ($request->expectsJson()) {
            return response()->json([
                'installment_id' => $installment->id,
                'order_id' => $installment->order_id,
                'amount' => $installment->amount,
                'snap_token' => $installment->snap_token,
            ]);
        }

        flashMessage('Transaksi pembayaran berhasil dibuat. Silakan selesaikan pembayaran.');

        return redirect()->route('student.fees.show', $fee->id)
            ->with('snap_token', $installment->snap_token);
    }

    public function cancelInstallment(Request $request, Fee $fee, FeeInstallment $installment): RedirectResponse
    {
        $this->authorize('pay', $fee);
        abort_if((int) $installment->fee_id !== (int) $fee->id, 404);

        $student = $request->user()->student()->firstOrFail();
        $this->feeBillingService->cancelPendingInstallment($installment, $student);

        flashMessage('Transaksi pembayaran tertunda berhasil dibatalkan.');

        return redirect()->route('student.fees.show', $fee->id);
    }

    public function syncInstallment(Request $request, Fee $fee, FeeInstallment $installment): RedirectResponse
    {
        $this->authorize('pay', $fee);
        abort_if((int) $installment->fee_id !== (int) $fee->id, 404);

        $student = $request->user()->student()->firstOrFail();
        $status = $this->feeBillingService->syncTransactionStatus($installment, $student);

        if ($status === 'paid' || $status === 'already_paid') {
            flashMessage('Status pembayaran terkonfirmasi Lunas/Sukses.');
        } elseif ($status === 'failed') {
            flashMessage('Transaksi dibatalkan atau kedaluwarsa.', 'warning');
        } else {
            flashMessage('Pembayaran masih menunggu konfirmasi dari penyedia pembayaran.', 'info');
        }

        return redirect()->route('student.fees.show', $fee->id);
    }

    public function receipt(Fee $fee): HttpResponse
    {
        $this->authorize('downloadReceipt', $fee);

        return $this->pdfExportService->downloadFeeReceipt($fee);
    }
}
