<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\PaymentMethod;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function store(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'growid' => ['required', 'string', 'min:3', 'max:24', 'regex:/^[a-zA-Z0-9_]+$/'],
            'produk_id' => 'nullable|integer',
            'nominal' => 'nullable|string',
            'metode_id' => 'required|integer',
        ], [
            'growid.regex' => 'Format GrowID tidak valid (hanya huruf, angka, dan underscore).',
            'growid.min' => 'GrowID minimal 3 karakter.',
            'metode_id.required' => 'Silakan pilih metode pembayaran.',
        ]);

        // Find Product
        $product = null;
        if ($request->filled('produk_id')) {
            $product = Product::find($request->produk_id);
        } elseif ($request->filled('nominal')) {
            $product = Product::where('nama_produk', $request->nominal)->first();
        }

        if (!$product) {
            return response()->json([
                'success' => false,
                'message' => 'Produk yang dipilih tidak ditemukan.',
            ], 404);
        }

        // Find Payment Method
        $paymentMethod = PaymentMethod::where('metode_id', $request->metode_id)
            ->where('is_active', true)
            ->first();

        if (!$paymentMethod) {
            return response()->json([
                'success' => false,
                'message' => 'Metode pembayaran tidak valid atau sedang nonaktif.',
            ], 404);
        }

        $hargaAsli = (int)$product->harga;
        $pajak = (int)round($hargaAsli * 0.11);
        $totalPembayaran = $hargaAsli + $pajak;
        $transaksiId = "TRX" . date("ymdHis") . bin2hex(random_bytes(3));
        $tokenDidapat = (int)$product->token_produk;

        DB::beginTransaction();
        try {
            $trx = Transaction::create([
                'transaksi_id' => $transaksiId,
                'user_id' => $user->user_id,
                'growid' => trim($request->growid),
                'produk_id' => $product->produk_id,
                'metode_id' => $paymentMethod->metode_id,
                'total_harga' => $totalPembayaran,
                'status' => 'pending',
                'token_didapat' => $tokenDidapat,
                'tanggal' => now(),
            ]);

            DB::commit();

            // WhatsApp confirmation link
            $adminPhone = '6282113699744';
            $waText = "Halo Admin AWSTORE,\n"
                . "Saya ingin konfirmasi pembayaran untuk pesanan top up:\n"
                . "- ID Transaksi: *{$transaksiId}*\n"
                . "- GrowID: *{$trx->growid}*\n"
                . "- Produk: *{$product->nama_produk}*\n"
                . "- Total: *Rp " . number_format($totalPembayaran, 0, ',', '.') . "*\n"
                . "- Metode: *{$paymentMethod->nama_metode}*\n\n"
                . "Mohon segera diproses. Terima kasih.";
            $waLink = "https://wa.me/{$adminPhone}?text=" . rawurlencode($waText);

            return response()->json([
                'success' => true,
                'message' => 'Pesanan berhasil dibuat!',
                'order' => [
                    'transaksi_id' => $transaksiId,
                    'growid' => $trx->growid,
                    'nama_produk' => $product->nama_produk,
                    'harga_asli' => $hargaAsli,
                    'pajak' => $pajak,
                    'total_pembayaran' => $totalPembayaran,
                    'metode_nama' => $paymentMethod->nama_metode,
                    'rekening' => $paymentMethod->rekening,
                    'token_didapat' => $tokenDidapat,
                    'status' => 'pending',
                    'wa_link' => $waLink,
                ]
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat pesanan: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function status($id)
    {
        $trx = Transaction::with(['product', 'paymentMethod'])->find($id);

        if (!$trx) {
            return response()->json([
                'success' => false,
                'message' => 'Transaksi tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'transaksi_id' => $trx->transaksi_id,
                'growid' => $trx->growid,
                'status' => $trx->status,
                'token_didapat' => (int)$trx->token_didapat,
                'total_harga' => (int)$trx->total_harga,
                'nama_produk' => $trx->product?->nama_produk ?? 'N/A',
                'nama_metode' => $trx->paymentMethod?->nama_metode ?? 'N/A',
                'tanggal' => $trx->tanggal ? $trx->tanggal->toIso8601String() : null,
            ]
        ]);
    }
}

