import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchApi } from '../api';
import { 
  X, 
  Coins, 
  Gift, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  ExternalLink,
  MapPin,
  UserCheck
} from 'lucide-react';

export default function RedeemModal({ onClose }) {
  const { user, updateToken } = useAuth();
  
  const [rewards, setRewards] = useState([]);
  const [selectedReward, setSelectedReward] = useState(null);
  
  const [step, setStep] = useState(1); // 1: Choose reward, 2: Delivery details (World & GrowID), 3: Success
  const [worldName, setWorldName] = useState('');
  const [growidOwner, setGrowidOwner] = useState('');
  
  const [redeemResult, setRedeemResult] = useState(null);
  const [waLink, setWaLink] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const userTokens = user?.token || 0;

  useEffect(() => {
    const fetchRewards = async () => {
      try {
        const res = await fetchApi('/redeem.php?action=rewards');
        if (res.data) {
          setRewards(res.data);
          if (res.data.length > 0) setSelectedReward(res.data[0]);
        }
      } catch (err) {
        console.error("Failed to fetch rewards:", err);
      }
    };
    fetchRewards();
  }, []);

  // Step 1 -> Step 2: Perform token deduction & create redeem record
  const handleProceedRedeem = async () => {
    if (!selectedReward) return;
    if (userTokens < selectedReward.token_cost) {
      setError(`Token Anda tidak cukup. Anda membutuhkan ${selectedReward.token_cost} token (saat ini: ${userTokens} token).`);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetchApi('/redeem.php?action=redeem', {
        method: 'POST',
        body: JSON.stringify({ hadiah_id: selectedReward.id })
      });

      if (res.success) {
        setRedeemResult(res);
        updateToken(res.sisa_token);
        setStep(2); // Move to World info input
      } else {
        setError(res.message || 'Gagal menukarkan token.');
      }
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2 -> Step 3: Save World name & Owner GrowID, generate WhatsApp link
  const handleConfirmDelivery = async (e) => {
    e.preventDefault();
    if (!worldName.trim() || !growidOwner.trim()) {
      setError('Nama World dan GrowID Owner harus diisi.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetchApi('/redeem.php?action=confirm_delivery', {
        method: 'POST',
        body: JSON.stringify({
          redeem_id: redeemResult.redeem_id,
          nama_world: worldName.trim(),
          growid_owner: growidOwner.trim()
        })
      });

      if (res.success) {
        setWaLink(res.wa_link);
        setStep(3); // Success screen
      } else {
        setError(res.message || 'Gagal menyimpan detail pengiriman.');
      }
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan koneksi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl glass-panel border border-amber-500/30 shadow-2xl shadow-amber-950/40 bg-slate-900">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-gradient-to-r from-amber-500/15 via-slate-900 to-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 flex items-center justify-center text-amber-400">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Tukar Token Hadiah</h3>
              <p className="text-xs text-amber-300">Reward eksklusif untuk pelanggan setia</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Token Balance Banner */}
        <div className="px-6 py-3.5 bg-slate-800/60 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img 
              src="/img/logotoken.png" 
              alt="Token" 
              className="w-5 h-5 object-contain"
              onError={(e) => { e.target.src = 'img/logotoken.png'; }}
            />
            <span className="text-xs font-medium text-slate-300">Saldo Token Anda:</span>
          </div>
          <span className="text-sm font-extrabold text-amber-300 bg-amber-500/20 px-3 py-1 rounded-full border border-amber-500/30">
            {Number(userTokens).toLocaleString('id-ID')} Token
          </span>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: PILIH HADIAH */}
          {step === 1 && (
            <div className="space-y-5">
              <p className="text-xs text-slate-300">
                Pilih hadiah yang ingin Anda tukarkan dengan saldo token Anda:
              </p>

              <div className="grid grid-cols-1 gap-3">
                {rewards.map((reward) => {
                  const isAffordable = userTokens >= reward.token_cost;
                  const isSelected = selectedReward?.id === reward.id;

                  return (
                    <div
                      key={reward.id}
                      onClick={() => setSelectedReward(reward)}
                      className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                        isSelected 
                          ? 'bg-amber-500/15 border-amber-400 shadow-lg shadow-amber-500/20' 
                          : 'bg-slate-800/40 border-slate-700/60 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-amber-500/30 flex items-center justify-center p-2">
                          <img 
                            src="/img/diamondlock.png" 
                            alt={reward.name} 
                            className="max-h-full max-w-full object-contain filter drop-shadow"
                            onError={(e) => { e.target.src = 'img/diamondlock.png'; }}
                          />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white">{reward.name}</h4>
                          <p className="text-xs text-amber-400 font-semibold flex items-center gap-1 mt-0.5">
                            <Coins className="w-3.5 h-3.5" />
                            <span>Biaya: {reward.token_cost} Token</span>
                          </p>
                        </div>
                      </div>

                      <div>
                        {isAffordable ? (
                          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 rounded-full">
                            Tersedia
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-slate-500 bg-slate-800 px-3 py-1.5 rounded-full">
                            Token Kurang
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleProceedRedeem}
                  disabled={loading || !selectedReward || userTokens < (selectedReward?.token_cost || 0)}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 shadow-xl shadow-amber-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Memproses Penukaran...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Tukar Sekarang</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: ISI WORLD & GROWID PENGIRIMAN */}
          {step === 2 && (
            <form onSubmit={handleConfirmDelivery} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs">
                Token berhasil dipotong! Silakan isi world pengiriman untuk Diamond Lock Anda.
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Nama World (Wajib ada Donation Box)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={worldName}
                    onChange={(e) => setWorldName(e.target.value)}
                    placeholder="Contoh: TOKOWORLD"
                    className="w-full px-4 py-3 rounded-2xl bg-slate-900 border border-slate-700 text-white font-medium focus:border-amber-500 focus:outline-none"
                  />
                  <MapPin className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  GrowID Owner World
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={growidOwner}
                    onChange={(e) => setGrowidOwner(e.target.value)}
                    placeholder="Contoh: OwnerGrowID"
                    className="w-full px-4 py-3 rounded-2xl bg-slate-900 border border-slate-700 text-white font-medium focus:border-amber-500 focus:outline-none"
                  />
                  <UserCheck className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 shadow-xl shadow-emerald-500/25 transition-all mt-4"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Lanjutkan & Klaim ke Admin</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 3: SUKSES & WHATSAPP BUTTON */}
          {step === 3 && (
            <div className="text-center space-y-5 py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <h4 className="text-lg font-bold text-white">Penukaran Hadiah Berhasil!</h4>
                <p className="text-xs text-slate-300 mt-1 max-w-sm mx-auto leading-relaxed">
                  Data pengiriman ke world <strong>{worldName}</strong> telah tersimpan. Silakan konfirmasi ke admin via WhatsApp agar langsung di-drop.
                </p>
              </div>

              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center gap-3 py-3.5 px-6 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 shadow-xl shadow-emerald-500/30 transition-all"
                >
                  <img 
                    src="/img/logowhatsapp.png" 
                    alt="WhatsApp" 
                    className="w-5 h-5 object-contain"
                    onError={(e) => { e.target.src = 'img/logowhatsapp.png'; }}
                  />
                  <span>Kirim Konfirmasi Klaim ke WhatsApp</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}

