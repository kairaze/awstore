import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  Coins, 
  User, 
  LogOut, 
  LogIn, 
  History, 
  ShieldAlert, 
  Menu, 
  X,
  Info,
  Gamepad2
} from 'lucide-react';

export default function Navbar({ activeView, setActiveView, onOpenAuth, onOpenRedeem }) {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0f172a]/95 backdrop-blur-sm border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div 
            onClick={() => setActiveView('store')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden group-hover:border-sky-500/60 transition-colors">
              <img 
                src="/img/logotoken.png" 
                alt="AWSTORE Logo" 
                className="w-7 h-7 object-contain"
                onError={(e) => { e.target.src = 'img/logotoken.png'; }}
              />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-extrabold tracking-tight text-white">
                  AW<span className="text-sky-400">STORE</span>
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-400 border border-sky-500/25">
                  GT
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium hidden sm:block">Top Up Growtopia Indonesia</p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => setActiveView('store')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeView === 'store'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Gamepad2 className="w-4 h-4" />
              <span>Top Up</span>
            </button>

            <button
              onClick={() => setActiveView('about')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeView === 'about'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Info className="w-4 h-4" />
              <span>Tentang Kami</span>
            </button>

            {user && (
              <button
                onClick={() => setActiveView('history')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeView === 'history'
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <History className="w-4 h-4" />
                <span>Riwayat Saya</span>
              </button>
            )}

            {user?.role === 'admin' && (
              <button
                onClick={() => setActiveView('admin')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeView === 'admin'
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-amber-400 hover:text-amber-300 hover:bg-amber-500/10'
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Admin Panel</span>
              </button>
            )}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                {/* Token Badge */}
                <button
                  onClick={onOpenRedeem}
                  title="Klik untuk menukar token hadiah"
                  className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500/15 to-yellow-500/10 border border-amber-500/30 text-amber-300 hover:border-amber-400 hover:bg-amber-500/20 transition-all duration-200 group"
                >
                  <img 
                    src="/img/logotoken.png" 
                    alt="Token" 
                    className="w-5 h-5 object-contain group-hover:rotate-12 transition-transform"
                    onError={(e) => { e.target.src = 'img/logotoken.png'; }}
                  />
                  <span className="font-bold text-sm tracking-wide">
                    {Number(user.token || 0).toLocaleString('id-ID')}
                  </span>
                  <span className="text-xs bg-amber-500/30 text-amber-200 px-2 py-0.5 rounded-full font-semibold">
                    Tukar
                  </span>
                </button>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700 hover:border-sky-500/50 transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-sky-500/20 flex items-center justify-center text-sky-400 font-bold text-xs uppercase">
                      {user.username.charAt(0)}
                    </div>
                    <span className="text-sm font-medium text-slate-200 max-w-[120px] truncate">
                      {user.username}
                    </span>
                  </button>

                  {/* Dropdown Menu */}
                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl glass-panel border border-slate-700/60 shadow-2xl p-2 z-50">
                      <div className="px-3 py-2 border-b border-slate-800">
                        <p className="text-xs text-slate-400">Login sebagai</p>
                        <p className="text-sm font-bold text-white truncate">{user.username}</p>
                        <p className="text-xs text-sky-400 font-medium">{user.user_id}</p>
                      </div>

                      <div className="py-1">
                        <button
                          onClick={() => {
                            setActiveView('history');
                            setProfileDropdownOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors text-left"
                        >
                          <History className="w-4 h-4 text-sky-400" />
                          <span>Riwayat Transaksi</span>
                        </button>

                        <button
                          onClick={() => {
                            onOpenRedeem();
                            setProfileDropdownOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-amber-300 hover:text-amber-200 hover:bg-amber-500/10 rounded-xl transition-colors text-left"
                        >
                          <Coins className="w-4 h-4 text-amber-400" />
                          <span>Tukar Token ({user.token || 0})</span>
                        </button>
                      </div>

                      <div className="pt-1 border-t border-slate-800">
                        <button
                          onClick={() => {
                            logout();
                            setProfileDropdownOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Keluar (Logout)</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-4 py-2 rounded-full text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Masuk
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 shadow-md shadow-sky-500/30 transition-all transform hover:-translate-y-0.5"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Daftar</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-2">
            {user && (
              <button
                onClick={onOpenRedeem}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold"
              >
                <Coins className="w-3.5 h-3.5" />
                <span>{user.token || 0}</span>
              </button>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-300 hover:text-white bg-slate-800/80 border border-slate-700"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-panel border-b border-sky-500/20 px-4 pt-3 pb-6 space-y-3">
          <div className="flex flex-col gap-2">
            <button
              onClick={() => { setActiveView('store'); setMobileMenuOpen(false); }}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-sm text-left ${
                activeView === 'store' ? 'bg-sky-500 text-white' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Gamepad2 className="w-5 h-5" />
              <span>Top Up Growtopia</span>
            </button>

            <button
              onClick={() => { setActiveView('about'); setMobileMenuOpen(false); }}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-sm text-left ${
                activeView === 'about' ? 'bg-sky-500 text-white' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Info className="w-5 h-5" />
              <span>Tentang Kami</span>
            </button>

            {user && (
              <button
                onClick={() => { setActiveView('history'); setMobileMenuOpen(false); }}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-sm text-left ${
                  activeView === 'history' ? 'bg-sky-500 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <History className="w-5 h-5" />
                <span>Riwayat Transaksi</span>
              </button>
            )}

            {user?.role === 'admin' && (
              <button
                onClick={() => { setActiveView('admin'); setMobileMenuOpen(false); }}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-sm text-left ${
                  activeView === 'admin' ? 'bg-amber-500 text-white' : 'text-amber-400 hover:bg-amber-500/10'
                }`}
              >
                <ShieldAlert className="w-5 h-5" />
                <span>Admin Panel</span>
              </button>
            )}
          </div>

          <div className="pt-3 border-t border-slate-800">
            {user ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400">Halo, {user.username}</p>
                  <p className="text-xs text-amber-400 font-bold">{user.token || 0} Token</p>
                </div>
                <button
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/20"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => { onOpenAuth('login'); setMobileMenuOpen(false); }}
                  className="w-full py-2 rounded-xl text-center text-sm font-semibold bg-slate-800 text-slate-200"
                >
                  Masuk
                </button>
                <button
                  onClick={() => { onOpenAuth('register'); setMobileMenuOpen(false); }}
                  className="w-full py-2 rounded-xl text-center text-sm font-semibold bg-sky-500 text-white"
                >
                  Daftar
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

