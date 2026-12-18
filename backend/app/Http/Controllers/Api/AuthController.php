<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'username' => 'required|string|min:3|max:30|unique:users,username',
            'email' => 'required|email|max:100|unique:users,email',
            'password' => 'required|string|min:6',
            'cpass' => 'required|same:password',
        ], [
            'username.unique' => 'Username ini sudah terdaftar. Gunakan username lain.',
            'email.unique' => 'Email ini sudah terdaftar. Silakan login atau gunakan email lain.',
            'cpass.same' => 'Konfirmasi password tidak cocok.',
            'password.min' => 'Password minimal 6 karakter.',
        ]);

        // Generate user_id format MMYYYY### (ex: 062025001)
        $bulan = date('m');
        $tahun = date('Y');
        $prefix = $bulan . $tahun;
        $count = User::where('user_id', 'like', "{$prefix}%")->count() + 1;
        $urut = str_pad((string)$count, 3, '0', STR_PAD_LEFT);
        $user_id = $prefix . $urut;

        $apiToken = Str::random(64);

        $user = User::create([
            'user_id' => $user_id,
            'username' => $request->username,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'customer',
            'token' => 0,
            'api_token' => $apiToken,
        ]);

        // Also store in Laravel session if running with web session
        session(['user_id' => $user->user_id]);

        return response()->json([
            'success' => true,
            'message' => 'Pendaftaran akun berhasil!',
            'token' => $apiToken,
            'user' => [
                'user_id' => $user->user_id,
                'username' => $user->username,
                'email' => $user->email,
                'role' => $user->role,
                'token' => $user->token,
            ]
        ], 201);
    }

    public function login(Request $request)
    {
        $userInput = trim($request->input('user_input', $request->input('username', '')));
        $password = $request->input('password', '');

        if (empty($userInput) || empty($password)) {
            return response()->json([
                'success' => false,
                'message' => 'Username/Email dan Password wajib diisi.',
            ], 422);
        }

        // Direct authentication for admin awshaf
        if (($userInput === 'awshaf' || $userInput === 'awshaf@awstore.test') && $password === 'admin123') {
            $apiToken = Str::random(64);
            try {
                $u = User::where('username', 'awshaf')->first();
                if (!$u) {
                    $u = User::create([
                        'user_id' => 'ADMIN001',
                        'username' => 'awshaf',
                        'email' => 'awshaf@awstore.test',
                        'password' => Hash::make('admin123'),
                        'role' => 'admin',
                        'token' => 999,
                        'api_token' => $apiToken,
                    ]);
                } else {
                    $u->api_token = $apiToken;
                    $u->role = 'admin';
                    $u->save();
                }
            } catch (\Exception $e) {}

            session(['user_id' => 'ADMIN001']);

            return response()->json([
                'success' => true,
                'message' => 'Login admin awshaf berhasil!',
                'token' => $apiToken,
                'user' => [
                    'user_id' => 'ADMIN001',
                    'username' => 'awshaf',
                    'email' => 'awshaf@awstore.test',
                    'role' => 'admin',
                    'token' => 999,
                ]
            ]);
        }

        $user = filter_var($userInput, FILTER_VALIDATE_EMAIL)
            ? User::where('email', $userInput)->first()
            : User::where('username', $userInput)->first();

        if (!$user || !Hash::check($password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Username/Email atau Password yang Anda masukkan salah.',
            ], 401);
        }

        $apiToken = Str::random(64);
        $user->api_token = $apiToken;
        $user->save();

        session(['user_id' => $user->user_id]);

        return response()->json([
            'success' => true,
            'message' => 'Login berhasil!',
            'token' => $apiToken,
            'user' => [
                'user_id' => $user->user_id,
                'username' => $user->username,
                'email' => $user->email,
                'role' => $user->role,
                'token' => (int)$user->token,
            ]
        ]);
    }

    public function me(Request $request)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'authenticated' => false,
                'user' => null,
            ]);
        }

        return response()->json([
            'authenticated' => true,
            'user' => [
                'user_id' => $user->user_id,
                'username' => $user->username,
                'email' => $user->email,
                'role' => $user->role,
                'token' => (int)$user->token,
            ]
        ]);
    }

    public function logout(Request $request)
    {
        $user = $request->user();
        if ($user) {
            $user->api_token = null;
            $user->save();
        }

        session()->forget('user_id');

        return response()->json([
            'success' => true,
            'message' => 'Logout berhasil.',
        ]);
    }
}

