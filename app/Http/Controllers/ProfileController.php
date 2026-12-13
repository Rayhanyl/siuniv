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
        $user = $request->user();

        $user?->loadMissing([
            'operator.faculty:id,name',
            'operator.department:id,name',
            'teacher.faculty:id,name',
            'teacher.department:id,name',
            'student.faculty:id,name',
            'student.department:id,name',
            'student.classroom:id,name',
            'student.feeGroup:id,group,amount',
        ]);

        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $user instanceof MustVerifyEmail,
            'emailVerified' => (bool) $user?->hasVerifiedEmail(),
            'status' => session('status'),
            'identity' => $this->resolveAcademicIdentity($user),
        ]);
    }

    /**
     * @return array<string, mixed>|null
     */
    protected function resolveAcademicIdentity(mixed $user): ?array
    {
        if (! $user) {
            return null;
        }

        if ($user->hasRole('Student') && $user->student) {
            return [
                'role' => 'Student',
                'role_label' => 'Mahasiswa',
                'identifier_label' => 'NIM',
                'identifier' => $user->student->student_number,
                'status' => $user->student->status?->value ?? $user->student->status,
                'faculty' => $user->student->faculty?->name,
                'department' => $user->student->department?->name,
                'classroom' => $user->student->classroom?->name,
                'batch' => $user->student->batch,
                'semester' => $user->student->semester,
                'fee_group' => $user->student->feeGroup?->group,
            ];
        }

        if ($user->hasRole('Teacher') && $user->teacher) {
            return [
                'role' => 'Teacher',
                'role_label' => 'Dosen Pengampu',
                'identifier_label' => 'NIDN / NIP',
                'identifier' => $user->teacher->teacher_number,
                'academic_title' => $user->teacher->academic_title,
                'faculty' => $user->teacher->faculty?->name,
                'department' => $user->teacher->department?->name,
            ];
        }

        if ($user->hasRole('Operator') && $user->operator) {
            return [
                'role' => 'Operator',
                'role_label' => 'Operator Fakultas / Prodi',
                'identifier_label' => 'Nomor Pegawai',
                'identifier' => $user->operator->employee_number,
                'faculty' => $user->operator->faculty?->name,
                'department' => $user->operator->department?->name,
            ];
        }

        if ($user->hasRole('Admin')) {
            return [
                'role' => 'Admin',
                'role_label' => 'Admin Universitas',
                'identifier_label' => 'Otoritas',
                'identifier' => 'Pusat Sistem & Lintas Fakultas',
            ];
        }

        return null;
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
