<?php

namespace App\Http\Middleware;

use App\Enums\StudentStatus;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsActive
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user) {
            return $next($request);
        }

        $isTrashed = method_exists($user, 'trashed') && $user->trashed();
        $studentStatus = $user->student?->status;
        $isNonActiveStudent = $studentStatus === StudentStatus::NON_ACTIVE
            || $studentStatus === StudentStatus::NON_ACTIVE->value;

        if ($isTrashed || $isNonActiveStudent) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            flashMessage('Akun Anda berstatus non-aktif. Silakan hubungi admin akademik.', 'error');

            return redirect()->route('login');
        }

        return $next($request);
    }
}
