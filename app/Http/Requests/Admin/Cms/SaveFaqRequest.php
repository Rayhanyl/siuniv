<?php

namespace App\Http\Requests\Admin\Cms;

use App\Enums\FaqCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveFaqRequest extends FormRequest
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
        return [
            'question' => ['required', 'string', 'min:5', 'max:255'],
            'answer' => ['required', 'string', 'min:5', 'max:2000'],
            'category' => ['required', Rule::in(array_column(FaqCategory::cases(), 'value'))],
            'is_active' => ['required', 'boolean'],
            'sort_order' => ['required', 'integer', 'min:0', 'max:999'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'question.required' => 'Pertanyaan FAQ wajib diisi.',
            'question.min' => 'Pertanyaan FAQ minimal 5 karakter.',
            'answer.required' => 'Jawaban FAQ wajib diisi.',
            'answer.min' => 'Jawaban FAQ minimal 5 karakter.',
            'category.required' => 'Kategori FAQ wajib dipilih.',
            'category.in' => 'Kategori FAQ tidak valid.',
            'sort_order.integer' => 'Urutan tampil harus berupa angka bulat.',
        ];
    }
}
