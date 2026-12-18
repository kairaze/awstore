<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\Redeem;
use Illuminate\Http\Request;

class HistoryController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $transactions = Transaction::with(['product', 'paymentMethod'])
            ->where('user_id', $user->user_id)
            ->orderBy('tanggal', 'desc')
            ->get()
            ->map(function ($trx) {
                return [
                    'transaksi_id' => $trx->transaksi_id,
                    'growid' => $trx->growid,
                    'nama_produk' => $trx->product?->nama_produk ?? 'N/A',
                    'produk_gambar' => $trx->product?->gambar ?? '',
                    'nama_metode' => $trx->paymentMethod?->nama_metode ?? 'N/A',
                    'metode_logo' => $trx->paymentMethod?->logo ?? '',
                    'total_harga' => (int)$trx->total_harga,
                    'status' => $trx->status,
                    'token_didapat' => (int)$trx->token_didapat,
                    'tanggal' => $trx->tanggal ? $trx->tanggal->toDateTimeString() : null,
                ];
            });

        $redeems = Redeem::with('reward')
            ->where('user_id', $user->user_id)
            ->orderBy('tanggal_redeem', 'desc')
            ->get()
            ->map(function ($red) {
                return [
                    'redeem_id' => $red->redeem_id,
                    'nama_hadiah' => $red->reward?->nama_hadiah ?? 'N/A',
                    'token_yang_dipakai' => (int)$red->token_yang_dipakai,
                    'nama_world' => $red->nama_world ?: '-',
                    'growid_owner' => $red->growid_owner ?: '-',
                    'status' => $red->status,
                    'tanggal_redeem' => $red->tanggal_redeem ? $red->tanggal_redeem->toDateTimeString() : null,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'transactions' => $transactions,
                'redeems' => $redeems,
            ]
        ]);
    }
}

