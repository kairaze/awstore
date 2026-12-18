import React, { useState } from 'react';
import { fetchApi, formatRupiah } from '../api';
import { 
  X, 
  CheckCircle2, 
  ShieldCheck, 
  AlertCircle, 
  Loader2, 
  CreditCard,
  User,
  PackageCheck,
  Receipt
} from 'lucide-react';

export default function OrderModal({ orderData, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!orderData) return null;

  const { growid, product, paymentMethod, originalPrice, tax, totalPrice } = orderData;

  const handleConfirmOrder = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await fetchApi('/order.php', {
        method: 'POST',
        body: JSON.stringify({
          growid,
          produk_id: product.id,
          metode_id: paymentMethod.id,
        })
      });

      if (res.success && res.order) {
        onSuccess(res.order);
      } else {
        setError(res.message || 'Gagal memproses pesanan.');
      }
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan koneksi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl glass-panel border border-sky-500/30 shadow-2xl shadow-sky-950/60 bg-slate-900">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/20 flex items-center justify-center text-sky-400">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Rincian & Konfirmasi Pesanan</h3>
              <p className="text-xs text-slate-400">Periksa kembali detail pesanan Anda</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          
          {error && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Details Table Card */}
          <div className="divide-y divide-slate-800 rounded-2xl bg-slate-800/40 border border-slate-700/60 p-4 space-y-3">
            
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-slate-400 flex items-center gap-2">
                <User className="w-4 h-4 text-sky-400" />
                GrowID Penerima
              </span>
              <span className="text-sm font-bold text-white bg-sky-500/10 px-3 py-1 rounded-full border border-sky-400/20">
                {growid}
              </span>
            </div>

            <div className="flex items-center justify-between pt-3">
              <span className="text-xs text-slate-400 flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-amber-400" />
                Produk Pilihan
              </span>
              <div className="text-right">
                <span className="text-sm font-semibold text-slate-200 block">{product.name}</span>
                <span className="text-[11px] text-amber-400 font-bold">+{product.token} Token Loyalty</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3">
              <span className="text-xs text-slate-400 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-sky-400" />
                Metode Pembayaran
              </span>
              <div className="flex items-center gap-2">
                <img 
                  src={`/img/${paymentMethod.logo}`} 
                  alt={paymentMethod.name} 
                  className="h-5 max-w-[60px] object-contain"
                  onError={(e) => { e.target.src = `img/${paymentMethod.logo}`; }}
                />
                <span className="text-sm font-semibold text-slate-200">{paymentMethod.name}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 text-xs">
              <span className="text-slate-400">Harga Item</span>
              <span className="text-slate-200 font-semibold">{formatRupiah(originalPrice)}</span>
            </div>

            <div className="flex items-center justify-between pt-3 text-xs">
              <span className="text-slate-400">Pajak PPN (11%)</span>
              <span className="text-slate-200 font-semibold">{formatRupiah(tax)}</span>
            </div>

            <div className="flex items-center justify-between pt-3 border-t-2 border-slate-700/60">
              <span className="text-sm font-bold text-white">Total Pembayaran</span>
              <span className="text-xl font-extrabold text-emerald-400">
                {formatRupiah(totalPrice)}
              </span>
            </div>

          </div>

          <p className="text-[11px] text-slate-400 text-center leading-relaxed">
            Dengan menekan konfirmasi, pesanan Anda akan dibuat dan instruksi pembayaran akan segera ditampilkan.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-slate-950/40 border-t border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={handleConfirmOrder}
            disabled={loading}
            className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 shadow-lg shadow-emerald-500/25 transition-all transform hover:-translate-y-0.5"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memproses...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Konfirmasi Pesanan</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}

