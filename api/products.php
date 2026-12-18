<?php
require_once __DIR__ . '/bootstrap.php';

$products = [];
if (isset($conn) && @$conn->ping()) {
    $result = $conn->query("SELECT produk_id, nama_produk, gambar, harga, token_produk FROM produk ORDER BY produk_id ASC");
    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $products[] = [
                'id' => (int)$row['produk_id'],
                'name' => $row['nama_produk'],
                'image' => $row['gambar'],
                'price' => (int)$row['harga'],
                'token' => (int)$row['token_produk']
            ];
        }
    }
}

// Fallback if table was empty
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

json_response([
    'success' => true,
    'data' => $products
]);

