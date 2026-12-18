-- AWSTORE Database Schema & Seed Data
CREATE DATABASE IF NOT EXISTS `db_topup`;
USE `db_topup`;

-- Table: users
CREATE TABLE IF NOT EXISTS `users` (
  `user_id` varchar(20) NOT NULL PRIMARY KEY,
  `username` varchar(50) NOT NULL UNIQUE,
  `email` varchar(100) NOT NULL UNIQUE,
  `password` varchar(255) NOT NULL,
  `role` enum('customer','admin') NOT NULL DEFAULT 'customer',
  `token` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: produk
CREATE TABLE IF NOT EXISTS `produk` (
  `produk_id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `nama_produk` varchar(100) NOT NULL,
  `gambar` varchar(255) NOT NULL,
  `harga` int(11) NOT NULL,
  `token_produk` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: metode_pembayaran
CREATE TABLE IF NOT EXISTS `metode_pembayaran` (
  `metode_id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `nama_metode` varchar(50) NOT NULL,
  `logo` varchar(255) NOT NULL,
  `rekening` varchar(100) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: transaksi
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

-- Table: hadiah
CREATE TABLE IF NOT EXISTS `hadiah` (
  `hadiah_id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `nama_hadiah` varchar(100) NOT NULL,
  `harga_token` int(11) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: redeem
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

-- Sample Seed Data for produk (if not already seeded)
INSERT IGNORE INTO `produk` (`produk_id`, `nama_produk`, `gambar`, `harga`, `token_produk`) VALUES
(1, 'Growpack - Chest of Gems', '0chestogems.jpg', 15000, 1),
(2, 'Growpack - Gems Fountain', '0gemsfountain.jpg', 30000, 2),
(3, 'Growpack - It\'s Raining Gems', '0itsrainingems.jpg', 55000, 4),
(4, 'Growpack - Gem Bounty', '0gembounty.jpg', 110000, 8),
(5, 'Growpack - Gem Abundance', '0gemabundance.jpg', 220000, 16),
(6, 'Royal Growpass Season', '0royalgrowpass.jpg', 160000, 12),
(7, 'Monthly Subscription', '0subscription.jpg', 135000, 10);

-- Sample Seed Data for metode_pembayaran
INSERT IGNORE INTO `metode_pembayaran` (`metode_id`, `nama_metode`, `logo`, `rekening`, `is_active`) VALUES
(1, 'QRIS All Payment', 'logoqris.png', 'Scan QRIS AWSTORE', 1),
(2, 'BCA Virtual Account', 'logobca.png', '1234-5678-9012 (AWSTORE)', 1),
(3, 'BRI Virtual Account', 'logobri.png', '0987-6543-2109 (AWSTORE)', 1),
(4, 'BNI Virtual Account', 'logobni.png', '1122-3344-5566 (AWSTORE)', 1),
(5, 'Bank Mandiri', 'logomandiri.png', '1370-0192-8374 (AWSTORE)', 1),
(6, 'DANA', 'logodana.png', '0821-1369-9744 (AWSTORE)', 1),
(7, 'GoPay', 'logogopay.png', '0821-1369-9744 (AWSTORE)', 1),
(8, 'OVO', 'logoovo.png', '0821-1369-9744 (AWSTORE)', 1),
(9, 'ShopeePay', 'logospay.png', '0821-1369-9744 (AWSTORE)', 1);

-- Sample Seed Data for hadiah
INSERT IGNORE INTO `hadiah` (`hadiah_id`, `nama_hadiah`, `harga_token`, `is_active`) VALUES
(1, '1 Diamond Lock', 5, 1);

-- Seed Admin User (username: awshaf, password: admin123)
INSERT INTO `users` (`user_id`, `username`, `email`, `password`, `role`, `token`) VALUES
('ADMIN001', 'awshaf', 'awshaf@awstore.test', '$2y$10$uJjM.TLSsiomzEXIi35J6.g94ZuPsME/.NKVcXp8.f2ZkWOcN4FUi', 'admin', 999)
ON DUPLICATE KEY UPDATE `password` = '$2y$10$uJjM.TLSsiomzEXIi35J6.g94ZuPsME/.NKVcXp8.f2ZkWOcN4FUi', `role` = 'admin';


