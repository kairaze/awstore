import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchApi, formatRupiah, getImgUrl } from '../api';
import { 
  UserCheck, 
  Sparkles, 
  CreditCard, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  ShieldCheck,
  Coins
} from 'lucide-react';

const DEFAULT_PRODUCTS = [
  { id: 1, name: 'Growpack - Chest of Gems', image: '0chestogems.jpg', price: 15000, token: 1 },
  { id: 2, name: 'Growpack - Gems Fountain', image: '0gemsfountain.jpg', price: 30000, token: 2 },
  { id: 3, name: "Growpack - It's Raining Gems", image: '0itsrainingems.jpg', price: 55000, token: 4 },
  { id: 4, name: 'Growpack - Gem Bounty', image: '0gembounty.jpg', price: 110000, token: 8 },
  { id: 5, name: 'Growpack - Gem Abundance', image: '0gemabundance.jpg', price: 220000, token: 16 },
  { id: 6, name: 'Royal Growpass Season', image: '0royalgrowpass.jpg', price: 160000, token: 12 },
  { id: 7, name: 'Monthly Subscription', image: '0subscription.jpg', price: 135000, token: 10 },
];

const DEFAULT_METHODS = [
  { id: 1, name: 'QRIS All Payment', logo: 'logoqris.png', rekening: 'Scan QRIS AWSTORE', category: 'QRIS' },
  { id: 2, name: 'BCA Virtual Account', logo: 'logobca.png', rekening: '1234-5678-9012 (AWSTORE)', category: 'Virtual Account' },
  { id: 3, name: 'BRI Virtual Account', logo: 'logobri.png', rekening: '0987-6543-2109 (AWSTORE)', category: 'Virtual Account' },
  { id: 4, name: 'BNI Virtual Account', logo: 'logobni.png', rekening: '1122-3344-5566 (AWSTORE)', category: 'Virtual Account' },
  { id: 5, name: 'Bank Mandiri', logo: 'logomandiri.png', rekening: '1370-0192-8374 (AWSTORE)', category: 'Virtual Account' },
  { id: 6, name: 'DANA', logo: 'logodana.png', rekening: '0821-1369-9744 (AWSTORE)', category: 'E-Wallet' },
  { id: 7, name: 'GoPay', logo: 'logogopay.png', rekening: '0821-1369-9744 (AWSTORE)', category: 'E-Wallet' },
  { id: 8, name: 'OVO', logo: 'logoovo.png', rekening: '0821-1369-9744 (AWSTORE)', category: 'E-Wallet' },
  { id: 9, name: 'ShopeePay', logo: 'logospay.png', rekening: '0821-1369-9744 (AWSTORE)', category: 'E-Wallet' },
];

export default function TopUpSection({ onOpenOrderModal, onOpenAuth }) {
  const { user } = useAuth();

  // State with complete defaults so catalog & payment methods are ALWAYS visible instantly
  const [growid, setGrowid] = useState('');
  const [growidError, setGrowidError] = useState('');
  
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [selectedProduct, setSelectedProduct] = useState(DEFAULT_PRODUCTS[0]);
  
  const [paymentMethods, setPaymentMethods] = useState(DEFAULT_METHODS);
  const [selectedPayment, setSelectedPayment] = useState(DEFAULT_METHODS[0]);
  const [activeCategory, setActiveCategory] = useState('Semua');

  const [loading, setLoading] = useState(false);

  // Load latest products and payment methods from backend API
  useEffect(() => {
    const loadData = async () => {
      try {
        const [prodRes, payRes] = await Promise.all([
          fetchApi('/products.php').catch(() => null),
          fetchApi('/payment_methods.php').catch(() => null)
        ]);

        if (prodRes?.data && prodRes.data.length > 0) {
          setProducts(prodRes.data);
          setSelectedProduct(prodRes.data[0]);
        }
        if (payRes?.data && payRes.data.length > 0) {
          setPaymentMethods(payRes.data);
          setSelectedPayment(payRes.data[0]);
        }
      } catch (err) {
        console.warn("Using default catalog & payment methods:", err);
      }
    };

    loadData();
  }, []);

  // GrowID validation
  const handleGrowidChange = (e) => {
    const val = e.target.value.replace(/[^a-zA-Z0-9_]/g, '');
    setGrowid(val);
    if (val.length > 0 && (val.length < 3 || val.length > 24)) {
      setGrowidError('Panjang GrowID harus 3 - 24 karakter.');
    } else {
      setGrowidError('');
    }
  };

  // Payment method categories
  const categories = ['Semua', 'QRIS', 'Virtual Account', 'E-Wallet'];
  const filteredPaymentMethods = activeCategory === 'Semua' 
    ? paymentMethods 
    : paymentMethods.filter(m => m.category === activeCategory);

  // Price Calculation
  const originalPrice = selectedProduct ? selectedProduct.price : 0;
  const tax = Math.round(originalPrice * 0.11);
  const totalPrice = originalPrice + tax;

  // Handle checkout trigger
  const handleProceedOrder = () => {
    if (!growid.trim() || growid.length < 3) {
      setGrowidError('Silakan masukkan GrowID Anda yang valid (min. 3 karakter).');
      const el = document.getElementById('step-growid');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (!selectedProduct) {
      alert('Silakan pilih salah satu produk top up terlebih dahulu.');
      return;
    }

    if (!selectedPayment) {
      alert('Silakan pilih metode pembayaran.');
      const el = document.getElementById('step-payment');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // If guest, prompt to login
    if (!user) {
      if (confirm('Anda harus login terlebih dahulu untuk melakukan pemesanan. Ingin login sekarang?')) {
        onOpenAuth('login');
      }
      return;
    }

    // Open confirmation modal
    onOpenOrderModal({
      growid: growid.trim(),
      product: selectedProduct,
      paymentMethod: selectedPayment,
      originalPrice,
      tax,
      totalPrice
    });
  };

  return (
    <div className="space-y-8">
      
      {/* STEP 1: MASUKKAN GROWID */}
      <section id="step-growid" className="p-6 md:p-8 rounded-3xl glass-panel border border-sky-500/20 shadow-xl relative overflow-hidden">
        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white font-extrabold text-lg shadow-md shadow-sky-500/30">
            1
          </div>
          <div>
            <h3 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
              <span>Masukkan GrowID</span>
              <UserCheck className="w-5 h-5 text-sky-400" />
            </h3>
            <p className="text-xs text-slate-400">Pastikan GrowID ditulis dengan benar tanpa spasi</p>
          </div>
        </div>

        <div className="max-w-xl">
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            GrowID Akun Anda
          </label>
          <div className="relative">
            <input
              type="text"
              value={growid}
              onChange={handleGrowidChange}
              placeholder="Contoh: Growtopian123"
              maxLength={24}
              className={`w-full px-4 py-3.5 rounded-2xl bg-slate-900/90 border text-white font-medium placeholder-slate-500 focus:outline-none focus:ring-2 transition-all ${
                growidError 
                  ? 'border-rose-500/80 focus:ring-rose-500/40' 
                  : 'border-slate-700 focus:border-sky-500 focus:ring-sky-500/30'
              }`}
            />
            {growid && !growidError && (
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            )}
          </div>

          {growidError ? (
            <p className="flex items-center gap-1.5 mt-2 text-xs text-rose-400 font-medium">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{growidError}</span>
            </p>
          ) : (
            <p className="mt-2 text-xs text-slate-400">
              *Items / Gems akan langsung dikirimkan ke GrowID ini setelah pembayaran diverifikasi.
            </p>
          )}
        </div>
      </section>

      {/* STEP 2: PILIH PRODUK TOP UP */}
      <section id="step-product" className="p-6 md:p-8 rounded-3xl glass-panel border border-sky-500/20 shadow-xl">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white font-extrabold text-lg shadow-md shadow-sky-500/30">
              2
            </div>
            <div>
              <h3 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
                <span>Pilih Paket Gems & Items</span>
                <Sparkles className="w-5 h-5 text-amber-400" />
              </h3>
              <p className="text-xs text-slate-400">Semua produk resmi dan bergaransi 100% aman</p>
            </div>
          </div>

          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-300">
            {products.length} Pilihan Tersedia
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 animate-pulse">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="h-44 rounded-2xl bg-slate-800/60 border border-slate-700/50"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((item) => {
              const isSelected = selectedProduct?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedProduct(item)}
                  className={`group relative flex flex-col justify-between p-4 rounded-2xl cursor-pointer transition-all duration-200 border ${
                    isSelected
                      ? 'bg-sky-500/15 border-sky-400 shadow-xl shadow-sky-500/20 scale-[1.02]'
                      : 'bg-slate-900/60 border-slate-800 hover:border-sky-500/50 hover:bg-slate-800/60'
                  }`}
                >
                  {/* Bonus Token Pill */}
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold">
                      <Coins className="w-3 h-3 text-amber-400" />
                      +{item.token} Token
                    </span>
                    {isSelected && (
                      <span className="text-sky-400">
                        <CheckCircle2 className="w-4 h-4 fill-sky-500/20" />
                      </span>
                    )}
                  </div>

                  {/* Product Image */}
                  <div className="h-24 flex items-center justify-center my-1 overflow-hidden">
                    <img
                      src={getImgUrl(item.image)}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain transform group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => { e.target.src = `img/${item.image}`; }}
                    />
                  </div>

                  {/* Product Title & Price */}
                  <div className="pt-2 text-center border-t border-slate-800/80">
                    <h4 className="text-xs font-bold text-slate-200 line-clamp-1 mb-1">
                      {item.name}
                    </h4>
                    <p className="text-sm font-extrabold text-emerald-400">
                      {formatRupiah(item.price)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* STEP 3: PILIH METODE PEMBAYARAN */}
      <section id="step-payment" className="p-6 md:p-8 rounded-3xl glass-panel border border-sky-500/20 shadow-xl">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white font-extrabold text-lg shadow-md shadow-sky-500/30">
              3
            </div>
            <div>
              <h3 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
                <span>Metode Pembayaran</span>
                <CreditCard className="w-5 h-5 text-sky-400" />
              </h3>
              <p className="text-xs text-slate-400">Pilih channel pembayaran yang paling praktis untuk Anda</p>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-2xl border border-slate-800">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  activeCategory === cat
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Payment Options Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredPaymentMethods.map((method) => {
            const isSelected = selectedPayment?.id === method.id;
            return (
              <div
                key={method.id}
                onClick={() => setSelectedPayment(method)}
                className={`group relative flex flex-col justify-between p-4 rounded-2xl cursor-pointer transition-all duration-200 border ${
                  isSelected
                    ? 'bg-sky-500/15 border-sky-400 shadow-xl shadow-sky-500/20 scale-[1.02]'
                    : 'bg-slate-900/60 border-slate-800 hover:border-sky-500/50 hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {method.category || 'Pembayaran'}
                  </span>
                  {isSelected && (
                    <span className="text-sky-400">
                      <CheckCircle2 className="w-4 h-4 fill-sky-500/20" />
                    </span>
                  )}
                </div>

                <div className="h-14 flex items-center justify-center my-2 bg-white/5 rounded-xl p-2 border border-white/5 group-hover:bg-white/10 transition-colors">
                  <img
                    src={getImgUrl(method.logo)}
                    alt={method.name}
                    className="max-h-full max-w-full object-contain filter drop-shadow-sm"
                    onError={(e) => { e.target.src = `img/${method.logo}`; }}
                  />
                </div>

                <div className="pt-2 text-center border-t border-slate-800/80">
                  <p className="text-xs font-bold text-slate-200 truncate mb-1">
                    {method.name}
                  </p>
                  <p className="text-xs font-semibold text-sky-400">
                    {totalPrice > 0 ? formatRupiah(totalPrice) : 'Rp 0'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* STEP 4: RINGKASAN ORDER & CHECKOUT ACTION BAR */}
      <section className="sticky bottom-4 z-30 p-4 md:p-6 rounded-3xl glass-panel border border-sky-400/40 shadow-2xl shadow-sky-950/80 bg-slate-900/95">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Order Summary Info */}
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-sky-500/20 border border-sky-400/30 items-center justify-center text-sky-400 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-400">Total Pembayaran:</span>
                <span className="text-xs text-slate-400">(Sudah termasuk PPN 11%)</span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-2xl sm:text-3xl font-black text-emerald-400 tracking-tight">
                  {formatRupiah(totalPrice)}
                </span>
                {selectedProduct && (
                  <span className="text-xs text-slate-300 font-semibold bg-slate-800 px-2.5 py-1 rounded-full border border-slate-700">
                    {selectedProduct.name}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="w-full md:w-auto flex items-center gap-3">
            <button
              onClick={handleProceedOrder}
              disabled={!selectedProduct}
              className="w-full md:w-auto flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-bold text-base text-white bg-gradient-to-r from-sky-500 via-sky-400 to-blue-600 hover:from-sky-400 hover:to-blue-500 shadow-xl shadow-sky-500/30 transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>PESAN SEKARANG</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

        </div>
      </section>

    </div>
  );
}

