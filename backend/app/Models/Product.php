<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $table = 'produk';
    protected $primaryKey = 'produk_id';
    public $timestamps = false; // Original database table does not use updated_at

    protected $fillable = [
        'nama_produk',
        'gambar',
        'harga',
        'token_produk',
    ];

    protected $casts = [
        'produk_id' => 'integer',
        'harga' => 'integer',
        'token_produk' => 'integer',
    ];

    public function transactions()
    {
        return $this->hasMany(Transaction::class, 'produk_id', 'produk_id');
    }
}

