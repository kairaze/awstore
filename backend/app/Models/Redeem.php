<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Redeem extends Model
{
    protected $table = 'redeem';
    protected $primaryKey = 'redeem_id';
    public $timestamps = false; // Uses custom 'tanggal_redeem' column

    protected $fillable = [
        'user_id',
        'hadiah_id',
        'token_yang_dipakai',
        'nama_world',
        'growid_owner',
        'status',
        'tanggal_redeem',
    ];

    protected $casts = [
        'redeem_id' => 'integer',
        'hadiah_id' => 'integer',
        'token_yang_dipakai' => 'integer',
        'tanggal_redeem' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', 'user_id');
    }

    public function reward()
    {
        return $this->belongsTo(Reward::class, 'hadiah_id', 'hadiah_id');
    }
}

