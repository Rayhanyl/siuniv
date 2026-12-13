<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UniversityProfile extends Model
{
    protected $fillable = [
        'university_name',
        'tagline',
        'accreditation',
        'rector_name',
        'rector_message',
        'history',
        'vision',
        'mission',
        'pmb_description',
        'pmb_schedule',
        'pmb_requirements',
        'logo',
        'hero_image',
        'rector_photo',
        'email',
        'phone',
        'whatsapp',
        'service_hours',
        'address',
        'maps_embed_url',
        'instagram_url',
        'youtube_url',
        'website_url',
    ];
}
