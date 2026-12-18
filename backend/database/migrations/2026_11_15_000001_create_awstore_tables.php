<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Table: users
        if (!Schema::hasTable('users')) {
            Schema::create('users', function (Blueprint $table) {
                $table->string('user_id', 20)->primary();
                $table->string('username', 50)->unique();
                $table->string('email', 100)->unique();
                $table->string('password');
                $table->enum('role', ['customer', 'admin'])->default('customer');
                $table->integer('token')->default(0);
                $table->string('api_token', 80)->unique()->nullable();
                $table->rememberToken();
                $table->timestamps();
            });
        } else {
            Schema::table('users', function (Blueprint $table) {
                if (!Schema::hasColumn('users', 'api_token')) {
                    $table->string('api_token', 80)->unique()->nullable()->after('token');
                }
            });
        }

        // 2. Table: produk
        if (!Schema::hasTable('produk')) {
            Schema::create('produk', function (Blueprint $table) {
                $table->increments('produk_id');
                $table->string('nama_produk', 100);
                $table->string('gambar');
                $table->integer('harga');
                $table->integer('token_produk')->default(0);
            });
        }

        // 3. Table: metode_pembayaran
        if (!Schema::hasTable('metode_pembayaran')) {
            Schema::create('metode_pembayaran', function (Blueprint $table) {
                $table->increments('metode_id');
                $table->string('nama_metode', 50);
                $table->string('logo');
                $table->string('rekening', 100);
                $table->boolean('is_active')->default(true);
            });
        }

        // 4. Table: transaksi
        if (!Schema::hasTable('transaksi')) {
            Schema::create('transaksi', function (Blueprint $table) {
                $table->string('transaksi_id', 50)->primary();
                $table->string('user_id', 20);
                $table->string('growid', 50);
                $table->unsignedInteger('produk_id');
                $table->unsignedInteger('metode_id');
                $table->integer('total_harga');
                $table->enum('status', ['pending', 'berhasil', 'gagal'])->default('pending');
                $table->integer('token_didapat')->default(0);
                $table->timestamp('tanggal')->useCurrent();

                $table->index('user_id');
                $table->index('status');
            });
        }

        // 5. Table: hadiah
        if (!Schema::hasTable('hadiah')) {
            Schema::create('hadiah', function (Blueprint $table) {
                $table->increments('hadiah_id');
                $table->string('nama_hadiah', 100);
                $table->integer('harga_token');
                $table->boolean('is_active')->default(true);
            });
        }

        // 6. Table: redeem
        if (!Schema::hasTable('redeem')) {
            Schema::create('redeem', function (Blueprint $table) {
                $table->increments('redeem_id');
                $table->string('user_id', 20);
                $table->unsignedInteger('hadiah_id');
                $table->integer('token_yang_dipakai');
                $table->string('nama_world', 100)->nullable();
                $table->string('growid_owner', 100)->nullable();
                $table->enum('status', ['diproses', 'selesai'])->default('diproses');
                $table->timestamp('tanggal_redeem')->useCurrent();

                $table->index('user_id');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('redeem');
        Schema::dropIfExists('hadiah');
        Schema::dropIfExists('transaksi');
        Schema::dropIfExists('metode_pembayaran');
        Schema::dropIfExists('produk');
        Schema::dropIfExists('users');
    }
};

