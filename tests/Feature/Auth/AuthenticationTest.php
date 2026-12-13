<?php

use App\Models\User;
use Database\Seeders\RoleSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('login screen can be rendered', function () {
    $response = $this->get('/login');

    $response->assertStatus(200);
});

test('users can authenticate using the login screen', function () {
    $user = User::factory()->create();

    $response = $this->post('/login', [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('dashboard', absolute: false));
});

test('users can not authenticate with invalid password', function () {
    $user = User::factory()->create();

    $this->post('/login', [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
});

test('users can logout', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post('/logout');

    $this->assertGuest();
    $response->assertRedirect('/');
});

test('login clears cross-role intended url and renders indonesian inertia 403 page on forbidden route', function () {
    $this->seed(RoleSeeder::class);

    $student = User::factory()->create();
    $student->assignRole('Student');

    $loginResponse = $this->withSession(['url.intended' => url('/admin/dashboard')])
        ->post('/login', [
            'email' => $student->email,
            'password' => 'password',
        ]);

    $loginResponse->assertRedirect(route('dashboard', absolute: false));

    $forbiddenResponse = $this->actingAs($student)->get('/admin/dashboard');
    $forbiddenResponse->assertForbidden();
    $forbiddenResponse->assertInertia(fn (Assert $page) => $page
        ->component('Errors/403')
        ->where('status', 403)
        ->where('message', fn (string $msg) => str_contains($msg, 'hak akses (peran)'))
    );
});
