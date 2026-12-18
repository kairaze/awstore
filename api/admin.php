<?php
require_once __DIR__ . '/bootstrap.php';

$admin = require_admin();
$action = $_GET['action'] ?? ($_SERVER['REQUEST_METHOD'] === 'GET' ? 'dashboard' : '');
$input = get_json_input();

if ($action === 'dashboard') {
    // 1. Pending Transactions
    $pending = [];
    if (isset($conn) && @$conn->ping()) {
        $res_p = $conn->query("
            SELECT t.transaksi_id, t.user_id, t.growid, t.total_harga, t.status, t.token_didapat, t.tanggal,
                   u.username, u.email,
                   p.nama_produk,
                   m.nama_metode, m.rekening
            FROM transaksi t
            JOIN users u ON t.user_id = u.user_id
            JOIN produk p ON t.produk_id = p.produk_id
            LEFT JOIN metode_pembayaran m ON t.metode_id = m.metode_id
            WHERE t.status = 'pending'
            ORDER BY t.tanggal DESC
        ");
        if ($res_p) {
            while ($row = $res_p->fetch_assoc()) {
                $pending[] = $row;
            }
        }
    }

    // 2. Transaction History (berhasil & gagal)
    $history = [];
    if (isset($conn) && @$conn->ping()) {
        $res_h = $conn->query("
            SELECT t.transaksi_id, t.user_id, t.growid, t.total_harga, t.status, t.token_didapat, t.tanggal,
                   u.username,
                   p.nama_produk,
                   m.nama_metode
            FROM transaksi t
            JOIN users u ON t.user_id = u.user_id
            JOIN produk p ON t.produk_id = p.produk_id
            LEFT JOIN metode_pembayaran m ON t.metode_id = m.metode_id
            WHERE t.status IN ('berhasil', 'gagal')
            ORDER BY t.tanggal DESC
            LIMIT 100
        ");
        if ($res_h) {
            while ($row = $res_h->fetch_assoc()) {
                $history[] = $row;
            }
        }
    }

    // 3. Redeem Requests
    $redeems = [];
    if (isset($conn) && @$conn->ping()) {
        $res_r = $conn->query("
            SELECT r.redeem_id, r.user_id, r.token_yang_dipakai, r.nama_world, r.growid_owner, r.status, r.tanggal_redeem,
                   u.username,
                   h.nama_hadiah
            FROM redeem r
            JOIN users u ON r.user_id = u.user_id
            JOIN hadiah h ON r.hadiah_id = h.hadiah_id
            ORDER BY r.tanggal_redeem DESC
            LIMIT 100
        ");
        if ($res_r) {
            while ($row = $res_r->fetch_assoc()) {
                $redeems[] = $row;
            }
        }
    }

    // 4. Products List (for Management)
    $products = [];
    if (isset($conn) && @$conn->ping()) {
        $res_prod = $conn->query("SELECT produk_id as id, nama_produk as name, gambar as image, harga as price, token_produk as token FROM produk ORDER BY produk_id ASC");
        if ($res_prod && $res_prod->num_rows > 0) {
            while ($row = $res_prod->fetch_assoc()) {
                $products[] = [
                    'id' => (int)$row['id'],
                    'name' => $row['name'],
                    'image' => $row['image'],
                    'price' => (int)$row['price'],
                    'token' => (int)$row['token']
                ];
            }
        }
    }
    if (empty($products)) {
        $products = [
            ['id' => 1, 'name' => 'Growpack - Chest of Gems', 'image' => '0chestogems.jpg', 'price' => 15000, 'token' => 1],
            ['id' => 2, 'name' => 'Growpack - Gems Fountain', 'image' => '0gemsfountain.jpg', 'price' => 30000, 'token' => 2],
            ['id' => 3, 'name' => "Growpack - It's Raining Gems", 'image' => '0itsrainingems.jpg', 'price' => 55000, 'token' => 4],
            ['id' => 4, 'name' => 'Growpack - Gem Bounty', 'image' => '0gembounty.jpg', 'price' => 110000, 'token' => 8],
            ['id' => 5, 'name' => 'Growpack - Gem Abundance', 'image' => '0gemabundance.jpg', 'price' => 220000, 'token' => 16],
            ['id' => 6, 'name' => 'Royal Growpass Season', 'image' => '0royalgrowpass.jpg', 'price' => 160000, 'token' => 12],
            ['id' => 7, 'name' => 'Monthly Subscription', 'image' => '0subscription.jpg', 'price' => 135000, 'token' => 10],
        ];
    }

    // 5. Payment Methods List (for Management)
    $paymentMethods = [];
    if (isset($conn) && @$conn->ping()) {
        $res_m = $conn->query("SELECT metode_id as id, nama_metode as name, logo, rekening, is_active FROM metode_pembayaran ORDER BY metode_id ASC");
        if ($res_m && $res_m->num_rows > 0) {
            while ($row = $res_m->fetch_assoc()) {
                $category = (stripos($row['name'], 'qris') !== false) ? 'QRIS' : 
                            (stripos($row['name'], 'bank') !== false || stripos($row['name'], 'account') !== false || in_array(strtoupper($row['name']), ['BCA', 'BRI', 'BNI', 'MANDIRI']) ? 'Virtual Account' : 'E-Wallet');
                $paymentMethods[] = [
                    'id' => (int)$row['id'],
                    'name' => $row['name'],
                    'logo' => $row['logo'],
                    'rekening' => $row['rekening'],
                    'category' => $category,
                    'is_active' => (bool)$row['is_active']
                ];
            }
        }
    }
    if (empty($paymentMethods)) {
        $paymentMethods = [
            ['id' => 1, 'name' => 'QRIS All Payment', 'logo' => 'logoqris.png', 'rekening' => 'Scan QRIS AWSTORE', 'category' => 'QRIS', 'is_active' => true],
            ['id' => 2, 'name' => 'BCA Virtual Account', 'logo' => 'logobca.png', 'rekening' => '1234-5678-9012 (AWSTORE)', 'category' => 'Virtual Account', 'is_active' => true],
            ['id' => 3, 'name' => 'BRI Virtual Account', 'logo' => 'logobri.png', 'rekening' => '0987-6543-2109 (AWSTORE)', 'category' => 'Virtual Account', 'is_active' => true],
            ['id' => 4, 'name' => 'BNI Virtual Account', 'logo' => 'logobni.png', 'rekening' => '1122-3344-5566 (AWSTORE)', 'category' => 'Virtual Account', 'is_active' => true],
            ['id' => 5, 'name' => 'Bank Mandiri', 'logo' => 'logomandiri.png', 'rekening' => '1370-0192-8374 (AWSTORE)', 'category' => 'Virtual Account', 'is_active' => true],
            ['id' => 6, 'name' => 'DANA', 'logo' => 'logodana.png', 'rekening' => '0821-1369-9744 (AWSTORE)', 'category' => 'E-Wallet', 'is_active' => true],
            ['id' => 7, 'name' => 'GoPay', 'logo' => 'logogopay.png', 'rekening' => '0821-1369-9744 (AWSTORE)', 'category' => 'E-Wallet', 'is_active' => true],
            ['id' => 8, 'name' => 'OVO', 'logo' => 'logoovo.png', 'rekening' => '0821-1369-9744 (AWSTORE)', 'category' => 'E-Wallet', 'is_active' => true],
            ['id' => 9, 'name' => 'ShopeePay', 'logo' => 'logospay.png', 'rekening' => '0821-1369-9744 (AWSTORE)', 'category' => 'E-Wallet', 'is_active' => true],
        ];
    }

    // 6. Available Images in img/ folder
    $availableImages = [];
    $imgDir = dirname(__DIR__) . '/img';
    if (is_dir($imgDir)) {
        $files = scandir($imgDir);
        foreach ($files as $f) {
            if (in_array(strtolower(pathinfo($f, PATHINFO_EXTENSION)), ['png', 'jpg', 'jpeg', 'webp'])) {
                $availableImages[] = $f;
            }
        }
    }

    // Stats
    $stats = [
        'total_pending' => 0,
        'total_success' => 0,
        'total_revenue' => 0,
        'total_tokens_issued' => 0
    ];
    if (isset($conn) && @$conn->ping()) {
        $statsRes = $conn->query("
            SELECT 
                COUNT(CASE WHEN status = 'pending' THEN 1 END) as total_pending,
                COUNT(CASE WHEN status = 'berhasil' THEN 1 END) as total_success,
                SUM(CASE WHEN status = 'berhasil' THEN total_harga ELSE 0 END) as total_revenue,
                SUM(CASE WHEN status = 'berhasil' THEN token_didapat ELSE 0 END) as total_tokens_issued
            FROM transaksi
        ");
        if ($statsRes) {
            $row = $statsRes->fetch_assoc();
            $stats = [
                'total_pending' => (int)($row['total_pending'] ?? 0),
                'total_success' => (int)($row['total_success'] ?? 0),
                'total_revenue' => (int)($row['total_revenue'] ?? 0),
                'total_tokens_issued' => (int)($row['total_tokens_issued'] ?? 0)
            ];
        }
    }

    json_response([
        'success' => true,
        'data' => [
            'stats' => $stats,
            'pending' => $pending,
            'history' => $history,
            'redeems' => $redeems,
            'products' => $products,
            'payment_methods' => $paymentMethods,
            'available_images' => $availableImages,
        ]
    ]);

} elseif ($action === 'verify_transaction') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(['success' => false, 'message' => 'Metode request tidak diizinkan.'], 405);
    }

    $transaksi_id = trim($input['transaksi_id'] ?? '');
    $decision = trim($input['action'] ?? ''); // 'approve' or 'reject'

    if (empty($transaksi_id) || !in_array($decision, ['approve', 'reject'])) {
        json_response(['success' => false, 'message' => 'Data verifikasi tidak valid.'], 400);
    }

    $stmt = $conn->prepare("SELECT user_id, token_didapat, status FROM transaksi WHERE transaksi_id = ? LIMIT 1");
    $stmt->bind_param("s", $transaksi_id);
    $stmt->execute();
    $res = $stmt->get_result();
    if ($res->num_rows === 0) {
        $stmt->close();
        json_response(['success' => false, 'message' => 'Transaksi tidak ditemukan.'], 404);
    }
    $trx = $res->fetch_assoc();
    $stmt->close();

    if ($trx['status'] !== 'pending') {
        json_response(['success' => false, 'message' => 'Transaksi ini sudah diproses sebelumnya (' . $trx['status'] . ').'], 400);
    }

    $conn->begin_transaction();
    try {
        if ($decision === 'approve') {
            $newStatus = 'berhasil';
            $stmt_u = $conn->prepare("UPDATE transaksi SET status = ? WHERE transaksi_id = ?");
            $stmt_u->bind_param("ss", $newStatus, $transaksi_id);
            if (!$stmt_u->execute()) throw new Exception($stmt_u->error);
            $stmt_u->close();

            $stmt_token = $conn->prepare("UPDATE users SET token = token + ? WHERE user_id = ?");
            $stmt_token->bind_param("is", $trx['token_didapat'], $trx['user_id']);
            if (!$stmt_token->execute()) throw new Exception($stmt_token->error);
            $stmt_token->close();

            $msg = "Transaksi {$transaksi_id} berhasil disetujui. Token telah ditambahkan ke akun pengguna.";
        } else {
            $newStatus = 'gagal';
            $stmt_u = $conn->prepare("UPDATE transaksi SET status = ? WHERE transaksi_id = ?");
            $stmt_u->bind_param("ss", $newStatus, $transaksi_id);
            if (!$stmt_u->execute()) throw new Exception($stmt_u->error);
            $stmt_u->close();

            $msg = "Transaksi {$transaksi_id} berhasil ditolak.";
        }

        $conn->commit();
        json_response(['success' => true, 'message' => $msg, 'new_status' => $newStatus]);

    } catch (Exception $e) {
        $conn->rollback();
        json_response(['success' => false, 'message' => 'Gagal memproses verifikasi: ' . $e->getMessage()], 500);
    }

} elseif ($action === 'complete_redeem') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(['success' => false, 'message' => 'Metode request tidak diizinkan.'], 405);
    }

    $redeem_id = isset($input['redeem_id']) ? (int)$input['redeem_id'] : 0;
    if (!$redeem_id) {
        json_response(['success' => false, 'message' => 'ID Redeem tidak valid.'], 400);
    }

    $stmt = $conn->prepare("UPDATE redeem SET status = 'selesai' WHERE redeem_id = ?");
    $stmt->bind_param("i", $redeem_id);
    if ($stmt->execute()) {
        $stmt->close();
        json_response(['success' => true, 'message' => "Penukaran hadiah #{$redeem_id} berhasil diselesaikan!"]);
    } else {
        $err = $stmt->error;
        $stmt->close();
        json_response(['success' => false, 'message' => 'Gagal mengubah status: ' . $err], 500);
    }

// ==========================================
// 5. PRODUCT MANAGEMENT (CRUD)
// ==========================================
} elseif ($action === 'save_product') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(['success' => false, 'message' => 'Metode request tidak diizinkan.'], 405);
    }

    $id = isset($input['id']) ? (int)$input['id'] : 0;
    $name = trim($input['name'] ?? '');
    $image = trim($input['image'] ?? '0chestogems.jpg');
    $price = isset($input['price']) ? (int)$input['price'] : 0;
    $token = isset($input['token']) ? (int)$input['token'] : 0;

    if (empty($name)) {
        json_response(['success' => false, 'message' => 'Nama produk wajib diisi.'], 400);
    }
    if ($price <= 0) {
        json_response(['success' => false, 'message' => 'Harga produk harus lebih dari Rp 0.'], 400);
    }

    if ($id > 0) {
        // Update existing product
        $stmt = $conn->prepare("UPDATE produk SET nama_produk = ?, gambar = ?, harga = ?, token_produk = ? WHERE produk_id = ?");
        $stmt->bind_param("ssiii", $name, $image, $price, $token, $id);
        if ($stmt->execute()) {
            $stmt->close();
            json_response(['success' => true, 'message' => "Produk '{$name}' berhasil diperbarui!"]);
        } else {
            $err = $stmt->error;
            $stmt->close();
            json_response(['success' => false, 'message' => 'Gagal memperbarui produk: ' . $err], 500);
        }
    } else {
        // Create new product
        $stmt = $conn->prepare("INSERT INTO produk (nama_produk, gambar, harga, token_produk) VALUES (?, ?, ?, ?)");
        $stmt->bind_param("ssii", $name, $image, $price, $token);
        if ($stmt->execute()) {
            $newId = $stmt->insert_id;
            $stmt->close();
            json_response(['success' => true, 'message' => "Produk baru '{$name}' berhasil ditambahkan!", 'id' => $newId], 201);
        } else {
            $err = $stmt->error;
            $stmt->close();
            json_response(['success' => false, 'message' => 'Gagal menambahkan produk: ' . $err], 500);
        }
    }

} elseif ($action === 'delete_product') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(['success' => false, 'message' => 'Metode request tidak diizinkan.'], 405);
    }

    $id = isset($input['id']) ? (int)$input['id'] : 0;
    if ($id <= 0) {
        json_response(['success' => false, 'message' => 'ID produk tidak valid.'], 400);
    }

    $stmt = $conn->prepare("DELETE FROM produk WHERE produk_id = ?");
    $stmt->bind_param("i", $id);
    if ($stmt->execute()) {
        $stmt->close();
        json_response(['success' => true, 'message' => "Produk berhasil dihapus!"]);
    } else {
        $err = $stmt->error;
        $stmt->close();
        json_response(['success' => false, 'message' => 'Gagal menghapus produk: ' . $err], 500);
    }

// ==========================================
// 6. PAYMENT METHOD MANAGEMENT (CRUD)
// ==========================================
} elseif ($action === 'save_payment_method') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(['success' => false, 'message' => 'Metode request tidak diizinkan.'], 405);
    }

    $id = isset($input['id']) ? (int)$input['id'] : 0;
    $name = trim($input['name'] ?? '');
    $logo = trim($input['logo'] ?? 'logoqris.png');
    $rekening = trim($input['rekening'] ?? '');
    $isActive = isset($input['is_active']) ? (int)(bool)$input['is_active'] : 1;

    if (empty($name)) {
        json_response(['success' => false, 'message' => 'Nama metode pembayaran wajib diisi.'], 400);
    }
    if (empty($rekening)) {
        json_response(['success' => false, 'message' => 'Nomor rekening/instruksi pembayaran wajib diisi.'], 400);
    }

    if ($id > 0) {
        // Update existing payment method
        $stmt = $conn->prepare("UPDATE metode_pembayaran SET nama_metode = ?, logo = ?, rekening = ?, is_active = ? WHERE metode_id = ?");
        $stmt->bind_param("sssii", $name, $logo, $rekening, $isActive, $id);
        if ($stmt->execute()) {
            $stmt->close();
            json_response(['success' => true, 'message' => "Metode pembayaran '{$name}' berhasil diperbarui!"]);
        } else {
            $err = $stmt->error;
            $stmt->close();
            json_response(['success' => false, 'message' => 'Gagal memperbarui metode pembayaran: ' . $err], 500);
        }
    } else {
        // Create new payment method
        $stmt = $conn->prepare("INSERT INTO metode_pembayaran (nama_metode, logo, rekening, is_active) VALUES (?, ?, ?, ?)");
        $stmt->bind_param("sssi", $name, $logo, $rekening, $isActive);
        if ($stmt->execute()) {
            $newId = $stmt->insert_id;
            $stmt->close();
            json_response(['success' => true, 'message' => "Metode pembayaran '{$name}' berhasil ditambahkan!", 'id' => $newId], 201);
        } else {
            $err = $stmt->error;
            $stmt->close();
            json_response(['success' => false, 'message' => 'Gagal menambahkan metode pembayaran: ' . $err], 500);
        }
    }

} elseif ($action === 'delete_payment_method') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(['success' => false, 'message' => 'Metode request tidak diizinkan.'], 405);
    }

    $id = isset($input['id']) ? (int)$input['id'] : 0;
    if ($id <= 0) {
        json_response(['success' => false, 'message' => 'ID metode pembayaran tidak valid.'], 400);
    }

    $stmt = $conn->prepare("DELETE FROM metode_pembayaran WHERE metode_id = ?");
    $stmt->bind_param("i", $id);
    if ($stmt->execute()) {
        $stmt->close();
        json_response(['success' => true, 'message' => "Metode pembayaran berhasil dihapus!"]);
    } else {
        $err = $stmt->error;
        $stmt->close();
        json_response(['success' => false, 'message' => 'Gagal menghapus metode pembayaran: ' . $err], 500);
    }

} elseif ($action === 'toggle_payment_method') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(['success' => false, 'message' => 'Metode request tidak diizinkan.'], 405);
    }

    $id = isset($input['id']) ? (int)$input['id'] : 0;
    $isActive = isset($input['is_active']) ? (int)(bool)$input['is_active'] : 1;

    $stmt = $conn->prepare("UPDATE metode_pembayaran SET is_active = ? WHERE metode_id = ?");
    $stmt->bind_param("ii", $isActive, $id);
    if ($stmt->execute()) {
        $stmt->close();
        $statusStr = $isActive ? "diaktifkan" : "dinonaktifkan";
        json_response(['success' => true, 'message' => "Status metode pembayaran berhasil {$statusStr}!"]);
    } else {
        $err = $stmt->error;
        $stmt->close();
        json_response(['success' => false, 'message' => 'Gagal mengubah status: ' . $err], 500);
    }

} elseif ($action === 'upload_image') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(['success' => false, 'message' => 'Metode request tidak diizinkan.'], 405);
    }

    if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
        json_response(['success' => false, 'message' => 'Berkas gambar tidak ditemukan atau gagal diunggah.'], 400);
    }

    $file = $_FILES['image'];
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $allowed = ['jpg', 'jpeg', 'png', 'webp'];

    if (!in_array($ext, $allowed)) {
        json_response(['success' => false, 'message' => 'Format gambar harus JPG, PNG, atau WEBP.'], 400);
    }

    // Clean filename
    $rawName = pathinfo($file['name'], PATHINFO_FILENAME);
    $cleanName = preg_replace('/[^a-zA-Z0-9_-]/', '', $rawName);
    $filename = time() . '_' . $cleanName . '.' . $ext;

    $root = dirname(__DIR__);
    $targetPath1 = $root . '/img/' . $filename;
    $targetPath2 = $root . '/app/img/' . $filename;
    $targetPath3 = $root . '/frontend/public/img/' . $filename;

    if (move_uploaded_file($file['tmp_name'], $targetPath1)) {
        @copy($targetPath1, $targetPath2);
        @copy($targetPath1, $targetPath3);

        json_response([
            'success' => true,
            'message' => 'Gambar berhasil diunggah!',
            'filename' => $filename,
            'url' => 'img/' . $filename
        ]);
    } else {
        json_response(['success' => false, 'message' => 'Gagal menyimpan berkas gambar ke server.'], 500);
    }

} else {
    json_response(['success' => false, 'message' => 'Aksi admin tidak dikenali.'], 404);
}
