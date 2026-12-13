<?php

use App\Enums\FeeInvoiceStatus;
use App\Enums\FeeStatus;
use App\Enums\StudentStatus;
use App\Exports\FeeRecapExport;
use App\Models\Department;
use App\Models\Fee;
use App\Models\FeeGroup;
use App\Models\FeeInstallment;
use App\Models\FeeSetting;
use App\Models\Student;
use App\Models\User;
use App\Services\CsvExportService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
    config()->set('midtrans.merchant_id', 'G-TEST-001');
    config()->set('midtrans.client_key', 'SB-Mid-client-test');
    config()->set('midtrans.server_key', 'SB-Mid-server-test');
    config()->set('midtrans.is_production', false);
});

test('mass fee generation respects active student status, server fee_group amount, and operator department scope', function () {
    $operatorUser = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $operator = $operatorUser->operator;
    $activeYear = activeAcademicYear();
    $otherDept = Department::query()->where('id', '!=', $operator->department_id)->firstOrFail();
    $feeGroup = FeeGroup::query()->orderBy('amount')->firstOrFail();

    // Non-active student in operator dept should be skipped
    $leaveUser = User::factory()->create(['email' => 'cuti-ukt@akadema.ac.id']);
    $leaveUser->assignRole('Student');
    $leaveStudent = Student::query()->create([
        'user_id' => $leaveUser->id,
        'faculty_id' => $operator->faculty_id,
        'department_id' => $operator->department_id,
        'fee_group_id' => $feeGroup->id,
        'student_number' => '2026990100',
        'semester' => 1,
        'batch' => 2026,
        'status' => StudentStatus::LEAVE->value,
    ]);

    // Active student in OTHER department should NOT be billed when run by Operator
    $otherUser = User::factory()->create(['email' => 'other-ukt@akadema.ac.id']);
    $otherUser->assignRole('Student');
    $otherStudent = Student::query()->create([
        'user_id' => $otherUser->id,
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'fee_group_id' => $feeGroup->id,
        'student_number' => '2026990200',
        'semester' => 1,
        'batch' => 2026,
        'status' => StudentStatus::ACTIVE->value,
    ]);

    $this->actingAs($operatorUser)
        ->post(route('operator.fees.generate'), [
            'academic_year_id' => $activeYear->id,
            'department_id' => $otherDept->id, // tampered dept
        ])
        ->assertRedirect(route('operator.fees.index'));

    $ownStudent = Student::query()->where('department_id', $operator->department_id)
        ->where('status', StudentStatus::ACTIVE->value)
        ->firstOrFail();

    $ownFee = Fee::query()->where('student_id', $ownStudent->id)->first();
    expect($ownFee)->not->toBeNull();
    expect($ownFee->total_amount)->toBe((int) $ownStudent->feeGroup->amount);
    expect($ownFee->remaining_amount)->toBe((int) $ownStudent->feeGroup->amount);
    expect($ownFee->status)->toBe(FeeInvoiceStatus::UNPAID);

    expect(Fee::query()->where('student_id', $leaveStudent->id)->exists())->toBeFalse();
    expect(Fee::query()->where('student_id', $otherStudent->id)->exists())->toBeFalse();
});

test('installment initiation enforces minimum DP, single active pending, max installment cap, and hides snap_token on model serialization', function () {
    Http::fake([
        'https://app.sandbox.midtrans.com/snap/v1/transactions' => Http::response([
            'token' => 'snap-token-12345',
            'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/snap-token-12345',
        ], 201),
    ]);

    $studentUser = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();
    $student = $studentUser->student;
    $activeYear = activeAcademicYear();
    $feeGroup = FeeGroup::query()->create(['group' => 99, 'amount' => 4000000]);

    FeeSetting::query()->updateOrCreate(
        ['academic_year_id' => $activeYear->id, 'department_id' => $student->department_id],
        [
            'allow_installment' => true,
            'max_installments' => 2,
            'min_first_installment_percent' => 50,
            'min_installment_amount' => 500000,
        ],
    );

    $fee = Fee::query()->create([
        'fee_code' => 'UKT-TEST-1001',
        'student_id' => $student->id,
        'fee_group_id' => $feeGroup->id,
        'academic_year_id' => $activeYear->id,
        'semester' => $student->semester,
        'total_amount' => 4000000,
        'paid_amount' => 0,
        'remaining_amount' => 4000000,
        'status' => FeeInvoiceStatus::UNPAID->value,
    ]);

    // 1. DP below 50% (2,000,000) must fail
    $this->actingAs($studentUser)
        ->postJson(route('student.fees.pay', $fee->id), ['amount' => 1500000])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('amount');

    // 2. Valid 50% DP creates single pending installment and returns snap_token
    $this->actingAs($studentUser)
        ->postJson(route('student.fees.pay', $fee->id), ['amount' => 2000000])
        ->assertOk()
        ->assertJsonPath('snap_token', 'snap-token-12345');

    $installment1 = FeeInstallment::query()->firstOrFail();
    expect(array_key_exists('snap_token', $installment1->toArray()))->toBeFalse();

    // 3. Cannot create a second concurrent pending installment
    $this->actingAs($studentUser)
        ->postJson(route('student.fees.pay', $fee->id), ['amount' => 1000000])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('amount');

    // Mark first installment Sukses manually as Operator
    $operatorUser = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $this->actingAs($operatorUser)
        ->patch(route('operator.fees.verify', [$fee->id, $installment1->id]), [
            'status' => FeeStatus::SUCCESS->value,
        ])
        ->assertRedirect(route('operator.fees.show', $fee->id));

    $fee->refresh();
    $installment1->refresh();
    expect($fee->paid_amount)->toBe(2000000);
    expect($fee->remaining_amount)->toBe(2000000);
    expect($fee->status)->toBe(FeeInvoiceStatus::PARTIAL);
    expect($installment1->verified_by)->toBe($operatorUser->id);
    expect($installment1->paid_at)->not->toBeNull();

    // 4. Final allowed installment (max_installments = 2): partial amount must be rejected
    $this->actingAs($studentUser)
        ->postJson(route('student.fees.pay', $fee->id), ['amount' => 1000000])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('amount');

    // Paying exact remaining_amount succeeds
    $this->actingAs($studentUser)
        ->postJson(route('student.fees.pay', $fee->id), ['amount' => 2000000])
        ->assertOk();
});

test('midtrans webhook validates timing-safe signature, gross_amount, fraud_status, and processes idempotently', function () {
    $student = Student::query()->firstOrFail();
    $activeYear = activeAcademicYear();
    $feeGroup = FeeGroup::query()->firstOrFail();

    $fee = Fee::query()->create([
        'fee_code' => 'UKT-WH-001',
        'student_id' => $student->id,
        'fee_group_id' => $feeGroup->id,
        'academic_year_id' => $activeYear->id,
        'semester' => $student->semester,
        'total_amount' => 3000000,
        'paid_amount' => 0,
        'remaining_amount' => 3000000,
        'status' => FeeInvoiceStatus::UNPAID->value,
    ]);

    $installment = FeeInstallment::query()->create([
        'fee_id' => $fee->id,
        'installment_number' => 1,
        'order_id' => 'UKT-WH-ORDER-1',
        'amount' => 1500000,
        'status' => FeeStatus::PENDING->value,
        'payment_method' => 'midtrans',
    ]);

    $serverKey = 'SB-Mid-server-test';
    $grossAmount = '1500000.00';

    // 1. Invalid signature -> 403
    $this->postJson(route('webhooks.midtrans'), [
        'order_id' => $installment->order_id,
        'status_code' => '200',
        'gross_amount' => $grossAmount,
        'signature_key' => 'invalid-signature',
        'transaction_status' => 'settlement',
    ])->assertForbidden();

    // 2. Capture + challenge keeps Tertunda
    $validSig = signatureMidtrans($installment->order_id, '200', $grossAmount, $serverKey);
    $this->postJson(route('webhooks.midtrans'), [
        'order_id' => $installment->order_id,
        'status_code' => '200',
        'gross_amount' => $grossAmount,
        'signature_key' => $validSig,
        'transaction_status' => 'capture',
        'fraud_status' => 'challenge',
        'payment_type' => 'credit_card',
    ])->assertOk()->assertJsonPath('status', 'pending');

    expect($installment->fresh()->status)->toBe(FeeStatus::PENDING);

    // 3. Tampered gross_amount with matching signature -> 422
    $tamperedGross = '1000000.00';
    $tamperedSig = signatureMidtrans($installment->order_id, '200', $tamperedGross, $serverKey);
    $this->postJson(route('webhooks.midtrans'), [
        'order_id' => $installment->order_id,
        'status_code' => '200',
        'gross_amount' => $tamperedGross,
        'signature_key' => $tamperedSig,
        'transaction_status' => 'settlement',
    ])->assertUnprocessable();

    // 4. Valid settlement -> Paid/Dicicil
    $this->postJson(route('webhooks.midtrans'), [
        'order_id' => $installment->order_id,
        'status_code' => '200',
        'gross_amount' => $grossAmount,
        'signature_key' => $validSig,
        'transaction_status' => 'settlement',
        'payment_type' => 'qris',
    ])->assertOk()->assertJsonPath('status', 'paid');

    $fee->refresh();
    expect($fee->paid_amount)->toBe(1500000);
    expect($fee->remaining_amount)->toBe(1500000);
    expect($fee->status)->toBe(FeeInvoiceStatus::PARTIAL);

    // 5. Idempotent replay -> 200 without double crediting paid_amount
    $this->postJson(route('webhooks.midtrans'), [
        'order_id' => $installment->order_id,
        'status_code' => '200',
        'gross_amount' => $grossAmount,
        'signature_key' => $validSig,
        'transaction_status' => 'settlement',
        'payment_type' => 'qris',
    ])->assertOk()->assertJsonPath('status', 'already_processed');

    expect($fee->fresh()->paid_amount)->toBe(1500000);
});

test('anti-idor blocks cross-department fee access, sanitizes csv exports against formula injection, and generates pdf receipt', function () {
    $operatorUser = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $operator = $operatorUser->operator;
    $adminUser = User::query()->where('email', 'admin@akadema.ac.id')->firstOrFail();
    $studentUser = User::query()->where('email', 'mahasiswa@akadema.ac.id')->firstOrFail();
    $otherDept = Department::query()->where('id', '!=', $operator->department_id)->firstOrFail();
    $feeGroup = FeeGroup::query()->firstOrFail();
    $activeYear = activeAcademicYear();

    // Dangerous student name for CSV Formula Injection test
    $otherUser = User::factory()->create([
        'name' => '=CMD("calc")',
        'email' => 'evil-csv@akadema.ac.id',
    ]);
    $otherUser->assignRole('Student');
    $otherStudent = Student::query()->create([
        'user_id' => $otherUser->id,
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'fee_group_id' => $feeGroup->id,
        'student_number' => '+62812345',
        'semester' => 1,
        'batch' => 2026,
        'status' => StudentStatus::ACTIVE->value,
    ]);

    $foreignFee = Fee::query()->create([
        'fee_code' => 'UKT-FOREIGN-99',
        'student_id' => $otherStudent->id,
        'fee_group_id' => $feeGroup->id,
        'academic_year_id' => $activeYear->id,
        'semester' => 1,
        'total_amount' => 3000000,
        'paid_amount' => 3000000,
        'remaining_amount' => 0,
        'status' => FeeInvoiceStatus::PAID->value,
    ]);

    // Operator cannot view or download receipt of foreign department fee; Student cannot view someone else's fee
    $this->actingAs($operatorUser)
        ->get(route('operator.fees.show', $foreignFee->id))
        ->assertForbidden();

    $this->actingAs($operatorUser)
        ->get(route('operator.fees.receipt', $foreignFee->id))
        ->assertForbidden();

    $this->actingAs($studentUser)
        ->get(route('student.fees.show', $foreignFee->id))
        ->assertForbidden();

    // CSV formula sanitization unit + export check
    expect(CsvExportService::sanitizeCell('=SUM(A1:A2)'))->toBe("'=SUM(A1:A2)");
    expect(CsvExportService::sanitizeCell('+CMD()'))->toBe("'+CMD()");
    expect(CsvExportService::sanitizeCell('-1+1'))->toBe("'-1+1");
    expect(CsvExportService::sanitizeCell('@SUM'))->toBe("'@SUM");

    $export = new FeeRecapExport(collect([$foreignFee->load(['student.user', 'student.department', 'academicYear', 'feeGroup'])]));
    $mapped = $export->map($foreignFee);
    expect($mapped[1])->toBe("'+62812345");
    expect($mapped[2])->toBe("'=CMD(\"calc\")");

    $exportResponse = $this->actingAs($adminUser)
        ->get(route('admin.fees.export', ['format' => 'csv']))
        ->assertOk();

    // PDF Receipt download check
    $pdfResponse = $this->actingAs($adminUser)
        ->get(route('admin.fees.receipt', $foreignFee->id))
        ->assertOk();

    expect($pdfResponse->headers->get('content-type'))->toContain('application/pdf');
    expect(substr($pdfResponse->getContent(), 0, 4))->toBe('%PDF');
});

test('operator and admin can record manual counter payment with audit trail and anti-idor scoping', function () {
    $operatorUser = User::query()->where('email', 'operator@akadema.ac.id')->firstOrFail();
    $operator = $operatorUser->operator;
    $activeYear = activeAcademicYear();
    $feeGroup = FeeGroup::query()->firstOrFail();

    $ownStudent = Student::query()
        ->where('department_id', $operator->department_id)
        ->firstOrFail();

    $ownFee = Fee::query()->create([
        'fee_code' => 'UKT-MANUAL-001',
        'student_id' => $ownStudent->id,
        'fee_group_id' => $feeGroup->id,
        'academic_year_id' => $activeYear->id,
        'semester' => $ownStudent->semester,
        'total_amount' => 3000000,
        'paid_amount' => 0,
        'remaining_amount' => 3000000,
        'status' => FeeInvoiceStatus::UNPAID->value,
    ]);

    $otherDept = Department::query()->where('id', '!=', $operator->department_id)->firstOrFail();
    $otherUser = User::factory()->create(['email' => 'foreign-manual-ukt@akadema.ac.id']);
    $otherUser->assignRole('Student');
    $otherStudent = Student::query()->create([
        'user_id' => $otherUser->id,
        'faculty_id' => $otherDept->faculty_id,
        'department_id' => $otherDept->id,
        'fee_group_id' => $feeGroup->id,
        'student_number' => '2026990888',
        'semester' => 1,
        'batch' => 2026,
        'status' => StudentStatus::ACTIVE->value,
    ]);
    $foreignFee = Fee::query()->create([
        'fee_code' => 'UKT-MANUAL-FOREIGN',
        'student_id' => $otherStudent->id,
        'fee_group_id' => $feeGroup->id,
        'academic_year_id' => $activeYear->id,
        'semester' => 1,
        'total_amount' => 3000000,
        'paid_amount' => 0,
        'remaining_amount' => 3000000,
        'status' => FeeInvoiceStatus::UNPAID->value,
    ]);

    // Operator cannot record manual payment for another department
    $this->actingAs($operatorUser)
        ->post(route('operator.fees.manual-payment', $foreignFee->id), [
            'amount' => 3000000,
            'payment_method' => 'cash',
        ])
        ->assertForbidden();

    // Operator can record manual payment for own department student
    $this->actingAs($operatorUser)
        ->post(route('operator.fees.manual-payment', $ownFee->id), [
            'amount' => 3000000,
            'payment_method' => 'cash',
        ])
        ->assertRedirect(route('operator.fees.show', $ownFee->id));

    $ownFee->refresh();
    expect($ownFee->paid_amount)->toBe(3000000);
    expect($ownFee->remaining_amount)->toBe(0);
    expect($ownFee->status)->toBe(FeeInvoiceStatus::PAID);

    $installment = FeeInstallment::query()->where('fee_id', $ownFee->id)->firstOrFail();
    expect($installment->status)->toBe(FeeStatus::SUCCESS);
    expect($installment->payment_method)->toBe('cash');
    expect($installment->verified_by)->toBe($operatorUser->id);
});
