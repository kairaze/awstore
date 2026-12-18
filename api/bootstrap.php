<?php
// api/bootstrap.php - CORS, Session, Database & Helper Functions

// 1. Error reporting (disable in production if needed, log errors)
error_reporting(E_ALL);
ini_set('display_errors', '0');

// 2. CORS configuration
$allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:3000',
    'http://localhost',
    'http://127.0.0.1',
    'http://awstore.test'
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowedOrigins) || empty($origin)) {
    header("Access-Control-Allow-Origin: " . ($origin ?: '*'));
} else {
    header("Access-Control-Allow-Origin: " . $origin);
}

header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept");
header("Content-Type: application/json; charset=UTF-8");

// Respond to preflight OPTIONS request
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 3. Session Configuration
if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.cookie_lifetime', 604800);
    ini_set('session.gc_maxlifetime', 604800);
    @session_set_cookie_params([
        'lifetime' => 604800,
        'path' => '/',
        'domain' => '',
        'secure' => false,
        'httponly' => true,
        'samesite' => 'Lax'
    ]);
    @session_start();
}

// 4. Include Database Connection
require_once __DIR__ . '/../db.php';
date_default_timezone_set('Asia/Jakarta');

// 5. Utility Functions & Token Management
const AUTH_SECRET = 'AWSTORE_SECRET_KEY_2026_SECURE_TOKEN_DECOUPLED';

function generate_auth_token(string $userId, string $username, string $role): string {
    $header = base64_encode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
    $payload = base64_encode(json_encode([
        'user_id' => $userId,
        'username' => $username,
        'role' => $role,
        'exp' => time() + (86400 * 30) // 30 days
    ]));
    $signature = hash_hmac('sha256', "$header.$payload", AUTH_SECRET);
    return "$header.$payload.$signature";
}

function verify_auth_token(?string $token): ?array {
    if (!$token) return null;
    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;
    [$header, $payload, $signature] = $parts;
    $expected = hash_hmac('sha256', "$header.$payload", AUTH_SECRET);
    if (!hash_equals($expected, $signature)) return null;
    $data = json_decode(base64_decode($payload), true);
    if (!$data || !isset($data['user_id'])) return null;
    if (isset($data['exp']) && $data['exp'] < time()) return null;
    return $data;
}

function get_bearer_token(): ?string {
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (empty($header) && function_exists('getallheaders')) {
        $headers = getallheaders();
        $header = $headers['Authorization'] ?? $headers['authorization'] ?? '';
    }
    if (empty($header) && function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        $header = $headers['Authorization'] ?? $headers['authorization'] ?? '';
    }
    if (!empty($header) && preg_match('/Bearer\s+(\S+)/i', $header, $matches)) {
        return $matches[1];
    }
    return null;
}

function json_response($data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit();
}

function get_json_input(): array {
    $raw = file_get_contents('php://input');
    if (!empty($raw)) {
        $json = json_decode($raw, true);
        if (json_last_error() === JSON_ERROR_NONE && is_array($json)) {
            return $json;
        }
    }
    return $_POST;
}

function require_auth(): array {
    // 1. Check Bearer token first for decoupled REST API
    $bearer = get_bearer_token();
    if ($bearer) {
        $tokenUser = verify_auth_token($bearer);
        if ($tokenUser) {
            $_SESSION['user_id'] = $tokenUser['user_id'];
            $_SESSION['username'] = $tokenUser['username'];
            $_SESSION['role'] = $tokenUser['role'];
            return [
                'user_id' => $tokenUser['user_id'],
                'username' => $tokenUser['username'],
                'role' => $tokenUser['role']
            ];
        }
    }

    // 2. Check Session
    if (isset($_SESSION['user_id'])) {
        return [
            'user_id' => $_SESSION['user_id'],
            'username' => $_SESSION['username'] ?? '',
            'role' => $_SESSION['role'] ?? 'customer'
        ];
    }

    json_response([
        'success' => false,
        'message' => 'Silakan login terlebih dahulu untuk melanjutkan.'
    ], 401);
}

function require_admin(): array {
    $user = require_auth();
    if ($user['role'] !== 'admin') {
        json_response([
            'success' => false,
            'message' => 'Akses terlarang. Diperlukan hak akses administrator.'
        ], 403);
    }
    return $user;
}

