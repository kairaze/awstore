<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Reward extends Model
{
    protected $table = 'hadiah';
    protected $primaryKey = 'hadiah_id';
    public $timestamps = false;

    protected $fillable = [
        'nama_hadiah',
        'harga_token',
        'is_active',
    ];

    protected $casts = [
        'hadiah_id' => 'integer',
        'harga_token' => 'integer',
        'is_active' => 'boolean',
    ];

    public function redeems()
    {
        return $this->hasMany(Redeem::class, 'hadiah_id', 'hadiah_id');
    }
}

