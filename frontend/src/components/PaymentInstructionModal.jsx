import React, { useState } from 'react';
import { formatRupiah } from '../api';
import { 
  X, 
  Copy, 
  Check, 
  ExternalLink, 
  Clock, 
  ShieldAlert, 
  CheckCircle2, 
  QrCode,
  Smartphone
} from 'lucide-react';

export default function PaymentInstructionModal({ orderDetails, onClose }) {
  const [copiedRekening, setCopiedRekening] = useState(false);
  const [copiedTotal, setCopiedTotal] = useState(false);

  if (!orderDetails) return null;

  const {
    transaksi_id,
    growid,
    nama_produk,
    total_pembayaran,
    metode_nama,
    rekening,
    wa_link
  } = orderDetails;

  const handleCopy = (text, type) => {
    navigator.clipboard.writeText(text);
    if (type === 'rekening') {
      setCopiedRekening(true);
      setTimeout(() => setCopiedRekening(false), 2000);
    } else {
      setCopiedTotal(true);
      setTimeout(() => setCopiedTotal(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl glass-panel border border-sky-500/30 shadow-2xl shadow-sky-950/60 bg-slate-900">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-gradient-to-r from-sky-500/20 via-slate-900 to-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/20 flex items-center justify-center text-sky-400">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Instruksi Pembayaran</h3>
              <p className="text-xs text-sky-400 font-mono">ID: {transaksi_id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          
          <div className="text-center p-4 rounded-2xl bg-sky-500/10 border border-sky-400/20 space-y-1">
            <p className="text-xs font-medium text-slate-300">Silakan transfer sesuai nominal ke:</p>
            <h4 className="text-sm font-bold text-sky-300">{metode_nama}</h4>
          </div>

          {/* Nomor Rekening / Virtual Account Card */}
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 space-y-1.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Nomor Rekening / Virtual Account
            </span>
            <div className="flex items-center justify-between gap-3">
              <span className="text-base sm:text-lg font-mono font-bold text-white select-all break-all">
                {rekening}
              </span>
              <button
                onClick={() => handleCopy(rekening, 'rekening')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-sky-500 text-xs font-semibold text-slate-200 hover:text-white transition-colors shrink-0"
              >
                {copiedRekening ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedRekening ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>
          </div>

          {/* Total Pembayaran Card */}
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 space-y-1.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Total yang Harus Dibayar
            </span>
            <div className="flex items-center justify-between gap-3">
              <span className="text-2xl font-black text-emerald-400 tracking-tight">
                {formatRupiah(total_pembayaran)}
              </span>
              <button
                onClick={() => handleCopy(String(total_pembayaran), 'total')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-sky-500 text-xs font-semibold text-slate-200 hover:text-white transition-colors shrink-0"
              >
                {copiedTotal ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTotal ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>
          </div>

          {/* Notice */}
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs leading-relaxed">
            <Clock className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              Setelah melakukan transfer, silakan klik tombol di bawah untuk mengirim bukti transfer ke WhatsApp admin.
              Jika dalam 5 menit Gems belum masuk, silakan infokan ID Transaksi ke Admin.
            </p>
          </div>

          {/* Action WhatsApp Button */}
          <a
            href={wa_link}
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-center gap-3 py-3.5 px-6 rounded-2xl text-base font-bold text-white bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 shadow-xl shadow-emerald-500/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <img 
              src="/img/logowhatsapp.png" 
              alt="WhatsApp" 
              className="w-6 h-6 object-contain"
              onError={(e) => { e.target.src = 'img/logowhatsapp.png'; }}
            />
            <span>Kirim Bukti Pembayaran ke WhatsApp</span>
            <ExternalLink className="w-4 h-4" />
          </a>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950/40 border-t border-slate-800 text-center">
          <button
            onClick={onClose}
            className="text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            Tutup Halaman Ini
          </button>
        </div>

      </div>
    </div>
  );
}

