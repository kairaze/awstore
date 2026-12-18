<?php
require_once __DIR__ . '/bootstrap.php';

$user = require_auth();

// 1. User transactions
$transactions = [];
$stmt_t = $conn->prepare("
    SELECT t.transaksi_id, t.growid, t.total_harga, t.status, t.token_didapat, t.tanggal,
           p.nama_produk, p.gambar as produk_gambar,
           m.nama_metode, m.logo as metode_logo
    FROM transaksi t
    JOIN produk p ON t.produk_id = p.produk_id
    LEFT JOIN metode_pembayaran m ON t.metode_id = m.metode_id
    WHERE t.user_id = ?
    ORDER BY t.tanggal DESC
");
$stmt_t->bind_param("s", $user['user_id']);
$stmt_t->execute();
$res_t = $stmt_t->get_result();
while ($row = $res_t->fetch_assoc()) {
    $transactions[] = [
        'transaksi_id' => $row['transaksi_id'],
        'growid' => $row['growid'],
        'nama_produk' => $row['nama_produk'],
        'produk_gambar' => $row['produk_gambar'],
        'nama_metode' => $row['nama_metode'] ?? 'N/A',
        'metode_logo' => $row['metode_logo'] ?? '',
        'total_harga' => (int)$row['total_harga'],
        'status' => $row['status'],
        'token_didapat' => (int)$row['token_didapat'],
        'tanggal' => $row['tanggal']
    ];
}
$stmt_t->close();

// 2. User redeems
$redeems = [];
$stmt_r = $conn->prepare("
    SELECT r.redeem_id, r.token_yang_dipakai, r.nama_world, r.growid_owner, r.status, r.tanggal_redeem,
           h.nama_hadiah
    FROM redeem r
    JOIN hadiah h ON r.hadiah_id = h.hadiah_id
    WHERE r.user_id = ?
    ORDER BY r.tanggal_redeem DESC
");
$stmt_r->bind_param("s", $user['user_id']);
$stmt_r->execute();
$res_r = $stmt_r->get_result();
while ($row = $res_r->fetch_assoc()) {
    $redeems[] = [
        'redeem_id' => (int)$row['redeem_id'],
        'nama_hadiah' => $row['nama_hadiah'],
        'token_yang_dipakai' => (int)$row['token_yang_dipakai'],
        'nama_world' => $row['nama_world'] ?: '-',
        'growid_owner' => $row['growid_owner'] ?: '-',
        'status' => $row['status'],
        'tanggal_redeem' => $row['tanggal_redeem']
    ];
}
$stmt_r->close();

json_response([
    'success' => true,
    'data' => [
        'transactions' => $transactions,
        'redeems' => $redeems
    ]
]);

