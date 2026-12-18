<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PaymentMethod;

class PaymentMethodController extends Controller
{
    public function index()
    {
        $methods = PaymentMethod::where('is_active', true)
            ->orderBy('metode_id', 'asc')
            ->get()
            ->map(function ($m) {
                return [
                    'id' => $m->metode_id,
                    'name' => $m->nama_metode,
                    'logo' => $m->logo,
                    'rekening' => $m->rekening,
                    'category' => $m->category,
                ];
            });

        // Fallback default methods if table was empty
        if ($methods->isEmpty()) {
            $methods = collect([
                ['id' => 1, 'name' => 'QRIS All Payment', 'logo' => 'logoqris.png', 'rekening' => 'Scan QRIS AWSTORE', 'category' => 'QRIS'],
                ['id' => 2, 'name' => 'BCA Virtual Account', 'logo' => 'logobca.png', 'rekening' => '1234-5678-9012 (AWSTORE)', 'category' => 'Virtual Account'],
                ['id' => 3, 'name' => 'BRI Virtual Account', 'logo' => 'logobri.png', 'rekening' => '0987-6543-2109 (AWSTORE)', 'category' => 'Virtual Account'],
                ['id' => 4, 'name' => 'BNI Virtual Account', 'logo' => 'logobni.png', 'rekening' => '1122-3344-5566 (AWSTORE)', 'category' => 'Virtual Account'],
                ['id' => 5, 'name' => 'Bank Mandiri', 'logo' => 'logomandiri.png', 'rekening' => '1370-0192-8374 (AWSTORE)', 'category' => 'Virtual Account'],
                ['id' => 6, 'name' => 'DANA', 'logo' => 'logodana.png', 'rekening' => '0821-1369-9744 (AWSTORE)', 'category' => 'E-Wallet'],
                ['id' => 7, 'name' => 'GoPay', 'logo' => 'logogopay.png', 'rekening' => '0821-1369-9744 (AWSTORE)', 'category' => 'E-Wallet'],
                ['id' => 8, 'name' => 'OVO', 'logo' => 'logoovo.png', 'rekening' => '0821-1369-9744 (AWSTORE)', 'category' => 'E-Wallet'],
                ['id' => 9, 'name' => 'ShopeePay', 'logo' => 'logospay.png', 'rekening' => '0821-1369-9744 (AWSTORE)', 'category' => 'E-Wallet'],
            ]);
        }

        return response()->json([
            'success' => true,
            'data' => $methods,
        ]);
    }
}

