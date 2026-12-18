<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;

class ProductController extends Controller
{
    public function index()
    {
        $products = Product::orderBy('produk_id', 'asc')->get()->map(function ($p) {
            return [
                'id' => $p->produk_id,
                'name' => $p->nama_produk,
                'image' => $p->gambar,
                'price' => (int)$p->harga,
                'token' => (int)$p->token_produk,
            ];
        });

        // Fallback default products if database table was empty
        if ($products->isEmpty()) {
            $products = collect([
                ['id' => 1, 'name' => 'Growpack - Chest of Gems', 'image' => '0chestogems.jpg', 'price' => 15000, 'token' => 1],
                ['id' => 2, 'name' => 'Growpack - Gems Fountain', 'image' => '0gemsfountain.jpg', 'price' => 30000, 'token' => 2],
                ['id' => 3, 'name' => "Growpack - It's Raining Gems", 'image' => '0itsrainingems.jpg', 'price' => 55000, 'token' => 4],
                ['id' => 4, 'name' => 'Growpack - Gem Bounty', 'image' => '0gembounty.jpg', 'price' => 110000, 'token' => 8],
                ['id' => 5, 'name' => 'Growpack - Gem Abundance', 'image' => '0gemabundance.jpg', 'price' => 220000, 'token' => 16],
                ['id' => 6, 'name' => 'Royal Growpass Season', 'image' => '0royalgrowpass.jpg', 'price' => 160000, 'token' => 12],
                ['id' => 7, 'name' => 'Monthly Subscription', 'image' => '0subscription.jpg', 'price' => 135000, 'token' => 10],
            ]);
        }

        return response()->json([
            'success' => true,
            'data' => $products,
        ]);
    }
}

