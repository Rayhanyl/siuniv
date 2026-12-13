<?php

namespace App\Http\Requests\Admin\Cms;

use App\Enums\ArticleCategory;
use App\Enums\ArticleStatus;
use App\Http\Requests\Concerns\HasSafeImageRules;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveArticleRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', Rule::in(array_column(ArticleCategory::cases(), 'value'))],
            'thumbnail' => $this->safeImageRules(),
            'excerpt' => ['required', 'string', 'max:500'],
            'content' => ['required', 'string', 'min:20', 'max:50000'],
            'status' => ['required', Rule::in(array_column(ArticleStatus::cases(), 'value'))],
            'published_at' => ['nullable', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return array_merge(
            [
                'title.required' => 'Judul artikel wajib diisi.',
                'category.required' => 'Kategori artikel wajib dipilih.',
                'category.in' => 'Kategori artikel tidak valid.',
                'excerpt.required' => 'Ringkasan artikel wajib diisi.',
                'excerpt.max' => 'Ringkasan artikel maksimal 500 karakter.',
                'content.required' => 'Isi artikel wajib diisi.',
                'content.min' => 'Isi artikel minimal 20 karakter.',
                'status.required' => 'Status publikasi wajib dipilih.',
                'status.in' => 'Status publikasi tidak valid.',
                'published_at.date' => 'Format tanggal terbit tidak valid.',
            ],
            $this->safeImageMessages('thumbnail', 'Thumbnail artikel'),
        );
    }
}
