<?php
require_once __DIR__ . '/bootstrap.php';

$transaksi_id = trim($_GET['id'] ?? '');

if (empty($transaksi_id)) {
    json_response(['success' => false, 'message' => 'Transaksi ID wajib diisi.'], 400);
}

$stmt = $conn->prepare("
    SELECT t.transaksi_id, t.growid, t.status, t.token_didapat, t.total_harga, t.tanggal,
           p.nama_produk, m.nama_metode
    FROM transaksi t
    JOIN produk p ON t.produk_id = p.produk_id
    LEFT JOIN metode_pembayaran m ON t.metode_id = m.metode_id
    WHERE t.transaksi_id = ?
    LIMIT 1
");
$stmt->bind_param("s", $transaksi_id);
$stmt->execute();
$res = $stmt->get_result();

if ($row = $res->fetch_assoc()) {
    $stmt->close();
    json_response([
        'success' => true,
        'data' => [
            'transaksi_id' => $row['transaksi_id'],
            'growid' => $row['growid'],
            'status' => $row['status'],
            'token_didapat' => (int)$row['token_didapat'],
            'total_harga' => (int)$row['total_harga'],
            'nama_produk' => $row['nama_produk'],
            'nama_metode' => $row['nama_metode'],
            'tanggal' => $row['tanggal']
        ]
    ]);
} else {
    $stmt->close();
    json_response(['success' => false, 'message' => 'Transaksi tidak ditemukan.'], 404);
}

