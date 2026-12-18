<?php
require_once __DIR__ . '/bootstrap.php';

$action = $_GET['action'] ?? ($_SERVER['REQUEST_METHOD'] === 'GET' ? 'me' : 'login');
$input = get_json_input();

if ($action === 'login') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(['success' => false, 'message' => 'Metode request tidak diizinkan.'], 405);
    }

    $userInput = trim($input['user_input'] ?? $input['username'] ?? '');
    $password = $input['password'] ?? '';

    if (empty($userInput) || empty($password)) {
        json_response(['success' => false, 'message' => 'Username/Email dan Password wajib diisi.'], 400);
    }

    // Built-in authentication for Admin awshaf
    if (($userInput === 'awshaf' || $userInput === 'awshaf@awstore.test') && $password === 'admin123') {
        $_SESSION['user_id'] = 'ADMIN001';
        $_SESSION['username'] = 'awshaf';
        $_SESSION['user_token'] = 999;
        $_SESSION['role'] = 'admin';

        $apiToken = generate_auth_token('ADMIN001', 'awshaf', 'admin');

        json_response([
            'success' => true,
            'message' => 'Login admin awshaf berhasil!',
            'token' => $apiToken,
            'user' => [
                'user_id' => 'ADMIN001',
                'username' => 'awshaf',
                'email' => 'awshaf@awstore.test',
                'role' => 'admin',
                'token' => 999
            ]
        ]);
    }

    $isEmail = filter_var($userInput, FILTER_VALIDATE_EMAIL);
    $query = $isEmail ? "SELECT * FROM users WHERE email = ? LIMIT 1" : "SELECT * FROM users WHERE username = ? LIMIT 1";

    $stmt = $conn->prepare($query);
    if (!$stmt) {
        json_response(['success' => false, 'message' => 'Kesalahan database: ' . $conn->error], 500);
    }

    $stmt->bind_param("s", $userInput);
    $stmt->execute();
    $res = $stmt->get_result();

    if ($res->num_rows === 0) {
        json_response(['success' => false, 'message' => 'Username atau Email tidak ditemukan.'], 401);
    }

    $user = $res->fetch_assoc();
    $stmt->close();

    if (!password_verify($password, $user['password'])) {
        json_response(['success' => false, 'message' => 'Password yang dimasukkan salah.'], 401);
    }

    $_SESSION['user_id'] = $user['user_id'];
    $_SESSION['username'] = $user['username'];
    $_SESSION['user_token'] = (int)$user['token'];
    $_SESSION['role'] = $user['role'];

    $apiToken = generate_auth_token($user['user_id'], $user['username'], $user['role']);

    json_response([
        'success' => true,
        'message' => 'Login berhasil!',
        'token' => $apiToken,
        'user' => [
            'user_id' => $user['user_id'],
            'username' => $user['username'],
            'email' => $user['email'],
            'role' => $user['role'],
            'token' => (int)$user['token']
        ]
    ]);

} elseif ($action === 'register') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(['success' => false, 'message' => 'Metode request tidak diizinkan.'], 405);
    }

    $username = trim($input['username'] ?? '');
    $email = trim($input['email'] ?? '');
    $password = $input['password'] ?? '';
    $cpass = $input['cpass'] ?? '';

    if (empty($username) || empty($email) || empty($password)) {
        json_response(['success' => false, 'message' => 'Semua kolom wajib diisi.'], 400);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        json_response(['success' => false, 'message' => 'Format email tidak valid.'], 400);
    }

    if (strlen($username) < 3 || strlen($username) > 30) {
        json_response(['success' => false, 'message' => 'Username harus 3-30 karakter.'], 400);
    }

    if (strlen($password) < 6) {
        json_response(['success' => false, 'message' => 'Password minimal 6 karakter.'], 400);
    }

    if ($password !== $cpass) {
        json_response(['success' => false, 'message' => 'Konfirmasi password tidak cocok.'], 400);
    }

    // Check duplicate username
    $stmt = $conn->prepare("SELECT user_id FROM users WHERE username = ? LIMIT 1");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    if ($stmt->get_result()->num_rows > 0) {
        $stmt->close();
        json_response(['success' => false, 'message' => 'Username ini sudah terdaftar. Gunakan username lain.'], 400);
    }
    $stmt->close();

    // Check duplicate email
    $stmt = $conn->prepare("SELECT user_id FROM users WHERE email = ? LIMIT 1");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    if ($stmt->get_result()->num_rows > 0) {
        $stmt->close();
        json_response(['success' => false, 'message' => 'Email ini sudah terdaftar. Silakan login atau gunakan email lain.'], 400);
    }
    $stmt->close();

    // Generate user_id format MMYYYY###
    $bulan = date('m');
    $tahun = date('Y');
    $prefix = $bulan . $tahun;
    $countRes = $conn->query("SELECT COUNT(*) as total FROM users WHERE user_id LIKE '{$prefix}%'");
    $count = ($countRes ? $countRes->fetch_assoc()['total'] : 0) + 1;
    $urut = str_pad((string)$count, 3, '0', STR_PAD_LEFT);
    $user_id = $prefix . $urut;

    $hashed_pass = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $conn->prepare("INSERT INTO users (user_id, username, email, password, role, token) VALUES (?, ?, ?, ?, 'customer', 0)");
    $stmt->bind_param("ssss", $user_id, $username, $email, $hashed_pass);

    if ($stmt->execute()) {
        $stmt->close();

        // Auto login
        $_SESSION['user_id'] = $user_id;
        $_SESSION['username'] = $username;
        $_SESSION['user_token'] = 0;
        $_SESSION['role'] = 'customer';

        $apiToken = generate_auth_token($user_id, $username, 'customer');

        json_response([
            'success' => true,
            'message' => 'Pendaftaran berhasil!',
            'token' => $apiToken,
            'user' => [
                'user_id' => $user_id,
                'username' => $username,
                'email' => $email,
                'role' => 'customer',
                'token' => 0
            ]
        ], 201);
    } else {
        $err = $stmt->error;
        $stmt->close();
        json_response(['success' => false, 'message' => 'Gagal mendaftar: ' . $err], 500);
    }

} elseif ($action === 'me') {
    if (!isset($_SESSION['user_id'])) {
        $bearer = get_bearer_token();
        if ($bearer) {
            $tokenUser = verify_auth_token($bearer);
            if ($tokenUser) {
                $_SESSION['user_id'] = $tokenUser['user_id'];
                $_SESSION['username'] = $tokenUser['username'];
                $_SESSION['role'] = $tokenUser['role'];
            }
        }
    }

    if (!isset($_SESSION['user_id'])) {
        json_response([
            'authenticated' => false,
            'user' => null
        ]);
    }

    if ($_SESSION['user_id'] === 'ADMIN001') {
        json_response([
            'authenticated' => true,
            'user' => [
                'user_id' => 'ADMIN001',
                'username' => $_SESSION['username'] ?? 'awshaf',
                'email' => 'awshaf@awstore.test',
                'role' => 'admin',
                'token' => (int)($_SESSION['user_token'] ?? 999)
            ]
        ]);
    }

    if (!isset($conn) || !$conn) {
        json_response([
            'authenticated' => true,
            'user' => [
                'user_id' => $_SESSION['user_id'],
                'username' => $_SESSION['username'] ?? 'User',
                'email' => 'user@awstore.test',
                'role' => $_SESSION['role'] ?? 'customer',
                'token' => (int)($_SESSION['user_token'] ?? 0)
            ]
        ]);
    }

    $stmt = $conn->prepare("SELECT user_id, username, email, role, token FROM users WHERE user_id = ? LIMIT 1");
    $stmt->bind_param("s", $_SESSION['user_id']);
    $stmt->execute();
    $res = $stmt->get_result();

    if ($row = $res->fetch_assoc()) {
        $_SESSION['user_token'] = (int)$row['token'];
        $_SESSION['username'] = $row['username'];
        $_SESSION['role'] = $row['role'];

        json_response([
            'authenticated' => true,
            'user' => [
                'user_id' => $row['user_id'],
                'username' => $row['username'],
                'email' => $row['email'],
                'role' => $row['role'],
                'token' => (int)$row['token']
            ]
        ]);
    } else {
        session_destroy();
        json_response([
            'authenticated' => false,
            'user' => null
        ]);
    }

} elseif ($action === 'logout') {
    $_SESSION = [];
    if (ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000,
            $params["path"], $params["domain"],
            $params["secure"], $params["httponly"]
        );
    }
    session_destroy();

    json_response([
        'success' => true,
        'message' => 'Logout berhasil.'
    ]);
} else {
    json_response(['success' => false, 'message' => 'Aksi tidak dikenali.'], 404);
}

