<?php
require_once __DIR__ . '/bootstrap.php';

$methods = [];
if (isset($conn) && @$conn->ping()) {
    $result = $conn->query("SELECT metode_id, nama_metode, logo, rekening, is_active FROM metode_pembayaran WHERE is_active = 1 ORDER BY metode_id ASC");
    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $methods[] = [
                'id' => (int)$row['metode_id'],
                'name' => $row['nama_metode'],
                'logo' => $row['logo'],
                'rekening' => $row['rekening'],
                'category' => (stripos($row['nama_metode'], 'qris') !== false) ? 'QRIS' : 
                              (stripos($row['nama_metode'], 'bank') !== false || stripos($row['nama_metode'], 'account') !== false || in_array($row['nama_metode'], ['BCA', 'BRI', 'BNI', 'Mandiri']) ? 'Virtual Account' : 'E-Wallet')
            ];
        }
    }
}

// Fallback if table was empty
if (empty($methods)) {
    $methods = [
        ['id' => 1, 'name' => 'QRIS All Payment', 'logo' => 'logoqris.png', 'rekening' => 'Scan QRIS AWSTORE', 'category' => 'QRIS'],
        ['id' => 2, 'name' => 'BCA Virtual Account', 'logo' => 'logobca.png', 'rekening' => '1234-5678-9012 (AWSTORE)', 'category' => 'Virtual Account'],
        ['id' => 3, 'name' => 'BRI Virtual Account', 'logo' => 'logobri.png', 'rekening' => '0987-6543-2109 (AWSTORE)', 'category' => 'Virtual Account'],
        ['id' => 4, 'name' => 'BNI Virtual Account', 'logo' => 'logobni.png', 'rekening' => '1122-3344-5566 (AWSTORE)', 'category' => 'Virtual Account'],
        ['id' => 5, 'name' => 'Bank Mandiri', 'logo' => 'logomandiri.png', 'rekening' => '1370-0192-8374 (AWSTORE)', 'category' => 'Virtual Account'],
        ['id' => 6, 'name' => 'DANA', 'logo' => 'logodana.png', 'rekening' => '0821-1369-9744 (AWSTORE)', 'category' => 'E-Wallet'],
        ['id' => 7, 'name' => 'GoPay', 'logo' => 'logogopay.png', 'rekening' => '0821-1369-9744 (AWSTORE)', 'category' => 'E-Wallet'],
        ['id' => 8, 'name' => 'OVO', 'logo' => 'logoovo.png', 'rekening' => '0821-1369-9744 (AWSTORE)', 'category' => 'E-Wallet'],
        ['id' => 9, 'name' => 'ShopeePay', 'logo' => 'logospay.png', 'rekening' => '0821-1369-9744 (AWSTORE)', 'category' => 'E-Wallet']
    ];
}

json_response([
    'success' => true,
    'data' => $methods
]);

