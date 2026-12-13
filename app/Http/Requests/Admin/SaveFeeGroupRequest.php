<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveFeeGroupRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('Admin') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $feeGroupId = $this->route('fee_group')?->id;

        return [
            'group' => [
                'required',
                'integer',
                'min:1',
                'max:20',
                Rule::unique('fee_groups', 'group')->ignore($feeGroupId),
            ],
            'amount' => ['required', 'integer', 'min:0'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'group.required' => 'Nomor golongan UKT wajib diisi.',
            'group.integer' => 'Nomor golongan UKT harus berupa angka bulat.',
            'group.min' => 'Nomor golongan UKT minimal 1.',
            'group.max' => 'Nomor golongan UKT maksimal 20.',
            'group.unique' => 'Golongan UKT tersebut sudah terdaftar.',
            'amount.required' => 'Nominal UKT wajib diisi.',
            'amount.integer' => 'Nominal UKT harus berupa angka bulat.',
            'amount.min' => 'Nominal UKT minimal Rp 0.',
        ];
    }
}
