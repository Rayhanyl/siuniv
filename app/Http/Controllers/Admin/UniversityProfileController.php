<?php

namespace App\Http\Controllers\Admin;

use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Cms\UpdateUniversityProfileRequest;
use App\Models\UniversityProfile;
use App\Traits\Hasfile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class UniversityProfileController extends Controller
{
    use Hasfile;

    public function edit(): Response
    {
        $profile = UniversityProfile::query()->first();

        return Inertia::render('Admin/Cms/UniversityProfile', [
            'profile' => $profile,
        ]);
    }

    public function update(UpdateUniversityProfileRequest $request): RedirectResponse
    {
        $profile = UniversityProfile::query()->first() ?? new UniversityProfile();

        $data = $request->safe()->except(['logo', 'hero_image', 'rector_photo']);
        $profile->fill($data);

        foreach ([
            'logo' => 'cms/university',
            'hero_image' => 'cms/university',
            'rector_photo' => 'cms/university',
        ] as $field => $folder) {
            if ($request->hasFile($field)) {
                $profile->{$field} = $this->update_file($request, $profile, $field, $folder);
            }
        }

        $profile->save();

        Cache::forget('university_profile_shared');

        flashMessage(MessageType::UPDATED->message('profil universitas'));

        return redirect()->route('admin.cms.university-profile.edit');
    }
}
