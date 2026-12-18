<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    protected $table = 'transaksi';
    protected $primaryKey = 'transaksi_id';
    public $incrementing = false;
    protected $keyType = 'string';
    public $timestamps = false; // Uses custom 'tanggal' column

    protected $fillable = [
        'transaksi_id',
        'user_id',
        'growid',
        'produk_id',
        'metode_id',
        'total_harga',
        'status',
        'token_didapat',
        'tanggal',
    ];

    protected $casts = [
        'total_harga' => 'integer',
        'token_didapat' => 'integer',
        'produk_id' => 'integer',
        'metode_id' => 'integer',
        'tanggal' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', 'user_id');
    }

    public function product()
    {
        return $this->belongsTo(Product::class, 'produk_id', 'produk_id');
    }

    public function paymentMethod()
    {
        return $this->belongsTo(PaymentMethod::class, 'metode_id', 'metode_id');
    }
}

