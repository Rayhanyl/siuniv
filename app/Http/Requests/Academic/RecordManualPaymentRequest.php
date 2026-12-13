<?php

namespace App\Http\Requests\Academic;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RecordManualPaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAnyRole(['Admin', 'Operator']) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'amount' => ['required', 'integer', 'min:1'],
            'payment_method' => ['nullable', Rule::in(['manual', 'cash', 'transfer'])],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'amount.required' => 'Nominal pembayaran manual wajib diisi.',
            'amount.integer' => 'Nominal pembayaran harus berupa bilangan bulat.',
            'amount.min' => 'Nominal pembayaran minimal Rp 1.',
            'payment_method.in' => 'Metode pembayaran hanya boleh manual, cash, atau transfer.',
        ];
    }
}
