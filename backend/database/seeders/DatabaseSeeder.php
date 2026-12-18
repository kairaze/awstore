<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Product;
use App\Models\PaymentMethod;
use App\Models\Reward;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Seed Admin Users (awshaf & admin)
        User::updateOrCreate(
            ['username' => 'awshaf'],
            [
                'user_id' => 'ADMIN001',
                'email' => 'awshaf@awstore.test',
                'password' => Hash::make('admin123'),
                'role' => 'admin',
                'token' => 999,
            ]
        );

        User::updateOrCreate(
            ['username' => 'admin'],
            [
                'user_id' => 'ADMIN002',
                'email' => 'admin@awstore.test',
                'password' => Hash::make('admin123'),
                'role' => 'admin',
                'token' => 999,
            ]
        );

        // 2. Seed Products
        $products = [
            ['produk_id' => 1, 'nama_produk' => 'Growpack - Chest of Gems', 'gambar' => '0chestogems.jpg', 'harga' => 15000, 'token_produk' => 1],
            ['produk_id' => 2, 'nama_produk' => 'Growpack - Gems Fountain', 'gambar' => '0gemsfountain.jpg', 'harga' => 30000, 'token_produk' => 2],
            ['produk_id' => 3, 'nama_produk' => "Growpack - It's Raining Gems", 'gambar' => '0itsrainingems.jpg', 'harga' => 55000, 'token_produk' => 4],
            ['produk_id' => 4, 'nama_produk' => 'Growpack - Gem Bounty', 'gambar' => '0gembounty.jpg', 'harga' => 110000, 'token_produk' => 8],
            ['produk_id' => 5, 'nama_produk' => 'Growpack - Gem Abundance', 'gambar' => '0gemabundance.jpg', 'harga' => 220000, 'token_produk' => 16],
            ['produk_id' => 6, 'nama_produk' => 'Royal Growpass Season', 'gambar' => '0royalgrowpass.jpg', 'harga' => 160000, 'token_produk' => 12],
            ['produk_id' => 7, 'nama_produk' => 'Monthly Subscription', 'gambar' => '0subscription.jpg', 'harga' => 135000, 'token_produk' => 10],
        ];

        foreach ($products as $p) {
            Product::firstOrCreate(['produk_id' => $p['produk_id']], $p);
        }

        // 3. Seed Payment Methods
        $methods = [
            ['metode_id' => 1, 'nama_metode' => 'QRIS All Payment', 'logo' => 'logoqris.png', 'rekening' => 'Scan QRIS AWSTORE', 'is_active' => true],
            ['metode_id' => 2, 'nama_metode' => 'BCA Virtual Account', 'logo' => 'logobca.png', 'rekening' => '1234-5678-9012 (AWSTORE)', 'is_active' => true],
            ['metode_id' => 3, 'nama_metode' => 'BRI Virtual Account', 'logo' => 'logobri.png', 'rekening' => '0987-6543-2109 (AWSTORE)', 'is_active' => true],
            ['metode_id' => 4, 'nama_metode' => 'BNI Virtual Account', 'logo' => 'logobni.png', 'rekening' => '1122-3344-5566 (AWSTORE)', 'is_active' => true],
            ['metode_id' => 5, 'nama_metode' => 'Bank Mandiri', 'logo' => 'logomandiri.png', 'rekening' => '1370-0192-8374 (AWSTORE)', 'is_active' => true],
            ['metode_id' => 6, 'nama_metode' => 'DANA', 'logo' => 'logodana.png', 'rekening' => '0821-1369-9744 (AWSTORE)', 'is_active' => true],
            ['metode_id' => 7, 'nama_metode' => 'GoPay', 'logo' => 'logogopay.png', 'rekening' => '0821-1369-9744 (AWSTORE)', 'is_active' => true],
            ['metode_id' => 8, 'nama_metode' => 'OVO', 'logo' => 'logoovo.png', 'rekening' => '0821-1369-9744 (AWSTORE)', 'is_active' => true],
            ['metode_id' => 9, 'nama_metode' => 'ShopeePay', 'logo' => 'logospay.png', 'rekening' => '0821-1369-9744 (AWSTORE)', 'is_active' => true],
        ];

        foreach ($methods as $m) {
            PaymentMethod::firstOrCreate(['metode_id' => $m['metode_id']], $m);
        }

        // 4. Seed Reward
        Reward::firstOrCreate(
            ['hadiah_id' => 1],
            ['nama_hadiah' => '1 Diamond Lock', 'harga_token' => 5, 'is_active' => true]
        );
    }
}
