<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PaymentMethod extends Model
{
    protected $table = 'metode_pembayaran';
    protected $primaryKey = 'metode_id';
    public $timestamps = false;

    protected $fillable = [
        'nama_metode',
        'logo',
        'rekening',
        'is_active',
    ];

    protected $casts = [
        'metode_id' => 'integer',
        'is_active' => 'boolean',
    ];

    public function getCategoryAttribute(): string
    {
        $name = strtolower($this->nama_metode);
        if (str_contains($name, 'qris')) {
            return 'QRIS';
        }
        if (str_contains($name, 'bank') || str_contains($name, 'account') || in_array(strtoupper($this->nama_metode), ['BCA', 'BRI', 'BNI', 'MANDIRI'])) {
            return 'Virtual Account';
        }
        return 'E-Wallet';
    }

    public function transactions()
    {
        return $this->hasMany(Transaction::class, 'metode_id', 'metode_id');
    }
}

