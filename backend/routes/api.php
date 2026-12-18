<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\PaymentMethodController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\RedeemController;
use App\Http\Controllers\Api\HistoryController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Middleware\AuthenticateApiToken;
use App\Http\Middleware\EnsureAdmin;

/*
|--------------------------------------------------------------------------
| AWSTORE Decoupled REST API Routes
|--------------------------------------------------------------------------
|
| Base URL: /api/...
| All endpoints return JSON formatted responses.
|
*/

// ==========================
// 1. PUBLIC ROUTES
// ==========================

// Authentication
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

// Catalog & Options
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products.php', [ProductController::class, 'index']);
Route::get('/payment-methods', [PaymentMethodController::class, 'index']);
Route::get('/payment_methods.php', [PaymentMethodController::class, 'index']);
Route::get('/rewards', [RedeemController::class, 'rewards']);
Route::get('/orders/{id}/status', [OrderController::class, 'status']);

// Legacy direct endpoint handlers for maximum compatibility
Route::any('/auth.php', function (\Illuminate\Http\Request $request) {
    $action = $request->query('action', 'me');
    $authController = app(AuthController::class);
    if ($action === 'login') return $authController->login($request);
    if ($action === 'register') return $authController->register($request);
    if ($action === 'logout') return $authController->logout($request);
    return $authController->me($request);
});

// ==========================
// 2. AUTHENTICATED USER ROUTES
// ==========================
Route::middleware(AuthenticateApiToken::class)->group(function () {
    
    // User profile & session
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Order & Purchase
    Route::post('/orders', [OrderController::class, 'store']);

    // Token Redeem
    Route::post('/redeems', [RedeemController::class, 'redeem']);
    Route::post('/redeems/confirm', [RedeemController::class, 'confirmDelivery']);

    // User History
    Route::get('/history', [HistoryController::class, 'index']);

    // ==========================
    // 3. ADMIN MANAGEMENT ROUTES
    // ==========================
    Route::middleware(EnsureAdmin::class)->prefix('admin')->group(function () {
        Route::get('/dashboard', [AdminController::class, 'dashboard']);
        Route::post('/transactions/{id}/verify', [AdminController::class, 'verifyTransaction']);
        Route::post('/redeems/{id}/complete', [AdminController::class, 'completeRedeem']);

        // Catalog & Payment Management
        Route::post('/products', [AdminController::class, 'saveProduct']);
        Route::delete('/products/{id}', [AdminController::class, 'deleteProduct']);
        Route::post('/payment-methods', [AdminController::class, 'savePaymentMethod']);
        Route::delete('/payment-methods/{id}', [AdminController::class, 'deletePaymentMethod']);
        Route::post('/payment-methods/{id}/toggle', [AdminController::class, 'togglePaymentMethod']);
        Route::post('/upload', [AdminController::class, 'uploadImage']);
    });

});
