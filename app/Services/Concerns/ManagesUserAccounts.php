<?php

namespace App\Services\Concerns;

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

trait ManagesUserAccounts
{
    /**
     * @param  array<string, mixed>  $data
     */
    protected function createUserAccount(
        array $data,
        string $role,
        ?UploadedFile $avatar = null,
    ): User {
        $avatarPath = $avatar ? $avatar->store('avatars', 'public') : null;

        $user = User::query()->create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make((string) $data['password']),
            'avatar' => $avatarPath,
            'email_verified_at' => now(),
            'must_change_password' => true,
        ]);

        $user->syncRoles([$role]);

        return $user;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    protected function updateUserAccount(
        User $user,
        array $data,
        ?UploadedFile $avatar = null,
    ): void {
        $payload = [
            'name' => $data['name'],
            'email' => $data['email'],
        ];

        if (! empty($data['password'])) {
            $payload['password'] = Hash::make((string) $data['password']);
        }

        if ($avatar) {
            if ($user->avatar) {
                Storage::disk('public')->delete($user->avatar);
            }
            $payload['avatar'] = $avatar->store('avatars', 'public');
        }

        $user->update($payload);
    }

    protected function deleteUserAccount(?User $user): void
    {
        if (! $user) {
            return;
        }

        if ($user->avatar) {
            Storage::disk('public')->delete($user->avatar);
        }

        $user->delete();
    }
}
