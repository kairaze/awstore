<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reward;
use App\Models\Redeem;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RedeemController extends Controller
{
    public function rewards()
    {
        $rewards = Reward::where('is_active', true)
            ->orderBy('harga_token', 'asc')
            ->get()
            ->map(function ($r) {
                return [
                    'id' => $r->hadiah_id,
                    'name' => $r->nama_hadiah,
                    'token_cost' => (int)$r->harga_token,
                ];
            });

        if ($rewards->isEmpty()) {
            $rewards = collect([
                ['id' => 1, 'name' => '1 Diamond Lock', 'token_cost' => 5],
            ]);
        }

        return response()->json([
            'success' => true,
            'data' => $rewards,
        ]);
    }

    public function redeem(Request $request)
    {
        $user = $request->user();
        $hadiahId = $request->input('hadiah_id', 1);

        DB::beginTransaction();
        try {
            $reward = Reward::where('hadiah_id', $hadiahId)->where('is_active', true)->first();

            if (!$reward) {
                return response()->json([
                    'success' => false,
                    'message' => 'Hadiah tidak ditemukan atau sedang tidak aktif.',
                ], 404);
            }

            // Lock user record for update
            $freshUser = User::where('user_id', $user->user_id)->lockForUpdate()->first();
            $tokenCost = (int)$reward->harga_token;

            if ($freshUser->token < $tokenCost) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => "Token Anda tidak mencukupi. Anda memiliki {$freshUser->token} token, dibutuhkan {$tokenCost} token.",
                ], 400);
            }

            // Deduct tokens
            $freshUser->decrement('token', $tokenCost);

            // Create redeem record
            $redeem = Redeem::create([
                'user_id' => $freshUser->user_id,
                'hadiah_id' => $reward->hadiah_id,
                'token_yang_dipakai' => $tokenCost,
                'status' => 'diproses',
                'tanggal_redeem' => now(),
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Penukaran token berhasil diproses!',
                'redeem_id' => $redeem->redeem_id,
                'nama_hadiah' => $reward->nama_hadiah,
                'token_dipakai' => $tokenCost,
                'sisa_token' => $freshUser->token,
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Gagal memproses penukaran token: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function confirmDelivery(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'redeem_id' => 'required|integer',
            'nama_world' => 'required|string|max:100',
            'growid_owner' => 'required|string|max:100',
        ]);

        $redeem = Redeem::where('redeem_id', $request->redeem_id)
            ->where('user_id', $user->user_id)
            ->first();

        if (!$redeem) {
            return response()->json([
                'success' => false,
                'message' => 'Data penukaran tidak ditemukan atau tidak memiliki akses.',
            ], 404);
        }

        $redeem->nama_world = trim($request->nama_world);
        $redeem->growid_owner = trim($request->growid_owner);
        $redeem->save();

        $reward = Reward::find($redeem->hadiah_id);
        $rewardName = $reward ? $reward->nama_hadiah : 'Hadiah Redeem';

        $adminPhone = '6282113699744';
        $waText = "Halo Admin AWSTORE,\n"
            . "Saya ingin mengklaim hadiah dari penukaran token:\n"
            . "- ID Penukaran: *#{$redeem->redeem_id}*\n"
            . "- Username: *{$user->username}*\n"
            . "- Hadiah: *{$rewardName}*\n"
            . "- Nama World: *{$redeem->nama_world}* (Ada Donation Box)\n"
            . "- GrowID Owner: *{$redeem->growid_owner}*\n\n"
            . "Mohon segera dikirimkan ke world tersebut. Terima kasih.";
        $waLink = "https://wa.me/{$adminPhone}?text=" . rawurlencode($waText);

        return response()->json([
            'success' => true,
            'message' => 'Data pengiriman hadiah berhasil disimpan!',
            'wa_link' => $waLink,
        ]);
    }
}

