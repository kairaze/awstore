import React from 'react';
import { 
  ShieldCheck, 
  Zap, 
  Smile, 
  ArrowLeft, 
  MessageSquare, 
  Instagram, 
  ExternalLink,
  Award,
  Users
} from 'lucide-react';

export default function AboutView({ onBackToStore }) {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      
      {/* Back Button */}
      <div>
        <button
          onClick={onBackToStore}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Halaman Toko</span>
        </button>
      </div>

      {/* Main About Card */}
      <div className="p-8 md:p-12 rounded-3xl glass-panel border border-sky-500/20 shadow-2xl relative overflow-hidden">
        
        {/* Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 p-1 mx-auto shadow-xl shadow-sky-500/30">
            <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center">
              <img 
                src="/img/logotoken.png" 
                alt="AWSTORE" 
                className="w-10 h-10 object-contain"
                onError={(e) => { e.target.src = 'img/logotoken.png'; }}
              />
            </div>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Tentang{' '}
            <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
              AWSTORE
            </span>
          </h2>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            <strong>AWSTORE</strong> adalah platform top-up terpercaya yang didedikasikan untuk para pemain 
            <strong> Growtopia</strong> di seluruh Indonesia. Kami hadir untuk memberikan solusi transaksi item game yang 
            mudah, super cepat, dan 100% aman bagi seluruh komunitas player.
          </p>
        </div>

        {/* 3 Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-10">
          
          <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-sky-500/20 flex items-center justify-center text-sky-400">
              <Zap className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-white">Kecepatan Tinggi</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Kami berkomitmen memproses setiap pesanan secara instan 1-5 menit agar Anda tidak perlu menunggu lama untuk kembali berpetualang di dalam game.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-white">100% Keamanan Terjamin</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Semua item dan gems diperoleh dari jalur resmi yang legal. Privasi dan data akun GrowID Anda selalu aman dan terlindungi bersama kami.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400">
              <Smile className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-white">Kemudahan Transaksi</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Mendukung berbagai macam channel pembayaran seperti QRIS instan, Transfer Bank BCA, BRI, BNI, Mandiri, hingga E-Wallet favorit Anda.
            </p>
          </div>

        </div>

        {/* Community & Social Links */}
        <div className="pt-6 border-t border-slate-800 text-center space-y-4">
          <h4 className="text-base font-bold text-white">Hubungi Kami & Komunitas</h4>
          <p className="text-xs text-slate-400">
            Ada pertanyaan atau butuh bantuan pesanan? Hubungi admin resmi kami melalui saluran berikut:
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            
            <a
              href="https://wa.me/6282113699744"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 px-5 py-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all text-xs font-bold"
            >
              <img 
                src="/img/logowhatsapp.png" 
                alt="WhatsApp" 
                className="w-4 h-4 object-contain"
                onError={(e) => { e.target.src = 'img/logowhatsapp.png'; }}
              />
              <span>WhatsApp Admin (0821-1369-9744)</span>
            </a>

            <a
              href="https://www.instagram.com/farisawshaf?igsh=MTh3NzF4ODdhdHEycg=="
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 px-5 py-2.5 rounded-2xl bg-pink-500/15 border border-pink-500/30 text-pink-400 hover:bg-pink-500 hover:text-white transition-all text-xs font-bold"
            >
              <img 
                src="/img/logoinstagram.png" 
                alt="Instagram" 
                className="w-4 h-4 object-contain"
                onError={(e) => { e.target.src = 'img/logoinstagram.png'; }}
              />
              <span>Instagram: @farisawshaf</span>
            </a>

            <a
              href="https://discord.com/users/twoplusoneis21"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 px-5 py-2.5 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all text-xs font-bold"
            >
              <img 
                src="/img/logodiscord.png" 
                alt="Discord" 
                className="w-4 h-4 object-contain"
                onError={(e) => { e.target.src = 'img/logodiscord.png'; }}
              />
              <span>Discord Support</span>
            </a>

          </div>
        </div>

      </div>

    </div>
  );
}

