import React, { useState, useEffect } from 'react';
import { fetchApi, formatRupiah } from '../api';
import { 
  History, 
  Gift, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ArrowLeft, 
  Search,
  ExternalLink,
  ShieldCheck,
  Coins
} from 'lucide-react';

export default function HistoryView({ onBackToStore }) {
  const [activeTab, setActiveTab] = useState('transactions'); // 'transactions' or 'redeems'
  const [transactions, setTransactions] = useState([]);
  const [redeems, setRedeems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const loadHistory = async () => {
    setLoading(true);
    try {
      const res = await fetchApi('/history.php');
      if (res.success && res.data) {
        setTransactions(res.data.transactions || []);
        setRedeems(res.data.redeems || []);
      }
    } catch (err) {
      console.error("Failed to load history:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'berhasil':
      case 'selesai':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Selesai / Berhasil</span>
          </span>
        );
      case 'pending':
      case 'diproses':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 border border-amber-500/30 text-amber-300">
            <Clock className="w-3.5 h-3.5 animate-spin" />
            <span>Menunggu Verifikasi</span>
          </span>
        );
      case 'gagal':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/15 border border-rose-500/30 text-rose-400">
            <XCircle className="w-3.5 h-3.5" />
            <span>Gagal / Ditolak</span>
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-400">
            {status}
          </span>
        );
    }
  };

  const filteredTransactions = transactions.filter(t => 
    t.transaksi_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.growid?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.nama_produk?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredRedeems = redeems.filter(r => 
    r.nama_hadiah?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.nama_world?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.growid_owner?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Top Bar Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl glass-panel border border-sky-500/20 shadow-xl">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToStore}
            className="p-2.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <span>Riwayat Aktivitas Anda</span>
              <History className="w-6 h-6 text-sky-400" />
            </h2>
            <p className="text-xs text-slate-400">Pantau status pesanan top up dan penukaran token Anda</p>
          </div>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('transactions')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'transactions'
                ? 'bg-sky-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Pembelian ({transactions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('redeems')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'redeems'
                ? 'bg-amber-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>Tukar Hadiah ({redeems.length})</span>
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Cari transaksi ID, produk, atau world..."
          className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-slate-900/80 border border-slate-800 text-white text-xs font-medium focus:border-sky-500 focus:outline-none"
        />
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
      </div>

      {/* Table Content */}
      <div className="rounded-3xl glass-panel border border-sky-500/20 shadow-xl overflow-hidden">
        
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            <Clock className="w-8 h-8 mx-auto animate-spin mb-3 text-sky-400" />
            <p>Memuat riwayat transaksi...</p>
          </div>
        ) : activeTab === 'transactions' ? (
          filteredTransactions.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm space-y-3">
              <History className="w-10 h-10 mx-auto text-slate-600" />
              <p>Belum ada riwayat pembelian ditemukan.</p>
              <button
                onClick={onBackToStore}
                className="px-4 py-2 rounded-xl bg-sky-500 text-white text-xs font-bold hover:bg-sky-400 transition-colors"
              >
                Mulai Belanja Sekarang
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/40 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="py-4 px-6">Tanggal & ID</th>
                    <th className="py-4 px-6">Produk</th>
                    <th className="py-4 px-6">GrowID</th>
                    <th className="py-4 px-6">Metode</th>
                    <th className="py-4 px-6">Total Bayar</th>
                    <th className="py-4 px-6">Token</th>
                    <th className="py-4 px-6 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredTransactions.map((trx) => (
                    <tr key={trx.transaksi_id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-4 px-6">
                        <p className="font-mono text-slate-200 font-bold">{trx.transaksi_id}</p>
                        <p className="text-[11px] text-slate-400">{trx.tanggal}</p>
                      </td>
                      <td className="py-4 px-6 font-semibold text-white">
                        {trx.nama_produk}
                      </td>
                      <td className="py-4 px-6">
                        <span className="bg-sky-500/10 px-2.5 py-1 rounded-full border border-sky-400/20 text-sky-300 font-bold font-mono">
                          {trx.growid}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-300">
                        {trx.nama_metode}
                      </td>
                      <td className="py-4 px-6 font-bold text-emerald-400">
                        {formatRupiah(trx.total_harga)}
                      </td>
                      <td className="py-4 px-6 text-amber-300 font-bold">
                        +{trx.token_didapat}
                      </td>
                      <td className="py-4 px-6 text-center">
                        {getStatusBadge(trx.status)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          filteredRedeems.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm space-y-3">
              <Gift className="w-10 h-10 mx-auto text-slate-600" />
              <p>Belum ada riwayat penukaran hadiah.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/40 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="py-4 px-6">Tanggal & ID</th>
                    <th className="py-4 px-6">Hadiah</th>
                    <th className="py-4 px-6">Token Dipakai</th>
                    <th className="py-4 px-6">Nama World</th>
                    <th className="py-4 px-6">GrowID Owner</th>
                    <th className="py-4 px-6 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredRedeems.map((red) => (
                    <tr key={red.redeem_id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-4 px-6">
                        <p className="font-mono text-slate-200 font-bold">#{red.redeem_id}</p>
                        <p className="text-[11px] text-slate-400">{red.tanggal_redeem}</p>
                      </td>
                      <td className="py-4 px-6 font-bold text-amber-300">
                        {red.nama_hadiah}
                      </td>
                      <td className="py-4 px-6 font-bold text-slate-300">
                        {red.token_yang_dipakai} Token
                      </td>
                      <td className="py-4 px-6 font-mono text-sky-400 font-bold">
                        {red.nama_world}
                      </td>
                      <td className="py-4 px-6 font-mono text-slate-300">
                        {red.growid_owner}
                      </td>
                      <td className="py-4 px-6 text-center">
                        {getStatusBadge(red.status)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

      </div>

    </div>
  );
}

