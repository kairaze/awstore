<?php
// setup_db.php - Initializes database, seeds admin awshaf, products, and payment methods
$server = "127.0.0.1";
$username = "root";
$password = "";

// 1. Connect to MySQL server
$conn = new mysqli($server, $username, $password);
if ($conn->connect_error) {
    die("Koneksi MySQL Gagal: " . $conn->connect_error . "\n");
}

echo "Berhasil terhubung ke MySQL.\n";

// 2. Create database db_topup if not exists
$conn->query("CREATE DATABASE IF NOT EXISTS `db_topup` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
$conn->select_db("db_topup");
$conn->query("SET time_zone = '+07:00'");

// 3. Create tables
$conn->query("
CREATE TABLE IF NOT EXISTS `users` (
  `user_id` varchar(20) NOT NULL PRIMARY KEY,
  `username` varchar(50) NOT NULL UNIQUE,
  `email` varchar(100) NOT NULL UNIQUE,
  `password` varchar(255) NOT NULL,
  `role` enum('customer','admin') NOT NULL DEFAULT 'customer',
  `token` int(11) NOT NULL DEFAULT 0,
  `api_token` varchar(80) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
");

// Check if api_token column exists in users
$checkCol = $conn->query("SHOW COLUMNS FROM `users` LIKE 'api_token'");
if ($checkCol && $checkCol->num_rows == 0) {
    $conn->query("ALTER TABLE `users` ADD COLUMN `api_token` varchar(80) DEFAULT NULL AFTER `token`");
}

$conn->query("
CREATE TABLE IF NOT EXISTS `produk` (
  `produk_id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `nama_produk` varchar(100) NOT NULL,
  `gambar` varchar(255) NOT NULL,
  `harga` int(11) NOT NULL,
  `token_produk` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
");

$conn->query("
CREATE TABLE IF NOT EXISTS `metode_pembayaran` (
  `metode_id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `nama_metode` varchar(50) NOT NULL,
  `logo` varchar(255) NOT NULL,
  `rekening` varchar(100) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
");

$conn->query("
CREATE TABLE IF NOT EXISTS `transaksi` (
  `transaksi_id` varchar(50) NOT NULL PRIMARY KEY,
  `user_id` varchar(20) NOT NULL,
  `growid` varchar(50) NOT NULL,
  `produk_id` int(11) NOT NULL,
  `metode_id` int(11) NOT NULL,
  `total_harga` int(11) NOT NULL,
  `status` enum('pending','berhasil','gagal') NOT NULL DEFAULT 'pending',
  `token_didapat` int(11) NOT NULL DEFAULT 0,
  `tanggal` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX (`user_id`),
  INDEX (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
");

$conn->query("
CREATE TABLE IF NOT EXISTS `hadiah` (
  `hadiah_id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `nama_hadiah` varchar(100) NOT NULL,
  `harga_token` int(11) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
");

$conn->query("
CREATE TABLE IF NOT EXISTS `redeem` (
  `redeem_id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `user_id` varchar(20) NOT NULL,
  `hadiah_id` int(11) NOT NULL,
  `token_yang_dipakai` int(11) NOT NULL,
  `nama_world` varchar(100) DEFAULT NULL,
  `growid_owner` varchar(100) DEFAULT NULL,
  `status` enum('diproses','selesai') NOT NULL DEFAULT 'diproses',
  `tanggal_redeem` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
");

echo "Tabel database berhasil diverifikasi/dibuat.\n";

// 4. Seed Admin: awshaf & admin
$hashedPass = password_hash('admin123', PASSWORD_BCRYPT);

// Admin awshaf
$stmt = $conn->prepare("
INSERT INTO `users` (`user_id`, `username`, `email`, `password`, `role`, `token`) 
VALUES ('ADMIN001', 'awshaf', 'awshaf@awstore.test', ?, 'admin', 999)
ON DUPLICATE KEY UPDATE `password` = ?, `role` = 'admin'
");
$stmt->bind_param("ss", $hashedPass, $hashedPass);
$stmt->execute();
$stmt->close();
echo "Admin 'awshaf' (password: admin123) berhasil dibuat/diperbarui.\n";

// Fallback admin
$stmt = $conn->prepare("
INSERT INTO `users` (`user_id`, `username`, `email`, `password`, `role`, `token`) 
VALUES ('ADMIN002', 'admin', 'admin@awstore.test', ?, 'admin', 999)
ON DUPLICATE KEY UPDATE `password` = ?, `role` = 'admin'
");
$stmt->bind_param("ss", $hashedPass, $hashedPass);
$stmt->execute();
$stmt->close();

// 5. Seed Products
$products = [
    [1, 'Growpack - Chest of Gems', '0chestogems.jpg', 15000, 1],
    [2, 'Growpack - Gems Fountain', '0gemsfountain.jpg', 30000, 2],
    [3, "Growpack - It's Raining Gems", '0itsrainingems.jpg', 55000, 4],
    [4, 'Growpack - Gem Bounty', '0gembounty.jpg', 110000, 8],
    [5, 'Growpack - Gem Abundance', '0gemabundance.jpg', 220000, 16],
    [6, 'Royal Growpass Season', '0royalgrowpass.jpg', 160000, 12],
    [7, 'Monthly Subscription', '0subscription.jpg', 135000, 10],
];

foreach ($products as $p) {
    $stmt = $conn->prepare("
    INSERT INTO `produk` (`produk_id`, `nama_produk`, `gambar`, `harga`, `token_produk`)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE `nama_produk` = VALUES(`nama_produk`), `gambar` = VALUES(`gambar`), `harga` = VALUES(`harga`), `token_produk` = VALUES(`token_produk`)
    ");
    $stmt->bind_param("issii", $p[0], $p[1], $p[2], $p[3], $p[4]);
    $stmt->execute();
    $stmt->close();
}
echo "Katalog 7 produk items berhasil di-seed/diverifikasi.\n";

// 6. Seed Payment Methods
$methods = [
    [1, 'QRIS All Payment', 'logoqris.png', 'Scan QRIS AWSTORE', 1],
    [2, 'BCA Virtual Account', 'logobca.png', '1234-5678-9012 (AWSTORE)', 1],
    [3, 'BRI Virtual Account', 'logobri.png', '0987-6543-2109 (AWSTORE)', 1],
    [4, 'BNI Virtual Account', 'logobni.png', '1122-3344-5566 (AWSTORE)', 1],
    [5, 'Bank Mandiri', 'logomandiri.png', '1370-0192-8374 (AWSTORE)', 1],
    [6, 'DANA', 'logodana.png', '0821-1369-9744 (AWSTORE)', 1],
    [7, 'GoPay', 'logogopay.png', '0821-1369-9744 (AWSTORE)', 1],
    [8, 'OVO', 'logoovo.png', '0821-1369-9744 (AWSTORE)', 1],
    [9, 'ShopeePay', 'logospay.png', '0821-1369-9744 (AWSTORE)', 1],
];

foreach ($methods as $m) {
    $stmt = $conn->prepare("
    INSERT INTO `metode_pembayaran` (`metode_id`, `nama_metode`, `logo`, `rekening`, `is_active`)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE `nama_metode` = VALUES(`nama_metode`), `logo` = VALUES(`logo`), `rekening` = VALUES(`rekening`), `is_active` = VALUES(`is_active`)
    ");
    $stmt->bind_param("isssi", $m[0], $m[1], $m[2], $m[3], $m[4]);
    $stmt->execute();
    $stmt->close();
}
echo "9 Metode pembayaran berhasil di-seed/diverifikasi.\n";

// 7. Seed Reward
$conn->query("
INSERT INTO `hadiah` (`hadiah_id`, `nama_hadiah`, `harga_token`, `is_active`)
VALUES (1, '1 Diamond Lock', 5, 1)
ON DUPLICATE KEY UPDATE `nama_hadiah` = '1 Diamond Lock', `harga_token` = 5, `is_active` = 1
");

echo "Reward 1 Diamond Lock berhasil di-seed.\n";

// 8. Summary
$resUsers = $conn->query("SELECT user_id, username, role FROM users");
echo "\nDaftar User di Database:\n";
while ($row = $resUsers->fetch_assoc()) {
    echo "- [{$row['role']}] {$row['username']} (ID: {$row['user_id']})\n";
}

$conn->close();
echo "\nSetup Database Selesai dengan Sukses!\n";
