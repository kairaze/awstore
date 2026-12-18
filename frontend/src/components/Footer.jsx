import React from 'react';

export default function Footer({ onNavigate }) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-sky-500/20 bg-slate-950/70 glass-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          
          {/* Brand Info */}
          <div className="space-y-2">
            <div className="flex items-center justify-center md:justify-start gap-2.5">
              <img 
                src="/img/logotoken.png" 
                alt="AWSTORE" 
                className="w-7 h-7 object-contain"
                onError={(e) => { e.target.src = 'img/logotoken.png'; }}
              />
              <span className="text-xl font-black bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
                AWSTORE
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-sm">
              Platform top up Growtopia terpercaya di Indonesia. Layanan otomatis, garansi legalitas 100%, dan dukungan pelanggan siap membantu.
            </p>
          </div>

          {/* Social Links */}
          <div className="flex flex-col items-center md:items-end gap-3">
            <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Bantuan & Media Sosial
            </span>
            <div className="flex items-center gap-3">
              <a
                href="https://wa.me/6282113699744"
                target="_blank"
                rel="noreferrer"
                title="WhatsApp Support"
                className="w-10 h-10 rounded-2xl bg-slate-800/80 hover:bg-emerald-500/20 border border-slate-700 hover:border-emerald-500/40 flex items-center justify-center transition-all group"
              >
                <img 
                  src="/img/logowhatsapp.png" 
                  alt="WhatsApp" 
                  className="w-5 h-5 object-contain transform group-hover:scale-110 transition-transform"
                  onError={(e) => { e.target.src = 'img/logowhatsapp.png'; }}
                />
              </a>

              <a
                href="https://www.instagram.com/farisawshaf?igsh=MTh3NzF4ODdhdHEycg=="
                target="_blank"
                rel="noreferrer"
                title="Instagram"
                className="w-10 h-10 rounded-2xl bg-slate-800/80 hover:bg-pink-500/20 border border-slate-700 hover:border-pink-500/40 flex items-center justify-center transition-all group"
              >
                <img 
                  src="/img/logoinstagram.png" 
                  alt="Instagram" 
                  className="w-5 h-5 object-contain transform group-hover:scale-110 transition-transform"
                  onError={(e) => { e.target.src = 'img/logoinstagram.png'; }}
                />
              </a>

              <a
                href="https://discord.com/users/twoplusoneis21"
                target="_blank"
                rel="noreferrer"
                title="Discord"
                className="w-10 h-10 rounded-2xl bg-slate-800/80 hover:bg-indigo-500/20 border border-slate-700 hover:border-indigo-500/40 flex items-center justify-center transition-all group"
              >
                <img 
                  src="/img/logodiscord.png" 
                  alt="Discord" 
                  className="w-5 h-5 object-contain transform group-hover:scale-110 transition-transform"
                  onError={(e) => { e.target.src = 'img/logodiscord.png'; }}
                />
              </a>
            </div>
          </div>

        </div>

        <div className="mt-8 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {year} AWSTORE. Hak Cipta Dilindungi Undang-Undang.</p>
          <div className="flex items-center gap-4">
            <button onClick={() => onNavigate('about')} className="hover:text-slate-300">
              Tentang Kami
            </button>
            <span>&bull;</span>
            <button onClick={() => onNavigate('store')} className="hover:text-slate-300">
              Top Up Gems
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

