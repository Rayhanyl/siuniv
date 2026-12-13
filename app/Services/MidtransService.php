<?php

namespace App\Services;

use App\Enums\FeeStatus;
use App\Models\Fee;
use App\Models\FeeInstallment;
use App\Models\Student;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

class MidtransService
{
    public function isConfigured(): bool
    {
        return !empty(config('midtrans.server_key')) && !empty(config('midtrans.client_key'));
    }

    public function createSnapTransaction(FeeInstallment $installment, Fee $fee, Student $student): string
    {
        $serverKey = (string) config('midtrans.server_key');

        if ($serverKey === '') {
            throw ValidationException::withMessages([
                'payment' => 'Kredensial Midtrans belum dikonfigurasi oleh administrator.',
            ]);
        }

        $snapApiUrl = config('midtrans.is_production')
            ? 'https://app.midtrans.com/snap/v1/transactions'
            : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

        $studentName = $student->user?->name ?? $student->student_number;
        $studentEmail = $student->user?->email ?? 'student@akadema.ac.id';

        $payload = [
            'transaction_details' => [
                'order_id' => $installment->order_id,
                'gross_amount' => (int) $installment->amount,
            ],
            'customer_details' => [
                'first_name' => $studentName,
                'email' => $studentEmail,
            ],
            'item_details' => [
                [
                    'id' => $fee->fee_code . '-T' . $installment->installment_number,
                    'price' => (int) $installment->amount,
                    'quantity' => 1,
                    'name' => substr("UKT {$fee->fee_code} (Termin #{$installment->installment_number})", 0, 50),
                ],
            ],
        ];

        $response = Http::withBasicAuth($serverKey, '')
            ->acceptJson()
            ->timeout(15)
            ->post($snapApiUrl, $payload);

        if (!$response->successful()) {
            throw ValidationException::withMessages([
                'payment' => 'Gagal menghubungi gateway pembayaran Midtrans. Silakan coba beberapa saat lagi.',
            ]);
        }

        $token = (string) $response->json('token', '');

        if ($token === '') {
            throw ValidationException::withMessages([
                'payment' => 'Token pembayaran Snap tidak tersedia dari Midtrans.',
            ]);
        }

        return $token;
    }

    public function verifySignature(
        string $orderId,
        string $statusCode,
        string $grossAmount,
        string $signatureKey,
    ): bool {
        $serverKey = (string) config('midtrans.server_key');
        if ($serverKey === '' || $signatureKey === '') {
            return false;
        }

        $expectedSignature = signatureMidtrans($orderId, $statusCode, $grossAmount, $serverKey);

        return hash_equals($expectedSignature, $signatureKey);
    }

    public function mapTransactionOutcome(string $transactionStatus, ?string $fraudStatus = null): FeeStatus
    {
        return match ($transactionStatus) {
            'settlement' => FeeStatus::SUCCESS,
            'capture' => match ($fraudStatus) {
                'accept' => FeeStatus::SUCCESS,
                'deny' => FeeStatus::FAILED,
                default => FeeStatus::PENDING,
            },
            'deny', 'cancel', 'expire', 'failure' => FeeStatus::FAILED,
            default => FeeStatus::PENDING,
        };
    }

    /**
     * @return array<string, mixed>
     */
    public function fetchTransactionStatus(string $orderId): array
    {
        $serverKey = (string) config('midtrans.server_key');
        if ($serverKey === '') {
            return [];
        }

        $baseUrl = rtrim((string) config('midtrans.api_base_url'), '/');

        $response = Http::withBasicAuth($serverKey, '')
            ->acceptJson()
            ->timeout(15)
            ->get("{$baseUrl}/v2/{$orderId}/status");

        return $response->successful() ? (array) $response->json() : [];
    }
}
