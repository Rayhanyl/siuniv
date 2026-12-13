<?php

namespace App\Http\Requests\Academic;

use Illuminate\Foundation\Http\FormRequest;

class PayFeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('Student') && $this->user()?->student !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'amount' => ['required', 'integer', 'min:1'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'amount.required' => 'Nominal pembayaran wajib diisi.',
            'amount.integer' => 'Nominal pembayaran harus berupa bilangan bulat.',
            'amount.min' => 'Nominal pembayaran minimal Rp 1.',
        ];
    }
}
