<?php

namespace App\Http\Controllers\Admin;

use App\Enums\FeeInvoiceStatus;
use App\Exports\FeeRecapExport;
use App\Http\Controllers\Controller;
use App\Http\Requests\Academic\GenerateFeesRequest;
use App\Http\Requests\Academic\RecordManualPaymentRequest;
use App\Http\Requests\Academic\VerifyInstallmentRequest;
use App\Models\AcademicYear;
use App\Models\Department;
use App\Models\Fee;
use App\Models\FeeInstallment;
use App\Services\FeeBillingService;
use App\Services\PdfExportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class FeeController extends Controller
{
    public function __construct(
        protected FeeBillingService $feeBillingService,
        protected PdfExportService $pdfExportService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Fee::class);

        return Inertia::render('Admin/Fees/Index', [
            'fees' => $this->feeBillingService->paginateForIndex($request),
            'filters' => $request->only(['search', 'department_id', 'academic_year_id', 'status', 'sort', 'direction', 'per_page']),
            'departments' => Department::query()->orderBy('name')->get(['id', 'name', 'code']),
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'semester', 'is_active']),
            'statusOptions' => FeeInvoiceStatus::options(),
        ]);
    }

    public function previewGenerate(Request $request): JsonResponse
    {
        $this->authorize('generate', Fee::class);

        $academicYearId = $request->integer('academic_year_id');
        $departmentId = $request->filled('department_id') ? $request->integer('department_id') : null;

        if ($academicYearId <= 0) {
            return response()->json(['eligible_count' => 0]);
        }

        return response()->json([
            'eligible_count' => $this->feeBillingService->countEligibleForGeneration($academicYearId, $departmentId),
        ]);
    }

    public function generate(GenerateFeesRequest $request): RedirectResponse
    {
        $this->authorize('generate', Fee::class);
        $data = $request->validated();

        $count = $this->feeBillingService->generateMassFees(
            (int) $data['academic_year_id'],
            isset($data['department_id']) ? (int) $data['department_id'] : null,
        );

        if ($count === 0) {
            flashMessage('Seluruh mahasiswa aktif yang dipilih telah memiliki tagihan UKT untuk semester berjalan.', 'warning');
        } else {
            flashMessage("Berhasil menerbitkan {$count} tagihan UKT baru.");
        }

        return redirect()->route('admin.fees.index');
    }

    public function show(Fee $fee): Response
    {
        $this->authorize('view', $fee);

        $fee->load([
            'student.user:id,name,email,avatar',
            'student.department:id,name,code',
            'student.faculty:id,name,code',
            'student.classroom:id,name',
            'feeGroup:id,group,amount',
            'academicYear:id,name,semester',
            'installments' => fn ($q) => $q->with('verifier:id,name')->orderBy('installment_number'),
        ]);

        $setting = $this->feeBillingService->resolveFeeSetting(
            $fee->academic_year_id,
            $fee->student?->department_id,
        );

        return Inertia::render('Admin/Fees/Show', [
            'fee' => $fee,
            'setting' => $setting,
            'constraints' => $this->feeBillingService->computePaymentConstraints($fee, $setting),
        ]);
    }

    public function recordManual(RecordManualPaymentRequest $request, Fee $fee): RedirectResponse
    {
        $this->authorize('verify', $fee);
        $data = $request->validated();

        $this->feeBillingService->recordManualPayment(
            $fee,
            (int) $data['amount'],
            $request->user(),
            $data['payment_method'] ?? 'manual',
        );

        flashMessage('Pembayaran manual UKT berhasil dicatat dan diverifikasi.');

        return redirect()->route('admin.fees.show', $fee->id);
    }

    public function verifyInstallment(
        VerifyInstallmentRequest $request,
        Fee $fee,
        FeeInstallment $installment,
    ): RedirectResponse {
        $this->authorize('verify', $fee);
        abort_if((int) $installment->fee_id !== (int) $fee->id, 404);

        $this->feeBillingService->verifyManually(
            $installment,
            $request->validated('status'),
            $request->user(),
        );

        flashMessage('Status transaksi cicilan UKT berhasil diperbarui.');

        return redirect()->route('admin.fees.show', $fee->id);
    }

    public function export(Request $request): BinaryFileResponse
    {
        $this->authorize('viewAny', Fee::class);

        $format = strtolower((string) $request->input('format', 'csv'));
        $ext = $format === 'xlsx' ? 'xlsx' : 'csv';
        $fees = $this->feeBillingService->listForExport($request);

        return Excel::download(new FeeRecapExport($fees), 'rekap-ukt-' . now()->format('Ymd-His') . '.' . $ext);
    }

    public function receipt(Fee $fee): HttpResponse
    {
        $this->authorize('downloadReceipt', $fee);

        return $this->pdfExportService->downloadFeeReceipt($fee);
    }
}
