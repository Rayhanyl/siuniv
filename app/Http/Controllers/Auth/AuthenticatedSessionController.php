<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        $user = $request->user();
        $intended = $request->session()->get('url.intended');

        if ($user && is_string($intended) && ! $this->isIntendedPathAllowedForUser($user, $intended)) {
            $request->session()->forget('url.intended');

            return redirect(route('dashboard', absolute: false));
        }

        return redirect()->intended(route('dashboard', absolute: false));
    }

    /**
     * Cegah pengalihan intended URL ke area role lain yang memicu halaman 403.
     */
    private function isIntendedPathAllowedForUser(Authenticatable $user, string $intendedUrl): bool
    {
        $path = '/'.ltrim((string) parse_url($intendedUrl, PHP_URL_PATH), '/');

        $restrictedPrefixes = [
            '/admin' => 'Admin',
            '/operator' => 'Operator',
            '/teacher' => 'Teacher',
            '/student' => 'Student',
        ];

        foreach ($restrictedPrefixes as $prefix => $requiredRole) {
            if ($path === $prefix || str_starts_with($path, $prefix.'/')) {
                return method_exists($user, 'hasRole') && $user->hasRole($requiredRole);
            }
        }

        return true;
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return redirect('/');
    }
}
