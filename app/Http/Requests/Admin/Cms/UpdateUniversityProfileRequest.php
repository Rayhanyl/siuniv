<?php

namespace App\Http\Requests\Admin\Cms;

use App\Http\Requests\Concerns\HasSafeImageRules;
use Illuminate\Foundation\Http\FormRequest;

class UpdateUniversityProfileRequest extends FormRequest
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
            'university_name' => ['required', 'string', 'max:255'],
            'tagline' => ['nullable', 'string', 'max:255'],
            'accreditation' => ['nullable', 'string', 'max:255'],
            'rector_name' => ['nullable', 'string', 'max:255'],
            'rector_message' => ['nullable', 'string', 'max:10000'],
            'history' => ['nullable', 'string', 'max:10000'],
            'vision' => ['nullable', 'string', 'max:10000'],
            'mission' => ['nullable', 'string', 'max:10000'],
            'pmb_description' => ['nullable', 'string', 'max:10000'],
            'pmb_schedule' => ['nullable', 'string', 'max:10000'],
            'pmb_requirements' => ['nullable', 'string', 'max:10000'],
            'logo' => $this->safeImageRules(),
            'hero_image' => $this->safeImageRules(),
            'rector_photo' => $this->safeImageRules(),
            'email' => ['nullable', 'email', 'max:150'],
            'phone' => ['nullable', 'string', 'max:100'],
            'whatsapp' => ['nullable', 'string', 'max:100'],
            'service_hours' => ['nullable', 'string', 'max:100'],
            'address' => ['nullable', 'string', 'max:500'],
            'maps_embed_url' => [
                'nullable',
                'string',
                'max:1000',
                'url:https',
                'starts_with:https://www.google.com/maps/embed',
            ],
            'instagram_url' => ['nullable', 'string', 'max:500', 'url:https'],
            'youtube_url' => ['nullable', 'string', 'max:500', 'url:https'],
            'website_url' => ['nullable', 'string', 'max:500', 'url:https'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return array_merge(
            [
                'university_name.required' => 'Nama universitas wajib diisi.',
                'email.email' => 'Format alamat email kampus tidak valid.',
                'maps_embed_url.url' => 'URL embed peta harus menggunakan protokol https://.',
                'maps_embed_url.starts_with' => 'URL embed peta harus berasal dari https://www.google.com/maps/embed.',
                'instagram_url.url' => 'Tautan Instagram harus berupa URL https:// yang valid.',
                'youtube_url.url' => 'Tautan YouTube harus berupa URL https:// yang valid.',
                'website_url.url' => 'Tautan website harus berupa URL https:// yang valid.',
            ],
            $this->safeImageMessages('logo', 'Logo universitas'),
            $this->safeImageMessages('hero_image', 'Foto hero'),
            $this->safeImageMessages('rector_photo', 'Foto rektor'),
        );
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'university_name' => 'nama universitas',
            'maps_embed_url' => 'URL embed Google Maps',
            'instagram_url' => 'URL Instagram',
            'youtube_url' => 'URL YouTube',
            'website_url' => 'URL website',
        ];
    }
}
