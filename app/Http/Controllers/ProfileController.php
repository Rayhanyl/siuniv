<?php

namespace App\Http\Controllers;

use App\Enums\MessageType;
use App\Http\Requests\ProfileUpdateRequest;
use App\Traits\Hasfile;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    use Hasfile;

    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
        ]);
    }

    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->safe()->only(['name', 'email']);

        $user->fill($validated);

        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }

        if ($request->hasFile('avatar')) {
            $user->avatar = $this->update_file($request, $user, 'avatar', 'avatars');
        }

        $user->save();

        flashMessage(MessageType::UPDATED->message('profil akun'));

        return Redirect::route('profile.edit');
    }

    public function destroy(Request $request): RedirectResponse
    {
        abort(403, 'Penghapusan akun mandiri dinonaktifkan. Hubungi admin akademik.');
    }
}
