<?php

use App\Http\Middleware\EnsurePasswordChanged;
use App\Http\Middleware\EnsureUserIsActive;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\NoCacheAuthenticated;
use App\Http\Middleware\SecurityHeaders;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Spatie\Permission\Exceptions\UnauthorizedException;
use Spatie\Permission\Middleware\PermissionMiddleware;
use Spatie\Permission\Middleware\RoleMiddleware;
use Spatie\Permission\Middleware\RoleOrPermissionMiddleware;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->web(append: [
            SecurityHeaders::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'role' => RoleMiddleware::class,
            'permission' => PermissionMiddleware::class,
            'role_or_permission' => RoleOrPermissionMiddleware::class,
            'active' => EnsureUserIsActive::class,
            'password.changed' => EnsurePasswordChanged::class,
            'no_cache' => NoCacheAuthenticated::class,
        ]);

        $middleware->validateCsrfTokens(except: [
            'webhooks/midtrans',
        ]);

        if ($trustedProxies = env('TRUSTED_PROXIES')) {
            $proxies = $trustedProxies === '*'
                ? '*'
                : array_map('trim', explode(',', $trustedProxies));
            $middleware->trustProxies(at: $proxies);
        }
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->respond(function (Response $response, \Throwable $exception, Request $request) {
            $status = $response->getStatusCode();
            $isPureJsonRequest = $request->expectsJson() && ! $request->header('X-Inertia');

            if (in_array($status, [403, 404], true) && ! $isPureJsonRequest) {
                $page = $status === 403 ? 'Errors/403' : 'Errors/404';
                $message = null;

                if ($status === 403) {
                    if ($exception instanceof UnauthorizedException) {
                        $message = 'Akun Anda tidak memiliki hak akses (peran) untuk membuka halaman ini. Silakan kembali ke dasbor sesuai peran Anda.';
                    } elseif ($exception->getMessage() && $exception->getMessage() !== 'This action is unauthorized.') {
                        $message = $exception->getMessage();
                    }
                }

                return Inertia::render($page, array_filter([
                    'status' => $status,
                    'message' => $message,
                ], static fn ($value) => $value !== null))
                    ->toResponse($request)
                    ->setStatusCode($status);
            }

            if (! app()->environment(['local', 'testing']) && in_array($status, [500, 503], true) && ! $isPureJsonRequest) {
                return Inertia::render('Errors/500', ['status' => $status])
                    ->toResponse($request)
                    ->setStatusCode($status);
            }

            if ($status === 419) {
                return back()->with([
                    'flashMessage' => [
                        'type' => 'warning',
                        'message' => 'Sesi halaman telah berakhir, silakan muat ulang dan coba lagi.',
                    ],
                ]);
            }

            return $response;
        });
    })->create();
