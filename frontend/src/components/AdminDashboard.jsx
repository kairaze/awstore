import React, { useState, useEffect } from 'react';
import { fetchApi, formatRupiah, getImgUrl } from '../api';
import { 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Gift, 
  DollarSign, 
  Coins, 
  Loader2, 
  ArrowLeft,
  Search,
  RefreshCw,
  Package,
  CreditCard,
  Plus,
  Pencil,
  Trash2,
  Upload,
  ToggleLeft,
  ToggleRight,
  Image as ImageIcon,
  Check
} from 'lucide-react';

export default function AdminDashboard({ onBackToStore }) {
  const [activeTab, setActiveTab] = useState('pending'); // 'pending', 'history', 'products', 'payments', 'redeems'
  const [data, setData] = useState({
    stats: { total_pending: 0, total_success: 0, total_revenue: 0, total_tokens_issued: 0 },
    pending: [],
    history: [],
    redeems: [],
    products: [],
    payment_methods: [],
    available_images: []
  });
  
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Modals state
  const [showProductModal, setShowProductModal] = useState(false);
  const [productForm, setProductForm] = useState({ id: 0, name: '', price: '', token: 1, image: '0chestogems.jpg' });
  const [uploadingImage, setUploadingImage] = useState(false);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({ id: 0, name: '', logo: 'logoqris.png', rekening: '', is_active: true });

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await fetchApi('/admin.php?action=dashboard');
      if (res.success && res.data) {
        setData({
          stats: res.data.stats || { total_pending: 0, total_success: 0, total_revenue: 0, total_tokens_issued: 0 },
          pending: res.data.pending || [],
          history: res.data.history || [],
          redeems: res.data.redeems || [],
          products: res.data.products || [],
          payment_methods: res.data.payment_methods || [],
          available_images: res.data.available_images || []
        });
      }
    } catch (err) {
      console.error("Failed to load admin dashboard:", err);
      setFeedback({ type: 'error', text: err.message || 'Gagal memuat data admin.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // ==========================================
  // TRANSACTION VERIFICATION & REDEEM
  // ==========================================
  const handleVerify = async (transaksi_id, action) => {
    const isApprove = action === 'approve';
    const confirmMsg = isApprove 
      ? `Setujui transaksi ${transaksi_id} dan tambahkan bonus token ke akun pengguna?`
      : `Tolak transaksi ${transaksi_id}?`;

    if (!window.confirm(confirmMsg)) return;

    setProcessingId(transaksi_id);
    try {
      const res = await fetchApi('/admin.php?action=verify_transaction', {
        method: 'POST',
        body: JSON.stringify({ transaksi_id, action })
      });

      if (res.success) {
        setFeedback({ type: 'success', text: res.message });
        loadDashboard();
      } else {
        setFeedback({ type: 'error', text: res.message });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Gagal memproses verifikasi.' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleCompleteRedeem = async (redeem_id) => {
    if (!window.confirm(`Tandai penukaran hadiah #${redeem_id} ini sudah selesai dikirim ke world?`)) return;

    setProcessingId(redeem_id);
    try {
      const res = await fetchApi('/admin.php?action=complete_redeem', {
        method: 'POST',
        body: JSON.stringify({ redeem_id })
      });

      if (res.success) {
        setFeedback({ type: 'success', text: res.message });
        loadDashboard();
      } else {
        setFeedback({ type: 'error', text: res.message });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Gagal mengubah status penukaran.' });
    } finally {
      setProcessingId(null);
    }
  };

  // ==========================================
  // IMAGE UPLOADER
  // ==========================================
  const handleImageUpload = async (e, targetForm) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetchApi('/admin.php?action=upload_image', {
        method: 'POST',
        body: formData
      });

      if (res.success && res.filename) {
        setFeedback({ type: 'success', text: 'Gambar berhasil diupload!' });
        if (targetForm === 'product') {
          setProductForm(prev => ({ ...prev, image: res.filename }));
        } else if (targetForm === 'payment') {
          setPaymentForm(prev => ({ ...prev, logo: res.filename }));
        }
        setData(prev => ({
          ...prev,
          available_images: [...new Set([res.filename, ...prev.available_images])]
        }));
      } else {
        setFeedback({ type: 'error', text: res.message || 'Upload gambar gagal.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Gagal mengunggah gambar.' });
    } finally {
      setUploadingImage(false);
    }
  };

  // ==========================================
  // PRODUCT MANAGEMENT
  // ==========================================
  const handleOpenProductModal = (product = null) => {
    if (product) {
      setProductForm({
        id: product.id,
        name: product.name,
        price: product.price,
        token: product.token,
        image: product.image || (data.available_images[0] || '0chestogems.jpg')
      });
    } else {
      setProductForm({
        id: 0,
        name: '',
        price: '',
        token: 1,
        image: data.available_images[0] || '0chestogems.jpg'
      });
    }
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name || !productForm.price) {
      setFeedback({ type: 'error', text: 'Nama dan harga produk wajib diisi!' });
      return;
    }

    setProcessingId('saving_product');
    try {
      const res = await fetchApi('/admin.php?action=save_product', {
        method: 'POST',
        body: JSON.stringify(productForm)
      });

      if (res.success) {
        setFeedback({ type: 'success', text: res.message });
        setShowProductModal(false);
        loadDashboard();
      } else {
        setFeedback({ type: 'error', text: res.message });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Gagal menyimpan produk.' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Yakin ingin menghapus produk '${name}'? Item ini tidak akan muncul lagi di katalog.`)) return;

    setProcessingId(`delete_prod_${id}`);
    try {
      const res = await fetchApi('/admin.php?action=delete_product', {
        method: 'POST',
        body: JSON.stringify({ id })
      });

      if (res.success) {
        setFeedback({ type: 'success', text: res.message });
        loadDashboard();
      } else {
        setFeedback({ type: 'error', text: res.message });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Gagal menghapus produk.' });
    } finally {
      setProcessingId(null);
    }
  };

  // ==========================================
  // PAYMENT METHOD MANAGEMENT
  // ==========================================
  const handleOpenPaymentModal = (payment = null) => {
    if (payment) {
      setPaymentForm({
        id: payment.id,
        name: payment.name,
        logo: payment.logo || 'logoqris.png',
        rekening: payment.rekening,
        is_active: payment.is_active
      });
    } else {
      setPaymentForm({
        id: 0,
        name: '',
        logo: data.available_images.find(img => img.includes('logo')) || 'logoqris.png',
        rekening: '',
        is_active: true
      });
    }
    setShowPaymentModal(true);
  };

  const handleSavePayment = async (e) => {
    e.preventDefault();
    if (!paymentForm.name || !paymentForm.rekening) {
      setFeedback({ type: 'error', text: 'Nama dan nomor rekening/instruksi pembayaran wajib diisi!' });
      return;
    }

    setProcessingId('saving_payment');
    try {
      const res = await fetchApi('/admin.php?action=save_payment_method', {
        method: 'POST',
        body: JSON.stringify(paymentForm)
      });

      if (res.success) {
        setFeedback({ type: 'success', text: res.message });
        setShowPaymentModal(false);
        loadDashboard();
      } else {
        setFeedback({ type: 'error', text: res.message });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Gagal menyimpan metode pembayaran.' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleTogglePayment = async (id, currentStatus) => {
    const nextStatus = !currentStatus;
    setProcessingId(`toggle_pay_${id}`);
    try {
      const res = await fetchApi('/admin.php?action=toggle_payment_method', {
        method: 'POST',
        body: JSON.stringify({ id, is_active: nextStatus ? 1 : 0 })
      });

      if (res.success) {
        setFeedback({ type: 'success', text: res.message });
        loadDashboard();
      } else {
        setFeedback({ type: 'error', text: res.message });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Gagal mengubah status metode pembayaran.' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleDeletePayment = async (id, name) => {
    if (!window.confirm(`Yakin ingin menghapus metode pembayaran '${name}'?`)) return;

    setProcessingId(`delete_pay_${id}`);
    try {
      const res = await fetchApi('/admin.php?action=delete_payment_method', {
        method: 'POST',
        body: JSON.stringify({ id })
      });

      if (res.success) {
        setFeedback({ type: 'success', text: res.message });
        loadDashboard();
      } else {
        setFeedback({ type: 'error', text: res.message });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Gagal menghapus metode pembayaran.' });
    } finally {
      setProcessingId(null);
    }
  };

  const { stats, pending, history, redeems, products, payment_methods, available_images } = data;

  // Filter Search
  const filteredPending = pending.filter(p => 
    p.transaksi_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.growid?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.username?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredHistory = history.filter(h => 
    h.transaksi_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.growid?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.username?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredRedeems = redeems.filter(r => 
    r.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.nama_world?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.growid_owner?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredProducts = products.filter(p =>
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.price?.toString().includes(searchTerm)
  );

  const filteredPayments = payment_methods.filter(m =>
    m.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.rekening?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl glass-panel border border-amber-500/30 shadow-xl bg-slate-900">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToStore}
            className="p-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors flex items-center gap-1.5"
            title="Kembali ke Toko AWSTORE"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="hidden sm:inline text-xs font-bold">Ke Toko</span>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-white">AWSTORE | Admin Panel</h2>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30">
                PRO
              </span>
            </div>
            <p className="text-xs text-slate-400">Verifikasi pesanan masuk, kelola produk katalog, dan perbarui metode pembayaran</p>
          </div>
        </div>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Feedback Toast Banner */}
      {feedback && (
        <div className={`p-4 rounded-2xl border flex items-center justify-between text-xs font-medium animate-fadeIn ${
          feedback.type === 'success' 
            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300' 
            : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
        }`}>
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white ml-2 text-base font-bold">
            &times;
          </button>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-2xl glass-panel border border-amber-500/30 bg-amber-500/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-amber-300">Menunggu Verifikasi</span>
            <Clock className="w-5 h-5 text-amber-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-white">
            {stats.total_pending}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Perlu tindakan persetujuan</p>
        </div>

        <div className="p-5 rounded-2xl glass-panel border border-emerald-500/30 bg-emerald-500/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-emerald-300">Total Transaksi Sukses</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-white">
            {stats.total_success}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Pesanan berhasil dikirim</p>
        </div>

        <div className="p-5 rounded-2xl glass-panel border border-sky-500/30 bg-sky-500/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-sky-300">Total Omset</span>
            <DollarSign className="w-5 h-5 text-sky-400" />
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-emerald-400">
            {formatRupiah(stats.total_revenue)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Akumulasi pendapatan</p>
        </div>

        <div className="p-5 rounded-2xl glass-panel border border-purple-500/30 bg-purple-500/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-purple-300">Total Produk Aktif</span>
            <Package className="w-5 h-5 text-purple-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-purple-300">
            {products.length}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">{payment_methods.filter(m => m.is_active).length} Metode bayar aktif</p>
        </div>

      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        
        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-900 p-1.5 rounded-2xl border border-slate-800">
          <button
            onClick={() => setActiveTab('pending')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'pending'
                ? 'bg-amber-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Pending ({pending.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'products'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Kelola Produk ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('payments')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'payments'
                ? 'bg-cyan-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Kelola Pembayaran ({payment_methods.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'history'
                ? 'bg-sky-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Riwayat ({history.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('redeems')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'redeems'
                ? 'bg-emerald-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>Redeem ({redeems.length})</span>
          </button>
        </div>

        {/* Action Button & Search */}
        <div className="flex items-center gap-3">
          {activeTab === 'products' && (
            <button
              onClick={() => handleOpenProductModal()}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 transition-all shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Produk</span>
            </button>
          )}

          {activeTab === 'payments' && (
            <button
              onClick={() => handleOpenPaymentModal()}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/30 transition-all shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Metode</span>
            </button>
          )}

          <div className="relative w-full sm:w-64">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari data..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:border-amber-500 focus:outline-none"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          </div>
        </div>

      </div>

      {/* Main Table Content */}
      <div className="rounded-3xl glass-panel border border-slate-800 shadow-xl overflow-hidden bg-slate-900">
        
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            <Loader2 className="w-8 h-8 mx-auto animate-spin mb-3 text-amber-400" />
            <p>Memuat data admin...</p>
          </div>
        ) : activeTab === 'pending' ? (
          filteredPending.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
              <p className="font-semibold text-slate-200">Tidak ada transaksi yang pending!</p>
              <p className="text-xs text-slate-500 mt-1">Semua pesanan sudah berhasil diproses.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="py-4 px-6">ID & Waktu</th>
                    <th className="py-4 px-6">Pengguna</th>
                    <th className="py-4 px-6">GrowID</th>
                    <th className="py-4 px-6">Produk</th>
                    <th className="py-4 px-6">Metode</th>
                    <th className="py-4 px-6">Total Tagihan</th>
                    <th className="py-4 px-6 text-center">Aksi Verifikasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredPending.map((trx) => (
                    <tr key={trx.transaksi_id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-4 px-6">
                        <span className="font-mono text-amber-300 font-bold block">{trx.transaksi_id}</span>
                        <span className="text-[11px] text-slate-400">{trx.tanggal}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-semibold text-white block">{trx.username}</span>
                        <span className="text-[11px] text-slate-400">{trx.user_id}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="bg-sky-500/10 px-2.5 py-1 rounded-full border border-sky-400/20 text-sky-300 font-bold font-mono">
                          {trx.growid}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-semibold text-slate-200">
                        {trx.nama_produk}
                      </td>
                      <td className="py-4 px-6 text-slate-300">
                        {trx.nama_metode}
                      </td>
                      <td className="py-4 px-6 font-bold text-emerald-400 text-sm">
                        {formatRupiah(trx.total_harga)}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleVerify(trx.transaksi_id, 'approve')}
                            disabled={processingId === trx.transaksi_id}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Setujui</span>
                          </button>

                          <button
                            onClick={() => handleVerify(trx.transaksi_id, 'reject')}
                            disabled={processingId === trx.transaksi_id}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500 border border-rose-500/30 text-rose-300 hover:text-white font-bold text-xs transition-all disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Tolak</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : activeTab === 'products' ? (
          /* TAB: KELOLA PRODUK */
          filteredProducts.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              <Package className="w-10 h-10 mx-auto text-purple-400 mb-2" />
              <p className="font-semibold text-slate-200">Belum ada produk yang cocok.</p>
              <button
                onClick={() => handleOpenProductModal()}
                className="mt-4 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-colors"
              >
                + Tambah Produk Pertama
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="py-4 px-6">Produk</th>
                    <th className="py-4 px-6">Nama Paket</th>
                    <th className="py-4 px-6">Harga</th>
                    <th className="py-4 px-6">Bonus Token</th>
                    <th className="py-4 px-6 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-6">
                        <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center p-1">
                          <img 
                            src={getImgUrl(p.image)} 
                            alt={p.name}
                            className="w-full h-full object-contain"
                            onError={(e) => { e.target.src = getImgUrl('0chestogems.jpg'); }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-6">
                        <span className="font-bold text-white block text-sm">{p.name}</span>
                        <span className="text-[11px] text-slate-500 font-mono">ID: #{p.id} | Gambar: {p.image}</span>
                      </td>
                      <td className="py-3 px-6">
                        <span className="font-bold text-emerald-400 text-sm">{formatRupiah(p.price)}</span>
                      </td>
                      <td className="py-3 px-6">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-yellow-500/10 text-yellow-300 font-bold border border-yellow-500/20">
                          <Coins className="w-3.5 h-3.5" />
                          <span>+{p.token} Token</span>
                        </div>
                      </td>
                      <td className="py-3 px-6 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenProductModal(p)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-white border border-slate-700 font-semibold transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                            disabled={processingId === `delete_prod_${p.id}`}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 font-semibold transition-colors disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : activeTab === 'payments' ? (
          /* TAB: KELOLA PEMBAYARAN */
          filteredPayments.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              <CreditCard className="w-10 h-10 mx-auto text-cyan-400 mb-2" />
              <p className="font-semibold text-slate-200">Belum ada metode pembayaran yang cocok.</p>
              <button
                onClick={() => handleOpenPaymentModal()}
                className="mt-4 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition-colors"
              >
                + Tambah Metode Pertama
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="py-4 px-6">Logo</th>
                    <th className="py-4 px-6">Metode</th>
                    <th className="py-4 px-6">Nomor Rekening / Instruksi</th>
                    <th className="py-4 px-6">Kategori</th>
                    <th className="py-4 px-6 text-center">Status</th>
                    <th className="py-4 px-6 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y border-slate-800/80">
                  {filteredPayments.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-6">
                        <div className="w-14 h-9 rounded-lg bg-white/95 p-1 flex items-center justify-center shadow-sm">
                          <img 
                            src={getImgUrl(m.logo)} 
                            alt={m.name}
                            className="max-h-full max-w-full object-contain"
                            onError={(e) => { e.target.src = getImgUrl('logoqris.png'); }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-6">
                        <span className="font-bold text-white block text-sm">{m.name}</span>
                        <span className="text-[11px] text-slate-500 font-mono">ID: #{m.id} | Logo: {m.logo}</span>
                      </td>
                      <td className="py-3 px-6">
                        <span className="font-mono text-slate-300 font-semibold">{m.rekening}</span>
                      </td>
                      <td className="py-3 px-6">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                          {m.category || 'Payment'}
                        </span>
                      </td>
                      <td className="py-3 px-6 text-center">
                        <button
                          onClick={() => handleTogglePayment(m.id, m.is_active)}
                          disabled={processingId === `toggle_pay_${m.id}`}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all border ${
                            m.is_active
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25'
                              : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                          }`}
                        >
                          {m.is_active ? <ToggleRight className="w-4 h-4 text-emerald-400" /> : <ToggleLeft className="w-4 h-4 text-slate-500" />}
                          <span>{m.is_active ? 'Aktif' : 'Nonaktif'}</span>
                        </button>
                      </td>
                      <td className="py-3 px-6 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenPaymentModal(m)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-white border border-slate-700 font-semibold transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleDeletePayment(m.id, m.name)}
                            disabled={processingId === `delete_pay_${m.id}`}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 font-semibold transition-colors disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : activeTab === 'history' ? (
          filteredHistory.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">Belum ada riwayat transaksi.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="py-4 px-6">ID & Waktu</th>
                    <th className="py-4 px-6">User</th>
                    <th className="py-4 px-6">GrowID</th>
                    <th className="py-4 px-6">Produk</th>
                    <th className="py-4 px-6">Total Bayar</th>
                    <th className="py-4 px-6 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredHistory.map((trx) => (
                    <tr key={trx.transaksi_id} className="hover:bg-slate-800/40">
                      <td className="py-4 px-6">
                        <span className="font-mono text-slate-300 font-bold block">{trx.transaksi_id}</span>
                        <span className="text-[11px] text-slate-500">{trx.tanggal}</span>
                      </td>
                      <td className="py-4 px-6 font-semibold text-white">{trx.username}</td>
                      <td className="py-4 px-6 font-mono text-sky-400">{trx.growid}</td>
                      <td className="py-4 px-6 text-slate-300">{trx.nama_produk}</td>
                      <td className="py-4 px-6 font-bold text-slate-200">{formatRupiah(trx.total_harga)}</td>
                      <td className="py-4 px-6 text-center">
                        <span className={`px-2.5 py-1 rounded-full font-bold text-xs ${
                          trx.status === 'berhasil' 
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' 
                            : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                        }`}>
                          {trx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          filteredRedeems.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">Belum ada data penukaran hadiah.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="py-4 px-6">ID & Waktu</th>
                    <th className="py-4 px-6">User</th>
                    <th className="py-4 px-6">Hadiah</th>
                    <th className="py-4 px-6">World (Donation Box)</th>
                    <th className="py-4 px-6">GrowID Owner</th>
                    <th className="py-4 px-6 text-center">Status & Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredRedeems.map((red) => (
                    <tr key={red.redeem_id} className="hover:bg-slate-800/40">
                      <td className="py-4 px-6">
                        <span className="font-mono text-amber-300 font-bold block">#{red.redeem_id}</span>
                        <span className="text-[11px] text-slate-500">{red.tanggal_redeem}</span>
                      </td>
                      <td className="py-4 px-6 font-semibold text-white">{red.username}</td>
                      <td className="py-4 px-6 font-bold text-amber-400">{red.nama_hadiah}</td>
                      <td className="py-4 px-6 font-mono text-sky-400 font-bold">{red.nama_world || '-'}</td>
                      <td className="py-4 px-6 font-mono text-slate-300">{red.growid_owner || '-'}</td>
                      <td className="py-4 px-6 text-center">
                        {red.status === 'selesai' ? (
                          <span className="px-2.5 py-1 rounded-full font-bold text-xs bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            Selesai Dikirim
                          </span>
                        ) : (
                          <button
                            onClick={() => handleCompleteRedeem(red.redeem_id)}
                            disabled={processingId === red.redeem_id}
                            className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
                          >
                            Tandai Selesai
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

      </div>

      {/* ==========================================
          MODAL: TAMBAH / EDIT PRODUK
         ========================================== */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-slate-900 border border-purple-500/40 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg font-bold text-white">
                  {productForm.id ? 'Edit Produk' : 'Tambah Produk Baru'}
                </h3>
              </div>
              <button 
                onClick={() => setShowProductModal(false)}
                className="text-slate-400 hover:text-white text-xl font-bold p-1"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Nama Produk</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="Contoh: Growpack - Gem Abundance"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-purple-500 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Harga (Rp)</label>
                  <input
                    type="number"
                    min="1000"
                    step="1000"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    placeholder="Contoh: 55000"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-purple-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Bonus Token Loyalty</label>
                  <input
                    type="number"
                    min="0"
                    value={productForm.token}
                    onChange={(e) => setProductForm({ ...productForm, token: e.target.value })}
                    placeholder="Contoh: 4"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-purple-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              {/* Image selector & uploader */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Pilih atau Unggah Gambar</label>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-14 h-14 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden p-1 flex items-center justify-center shrink-0">
                    <img
                      src={getImgUrl(productForm.image)}
                      alt="Preview"
                      className="w-full h-full object-contain"
                      onError={(e) => { e.target.src = getImgUrl('0chestogems.jpg'); }}
                    />
                  </div>

                  <div className="flex-1 space-y-2">
                    <select
                      value={productForm.image}
                      onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-purple-500 focus:outline-none"
                    >
                      {available_images.map((img) => (
                        <option key={img} value={img}>{img}</option>
                      ))}
                    </select>

                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-purple-300 text-xs font-semibold cursor-pointer border border-purple-500/20 transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingImage ? 'Mengunggah...' : 'Upload Gambar Baru (.jpg / .png)'}</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={(e) => handleImageUpload(e, 'product')}
                        disabled={uploadingImage}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={processingId === 'saving_product'}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg shadow-purple-600/30 flex items-center gap-1.5 disabled:opacity-50"
                >
                  {processingId === 'saving_product' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{productForm.id ? 'Simpan Perubahan' : 'Tambahkan Produk'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          MODAL: TAMBAH / EDIT METODE PEMBAYARAN
         ========================================== */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-slate-900 border border-cyan-500/40 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-bold text-white">
                  {paymentForm.id ? 'Edit Metode Pembayaran' : 'Tambah Metode Pembayaran'}
                </h3>
              </div>
              <button 
                onClick={() => setShowPaymentModal(false)}
                className="text-slate-400 hover:text-white text-xl font-bold p-1"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSavePayment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Nama Metode Pembayaran</label>
                <input
                  type="text"
                  value={paymentForm.name}
                  onChange={(e) => setPaymentForm({ ...paymentForm, name: e.target.value })}
                  placeholder="Contoh: Bank BCA / DANA / QRIS All Payment"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Nomor Rekening / Instruksi Transfer</label>
                <input
                  type="text"
                  value={paymentForm.rekening}
                  onChange={(e) => setPaymentForm({ ...paymentForm, rekening: e.target.value })}
                  placeholder="Contoh: 1234-5678-9012 (AWSTORE) atau Scan QRIS"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 focus:outline-none"
                  required
                />
              </div>

              {/* Logo selector & uploader */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Logo Pembayaran</label>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-16 h-10 rounded-lg bg-white/95 p-1 flex items-center justify-center shrink-0 border border-slate-700">
                    <img
                      src={getImgUrl(paymentForm.logo)}
                      alt="Logo Preview"
                      className="max-h-full max-w-full object-contain"
                      onError={(e) => { e.target.src = getImgUrl('logoqris.png'); }}
                    />
                  </div>

                  <div className="flex-1 space-y-2">
                    <select
                      value={paymentForm.logo}
                      onChange={(e) => setPaymentForm({ ...paymentForm, logo: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 focus:outline-none"
                    >
                      {available_images.map((img) => (
                        <option key={img} value={img}>{img}</option>
                      ))}
                    </select>

                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold cursor-pointer border border-cyan-500/20 transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingImage ? 'Mengunggah...' : 'Upload Logo Baru (.png / .jpg)'}</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={(e) => handleImageUpload(e, 'payment')}
                        disabled={uploadingImage}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Status Aktif */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="payment_active"
                  checked={paymentForm.is_active}
                  onChange={(e) => setPaymentForm({ ...paymentForm, is_active: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-700 text-cyan-500 focus:ring-0 bg-slate-950"
                />
                <label htmlFor="payment_active" className="text-xs font-semibold text-slate-300 cursor-pointer">
                  Aktifkan metode ini (Tampilkan langsung di halaman pilihan bayar pelanggan)
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={processingId === 'saving_payment'}
                  className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-lg shadow-cyan-600/30 flex items-center gap-1.5 disabled:opacity-50"
                >
                  {processingId === 'saving_payment' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{paymentForm.id ? 'Simpan Perubahan' : 'Tambahkan Metode'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
