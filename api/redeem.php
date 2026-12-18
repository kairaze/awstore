<?php
require_once __DIR__ . '/bootstrap.php';

$user = require_auth();
$action = $_GET['action'] ?? ($_SERVER['REQUEST_METHOD'] === 'GET' ? 'rewards' : 'redeem');
$input = get_json_input();

if ($action === 'rewards') {
    $rewards = [];
    $res = $conn->query("SELECT hadiah_id, nama_hadiah, harga_token FROM hadiah WHERE is_active = 1 ORDER BY harga_token ASC");
    if ($res && $res->num_rows > 0) {
        while ($row = $res->fetch_assoc()) {
            $rewards[] = [
                'id' => (int)$row['hadiah_id'],
                'name' => $row['nama_hadiah'],
                'token_cost' => (int)$row['harga_token']
            ];
        }
    }
    if (empty($rewards)) {
        $rewards = [
            ['id' => 1, 'name' => '1 Diamond Lock', 'token_cost' => 5]
        ];
    }
    json_response(['success' => true, 'data' => $rewards]);

} elseif ($action === 'redeem') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(['success' => false, 'message' => 'Metode request tidak diizinkan.'], 405);
    }

    $hadiah_id = isset($input['hadiah_id']) ? (int)$input['hadiah_id'] : 1;

    $conn->begin_transaction();
    try {
        // Fetch Reward
        $stmt_h = $conn->prepare("SELECT nama_hadiah, harga_token FROM hadiah WHERE hadiah_id = ? AND is_active = 1 LIMIT 1");
        $stmt_h->bind_param("i", $hadiah_id);
        $stmt_h->execute();
        $res_h = $stmt_h->get_result();
        if ($res_h->num_rows === 0) {
            throw new Exception("Hadiah tidak ditemukan atau sedang tidak aktif.");
        }
        $hadiah = $res_h->fetch_assoc();
        $stmt_h->close();

        // Lock & Check User Token
        $stmt_u = $conn->prepare("SELECT token FROM users WHERE user_id = ? FOR UPDATE");
        $stmt_u->bind_param("s", $user['user_id']);
        $stmt_u->execute();
        $user_row = $stmt_u->get_result()->fetch_assoc();
        $stmt_u->close();

        $token_sekarang = (int)$user_row['token'];
        $harga_token = (int)$hadiah['harga_token'];

        if ($token_sekarang < $harga_token) {
            throw new Exception("Token Anda tidak mencukupi. Anda memiliki {$token_sekarang} token, diperlukan {$harga_token} token.");
        }

        // Deduct Token
        $stmt_deduct = $conn->prepare("UPDATE users SET token = token - ? WHERE user_id = ?");
        $stmt_deduct->bind_param("is", $harga_token, $user['user_id']);
        if (!$stmt_deduct->execute()) {
            throw new Exception("Gagal memotong saldo token: " . $stmt_deduct->error);
        }
        $stmt_deduct->close();

        // Insert Redeem Record
        $stmt_r = $conn->prepare("INSERT INTO redeem (user_id, hadiah_id, token_yang_dipakai, status) VALUES (?, ?, ?, 'diproses')");
        $stmt_r->bind_param("sii", $user['user_id'], $hadiah_id, $harga_token);
        if (!$stmt_r->execute()) {
            throw new Exception("Gagal mencatat data penukaran: " . $stmt_r->error);
        }
        $redeem_id = $stmt_r->insert_id;
        $stmt_r->close();

        $conn->commit();

        $newToken = $token_sekarang - $harga_token;
        $_SESSION['user_token'] = $newToken;

        json_response([
            'success' => true,
            'message' => 'Penukaran token berhasil diproses!',
            'redeem_id' => $redeem_id,
            'nama_hadiah' => $hadiah['nama_hadiah'],
            'token_dipakai' => $harga_token,
            'sisa_token' => $newToken
        ]);

    } catch (Exception $e) {
        $conn->rollback();
        json_response(['success' => false, 'message' => $e->getMessage()], 400);
    }

} elseif ($action === 'confirm_delivery') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(['success' => false, 'message' => 'Metode request tidak diizinkan.'], 405);
    }

    $redeem_id = isset($input['redeem_id']) ? (int)$input['redeem_id'] : 0;
    $nama_world = trim($input['nama_world'] ?? '');
    $growid_owner = trim($input['growid_owner'] ?? '');

    if (!$redeem_id || empty($nama_world) || empty($growid_owner)) {
        json_response(['success' => false, 'message' => 'Nama World dan GrowID Owner wajib diisi.'], 400);
    }

    $stmt = $conn->prepare("UPDATE redeem SET nama_world = ?, growid_owner = ? WHERE redeem_id = ? AND user_id = ?");
    $stmt->bind_param("ssis", $nama_world, $growid_owner, $redeem_id, $user['user_id']);

    if ($stmt->execute()) {
        $stmt->close();

        // Get reward details for WA
        $stmt_d = $conn->prepare("SELECT r.*, h.nama_hadiah FROM redeem r JOIN hadiah h ON r.hadiah_id = h.hadiah_id WHERE r.redeem_id = ? LIMIT 1");
        $stmt_d->bind_param("i", $redeem_id);
        $stmt_d->execute();
        $r_data = $stmt_d->get_result()->fetch_assoc();
        $stmt_d->close();

        $adminPhone = '6282113699744';
        $hadiahName = $r_data['nama_hadiah'] ?? 'Hadiah Redeem';
        $waText = "Halo Admin AWSTORE,\n"
                . "Saya ingin mengklaim hadiah dari penukaran token:\n"
                . "- ID Penukaran: *#{$redeem_id}*\n"
                . "- Username: *{$user['username']}*\n"
                . "- Hadiah: *{$hadiahName}*\n"
                . "- Nama World: *{$nama_world}* (Pastikan ada Donation Box)\n"
                . "- GrowID Owner: *{$growid_owner}*\n\n"
                . "Mohon segera dikirimkan ke world tersebut. Terima kasih.";
        $waLink = "https://wa.me/{$adminPhone}?text=" . rawurlencode($waText);

        json_response([
            'success' => true,
            'message' => 'Data pengiriman hadiah berhasil disimpan!',
            'wa_link' => $waLink
        ]);
    } else {
        $err = $stmt->error;
        $stmt->close();
        json_response(['success' => false, 'message' => 'Gagal memperbarui data: ' . $err], 500);
    }

} else {
    json_response(['success' => false, 'message' => 'Aksi tidak dikenali.'], 404);
}

