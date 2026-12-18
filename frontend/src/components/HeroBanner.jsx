import React from 'react';
import { Zap, ShieldCheck, Award } from 'lucide-react';

export default function HeroBanner() {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] mb-8 overflow-hidden">
      <div className="px-6 py-7 md:p-8 lg:p-10 flex flex-col lg:flex-row items-center justify-between gap-8">
        
        {/* Left Content */}
        <div className="max-w-2xl space-y-4 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Layanan Aktif — Proses 1–5 Menit</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-snug">
            Top Up Gems Growtopia{' '}
            <span className="text-sky-400">
              Cepat &amp; Terpercaya
            </span>
          </h1>

          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Beli Chest of Gems, Gems Fountain, hingga Royal Growpass langsung ke GrowID kamu. 
            Setiap transaksi mendapatkan bonus token yang bisa ditukar menjadi Diamond Lock.
          </p>

          {/* Key Advantages - Clean inline list */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-2 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-sky-400 shrink-0" />
              <span>Proses 1–5 Menit</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>100% Legal &amp; Aman</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Bonus Token Tiap Order</span>
            </div>
          </div>
        </div>

        {/* Right Card / Game Preview & Downloads */}
        <div className="w-full lg:w-72 shrink-0">
          <div className="p-4 rounded-xl bg-[#0b1120] border border-slate-800 space-y-3">
            <div className="relative overflow-hidden rounded-lg border border-slate-800">
              <img 
                src="/img/logogrowtopia.jpg" 
                alt="Growtopia Banner" 
                className="w-full h-32 object-cover"
                onError={(e) => { e.target.src = 'img/logogrowtopia.jpg'; }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent flex items-end p-3">
                <div className="text-left">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">Ubisoft Official</span>
                  <h4 className="text-sm font-bold text-white">Growtopia</h4>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a 
                href="https://play.google.com/store/apps/details?id=com.rtsoft.growtopia&hl=en&gl=US" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-center gap-2 p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors"
              >
                <img 
                  src="/img/logoplaystore.jpg" 
                  alt="Play Store" 
                  className="w-5 h-5 object-contain rounded"
                  onError={(e) => { e.target.src = 'img/logoplaystore.jpg'; }}
                />
                <span className="text-[11px] font-medium text-slate-200">Play Store</span>
              </a>

              <a 
                href="https://apps.apple.com/us/app/growtopia/id=590495115" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-center gap-2 p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors"
              >
                <img 
                  src="/img/logoappstore.jpg" 
                  alt="App Store" 
                  className="w-5 h-5 object-contain rounded"
                  onError={(e) => { e.target.src = 'img/logoappstore.jpg'; }}
                />
                <span className="text-[11px] font-medium text-slate-200">App Store</span>
              </a>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
