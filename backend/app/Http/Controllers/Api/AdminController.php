<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\Redeem;
use App\Models\User;
use App\Models\Product;
use App\Models\PaymentMethod;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    public function dashboard()
    {
        // 1. Pending Transactions
        $pending = Transaction::with(['user', 'product', 'paymentMethod'])
            ->where('status', 'pending')
            ->orderBy('tanggal', 'desc')
            ->get()
            ->map(function ($t) {
                return [
                    'transaksi_id' => $t->transaksi_id,
                    'user_id' => $t->user_id,
                    'username' => $t->user?->username ?? 'Unknown',
                    'growid' => $t->growid,
                    'nama_produk' => $t->product?->nama_produk ?? 'N/A',
                    'nama_metode' => $t->paymentMethod?->nama_metode ?? 'N/A',
                    'rekening' => $t->paymentMethod?->rekening ?? 'N/A',
                    'total_harga' => (int)$t->total_harga,
                    'status' => $t->status,
                    'token_didapat' => (int)$t->token_didapat,
                    'tanggal' => $t->tanggal ? $t->tanggal->toDateTimeString() : null,
                ];
            });

        // 2. Transaction History
        $history = Transaction::with(['user', 'product', 'paymentMethod'])
            ->whereIn('status', ['berhasil', 'gagal'])
            ->orderBy('tanggal', 'desc')
            ->limit(100)
            ->get()
            ->map(function ($t) {
                return [
                    'transaksi_id' => $t->transaksi_id,
                    'user_id' => $t->user_id,
                    'username' => $t->user?->username ?? 'Unknown',
                    'growid' => $t->growid,
                    'nama_produk' => $t->product?->nama_produk ?? 'N/A',
                    'nama_metode' => $t->paymentMethod?->nama_metode ?? 'N/A',
                    'total_harga' => (int)$t->total_harga,
                    'status' => $t->status,
                    'token_didapat' => (int)$t->token_didapat,
                    'tanggal' => $t->tanggal ? $t->tanggal->toDateTimeString() : null,
                ];
            });

        // 3. Redeem Requests
        $redeems = Redeem::with(['user', 'reward'])
            ->orderBy('tanggal_redeem', 'desc')
            ->limit(100)
            ->get()
            ->map(function ($r) {
                return [
                    'redeem_id' => $r->redeem_id,
                    'user_id' => $r->user_id,
                    'username' => $r->user?->username ?? 'Unknown',
                    'nama_hadiah' => $r->reward?->nama_hadiah ?? 'N/A',
                    'token_yang_dipakai' => (int)$r->token_yang_dipakai,
                    'nama_world' => $r->nama_world ?: '-',
                    'growid_owner' => $r->growid_owner ?: '-',
                    'status' => $r->status,
                    'tanggal_redeem' => $r->tanggal_redeem ? $r->tanggal_redeem->toDateTimeString() : null,
                ];
            });

        // 4. Products List
        $products = Product::orderBy('produk_id', 'asc')->get()->map(function ($p) {
            return [
                'id' => (int)$p->produk_id,
                'name' => $p->nama_produk,
                'image' => $p->gambar,
                'price' => (int)$p->harga,
                'token' => (int)$p->token_produk,
            ];
        });

        // 5. Payment Methods List
        $paymentMethods = PaymentMethod::orderBy('metode_id', 'asc')->get()->map(function ($m) {
            return [
                'id' => (int)$m->metode_id,
                'name' => $m->nama_metode,
                'logo' => $m->logo,
                'rekening' => $m->rekening,
                'category' => $m->category,
                'is_active' => (bool)$m->is_active,
            ];
        });

        // 6. Available Images
        $availableImages = [];
        $imgDir = base_path('../img');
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
            'total_pending' => Transaction::where('status', 'pending')->count(),
            'total_success' => Transaction::where('status', 'berhasil')->count(),
            'total_revenue' => (int)Transaction::where('status', 'berhasil')->sum('total_harga'),
            'total_tokens_issued' => (int)Transaction::where('status', 'berhasil')->sum('token_didapat'),
        ];

        return response()->json([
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
    }

    public function verifyTransaction(Request $request, $id)
    {
        $request->validate([
            'action' => 'required|in:approve,reject',
        ]);

        $trx = Transaction::where('transaksi_id', $id)->first();

        if (!$trx) {
            return response()->json([
                'success' => false,
                'message' => 'Transaksi tidak ditemukan.',
            ], 404);
        }

        if ($trx->status !== 'pending') {
            return response()->json([
                'success' => false,
                'message' => "Transaksi ini sudah pernah diproses sebelumnya ({$trx->status}).",
            ], 400);
        }

        DB::beginTransaction();
        try {
            if ($request->action === 'approve') {
                $trx->status = 'berhasil';
                $trx->save();

                // Add tokens to user
                $user = User::where('user_id', $trx->user_id)->first();
                if ($user) {
                    $user->increment('token', (int)$trx->token_didapat);
                }

                $msg = "Transaksi {$trx->transaksi_id} berhasil disetujui. Token bonus ditambahkan ke akun.";
            } else {
                $trx->status = 'gagal';
                $trx->save();
                $msg = "Transaksi {$trx->transaksi_id} berhasil ditolak.";
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => $msg,
                'new_status' => $trx->status,
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Gagal memverifikasi transaksi: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function completeRedeem(Request $request, $id)
    {
        $redeem = Redeem::where('redeem_id', $id)->first();

        if (!$redeem) {
            return response()->json([
                'success' => false,
                'message' => 'Data penukaran tidak ditemukan.',
            ], 404);
        }

        $redeem->status = 'selesai';
        $redeem->save();

        return response()->json([
            'success' => true,
            'message' => "Penukaran hadiah #{$redeem->redeem_id} berhasil diselesaikan!",
        ]);
    }

    // ==========================================
    // Product Management (CRUD)
    // ==========================================
    public function saveProduct(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'price' => 'required|numeric|min:1',
            'token' => 'nullable|integer|min:0',
            'image' => 'nullable|string',
            'id' => 'nullable|integer',
        ]);

        $id = $request->input('id');
        $data = [
            'nama_produk' => $request->name,
            'gambar' => $request->image ?: '0chestogems.jpg',
            'harga' => (int)$request->price,
            'token_produk' => (int)($request->token ?? 0),
        ];

        if ($id && $id > 0) {
            $product = Product::find($id);
            if (!$product) {
                return response()->json(['success' => false, 'message' => 'Produk tidak ditemukan.'], 404);
            }
            $product->update($data);
            return response()->json(['success' => true, 'message' => "Produk '{$product->nama_produk}' berhasil diperbarui!"]);
        } else {
            $product = Product::create($data);
            return response()->json(['success' => true, 'message' => "Produk baru '{$product->nama_produk}' berhasil ditambahkan!", 'id' => $product->produk_id], 201);
        }
    }

    public function deleteProduct(Request $request, $id)
    {
        $product = Product::find($id);
        if (!$product) {
            return response()->json(['success' => false, 'message' => 'Produk tidak ditemukan.'], 404);
        }
        $product->delete();
        return response()->json(['success' => true, 'message' => 'Produk berhasil dihapus!']);
    }

    // ==========================================
    // Payment Method Management (CRUD)
    // ==========================================
    public function savePaymentMethod(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'rekening' => 'required|string|max:255',
            'logo' => 'nullable|string',
            'is_active' => 'nullable|boolean',
            'id' => 'nullable|integer',
        ]);

        $id = $request->input('id');
        $data = [
            'nama_metode' => $request->name,
            'logo' => $request->logo ?: 'logoqris.png',
            'rekening' => $request->rekening,
            'is_active' => $request->has('is_active') ? (bool)$request->is_active : true,
        ];

        if ($id && $id > 0) {
            $method = PaymentMethod::find($id);
            if (!$method) {
                return response()->json(['success' => false, 'message' => 'Metode pembayaran tidak ditemukan.'], 404);
            }
            $method->update($data);
            return response()->json(['success' => true, 'message' => "Metode pembayaran '{$method->nama_metode}' berhasil diperbarui!"]);
        } else {
            $method = PaymentMethod::create($data);
            return response()->json(['success' => true, 'message' => "Metode pembayaran baru '{$method->nama_metode}' berhasil ditambahkan!", 'id' => $method->metode_id], 201);
        }
    }

    public function deletePaymentMethod(Request $request, $id)
    {
        $method = PaymentMethod::find($id);
        if (!$method) {
            return response()->json(['success' => false, 'message' => 'Metode pembayaran tidak ditemukan.'], 404);
        }
        $method->delete();
        return response()->json(['success' => true, 'message' => 'Metode pembayaran berhasil dihapus!']);
    }

    public function togglePaymentMethod(Request $request, $id)
    {
        $method = PaymentMethod::find($id);
        if (!$method) {
            return response()->json(['success' => false, 'message' => 'Metode pembayaran tidak ditemukan.'], 404);
        }
        $isActive = $request->boolean('is_active', !$method->is_active);
        $method->is_active = $isActive;
        $method->save();

        $statusStr = $isActive ? "diaktifkan" : "dinonaktifkan";
        return response()->json(['success' => true, 'message' => "Status metode pembayaran berhasil {$statusStr}!"]);
    }

    // ==========================================
    // Image Upload
    // ==========================================
    public function uploadImage(Request $request)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,webp|max:5120',
        ]);

        $file = $request->file('image');
        $ext = $file->getClientOriginalExtension();
        $rawName = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
        $cleanName = preg_replace('/[^a-zA-Z0-9_-]/', '', $rawName);
        $filename = time() . '_' . $cleanName . '.' . $ext;

        $root = base_path('..');
        $file->move($root . '/img', $filename);
        @copy($root . '/img/' . $filename, $root . '/app/img/' . $filename);
        @copy($root . '/img/' . $filename, $root . '/frontend/public/img/' . $filename);

        return response()->json([
            'success' => true,
            'message' => 'Gambar berhasil diunggah!',
            'filename' => $filename,
            'url' => 'img/' . $filename,
        ]);
    }
}


