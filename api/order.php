<?php
require_once __DIR__ . '/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'Metode request tidak diizinkan.'], 405);
}

$user = require_auth();
$input = get_json_input();

$growid = trim($input['growid'] ?? '');
$produk_id = isset($input['produk_id']) ? (int)$input['produk_id'] : null;
$nominal_name = trim($input['nominal'] ?? '');
$metode_id = isset($input['metode_id']) ? (int)$input['metode_id'] : null;

// Validation
if (empty($growid)) {
    json_response(['success' => false, 'message' => 'GrowID tidak boleh kosong.'], 400);
}

if (!preg_match('/^[a-zA-Z0-9_]{3,24}$/', $growid)) {
    json_response(['success' => false, 'message' => 'Format GrowID tidak valid (hanya huruf, angka, dan underscore, 3-24 karakter).'], 400);
}

if (!$produk_id && empty($nominal_name)) {
    json_response(['success' => false, 'message' => 'Silakan pilih produk top up.'], 400);
}

if (!$metode_id) {
    json_response(['success' => false, 'message' => 'Silakan pilih metode pembayaran.'], 400);
}

// Fetch Product
if ($produk_id) {
    $stmt_p = $conn->prepare("SELECT produk_id, nama_produk, harga, token_produk FROM produk WHERE produk_id = ? LIMIT 1");
    $stmt_p->bind_param("i", $produk_id);
} else {
    $stmt_p = $conn->prepare("SELECT produk_id, nama_produk, harga, token_produk FROM produk WHERE nama_produk = ? LIMIT 1");
    $stmt_p->bind_param("s", $nominal_name);
}
$stmt_p->execute();
$res_p = $stmt_p->get_result();
if ($res_p->num_rows === 0) {
    $stmt_p->close();
    json_response(['success' => false, 'message' => 'Produk yang dipilih tidak ditemukan.'], 404);
}
$produk = $res_p->fetch_assoc();
$stmt_p->close();

// Fetch Payment Method
$stmt_m = $conn->prepare("SELECT metode_id, nama_metode, rekening FROM metode_pembayaran WHERE metode_id = ? AND is_active = 1 LIMIT 1");
$stmt_m->bind_param("i", $metode_id);
$stmt_m->execute();
$res_m = $stmt_m->get_result();
if ($res_m->num_rows === 0) {
    $stmt_m->close();
    json_response(['success' => false, 'message' => 'Metode pembayaran tidak valid atau sedang tidak aktif.'], 404);
}
$metode = $res_m->fetch_assoc();
$stmt_m->close();

$harga_asli = (int)$produk['harga'];
$pajak = (int)round($harga_asli * 0.11);
$total_pembayaran = $harga_asli + $pajak;
$transaksi_id = "TRX" . date("ymdHis") . bin2hex(random_bytes(3));
$status = 'pending';
$token_didapat = (int)$produk['token_produk'];

$conn->begin_transaction();
try {
    $stmt_t = $conn->prepare(
        "INSERT INTO transaksi (transaksi_id, user_id, growid, produk_id, metode_id, total_harga, status, token_didapat) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    $prod_id_int = (int)$produk['produk_id'];
    $stmt_t->bind_param("sssiiisi", $transaksi_id, $user['user_id'], $growid, $prod_id_int, $metode_id, $total_pembayaran, $status, $token_didapat);
    
    if (!$stmt_t->execute()) {
        throw new Exception($stmt_t->error);
    }
    $stmt_t->close();
    $conn->commit();

    // Prepare WhatsApp Message
    $adminPhone = '6282113699744';
    $waText = "Halo Admin AWSTORE,\n"
            . "Saya ingin konfirmasi pembayaran untuk pesanan top up:\n"
            . "- ID Transaksi: *{$transaksi_id}*\n"
            . "- GrowID: *{$growid}*\n"
            . "- Produk: *{$produk['nama_produk']}*\n"
            . "- Total: *Rp " . number_format($total_pembayaran, 0, ',', '.') . "*\n"
            . "- Metode: *{$metode['nama_metode']}*\n\n"
            . "Mohon segera diproses. Terima kasih.";
    $waLink = "https://wa.me/{$adminPhone}?text=" . rawurlencode($waText);

    json_response([
        'success' => true,
        'message' => 'Pesanan berhasil dibuat!',
        'order' => [
            'transaksi_id' => $transaksi_id,
            'growid' => $growid,
            'nama_produk' => $produk['nama_produk'],
            'harga_asli' => $harga_asli,
            'pajak' => $pajak,
            'total_pembayaran' => $total_pembayaran,
            'metode_nama' => $metode['nama_metode'],
            'rekening' => $metode['rekening'],
            'token_didapat' => $token_didapat,
            'status' => $status,
            'wa_link' => $waLink
        ]
    ], 201);

} catch (Exception $e) {
    $conn->rollback();
    error_log("Order error: " . $e->getMessage());
    json_response(['success' => false, 'message' => 'Gagal memproses pesanan: ' . $e->getMessage()], 500);
}

