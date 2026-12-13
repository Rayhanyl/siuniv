<?php

namespace App\Http\Requests\Admin\Cms;

use App\Http\Requests\Concerns\HasSafeImageRules;
use Illuminate\Foundation\Http\FormRequest;

class SaveTestimonialRequest extends FormRequest
{
    use HasSafeImageRules;

    public function authorize(): bool
    {
        return $this->user()?->hasRole('Admin') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'role_or_batch' => ['required', 'string', 'max:120'],
            'department_name' => ['required', 'string', 'max:120'],
            'quote' => ['required', 'string', 'min:10', 'max:600'],
            'photo' => $this->safeImageRules(),
            'is_active' => ['required', 'boolean'],
            'sort_order' => ['required', 'integer', 'min:0', 'max:999'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return array_merge(
            [
                'name.required' => 'Nama narasumber wajib diisi.',
                'role_or_batch.required' => 'Status/angkatan narasumber wajib diisi.',
                'department_name.required' => 'Program studi wajib diisi.',
                'quote.required' => 'Kutipan testimoni wajib diisi.',
                'quote.min' => 'Kutipan testimoni minimal 10 karakter.',
                'quote.max' => 'Kutipan testimoni maksimal 600 karakter.',
                'sort_order.integer' => 'Urutan tampil harus berupa angka bulat.',
                'sort_order.min' => 'Urutan tampil minimal 0.',
                'sort_order.max' => 'Urutan tampil maksimal 999.',
            ],
            $this->safeImageMessages('photo', 'Foto narasumber'),
        );
    }
}
