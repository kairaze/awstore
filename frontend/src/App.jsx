import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import TopUpSection from './components/TopUpSection';
import OrderModal from './components/OrderModal';
import PaymentInstructionModal from './components/PaymentInstructionModal';
import RedeemModal from './components/RedeemModal';
import AuthModal from './components/AuthModal';
import HistoryView from './components/HistoryView';
import AboutView from './components/AboutView';
import AdminDashboard from './components/AdminDashboard';
import Footer from './components/Footer';

function MainLayout() {
  const { user } = useAuth();
  const [activeView, setActiveView] = useState('store'); // 'store', 'about', 'history', 'admin'
  
  // Modals state
  const [orderModalData, setOrderModalData] = useState(null);
  const [instructionData, setInstructionData] = useState(null);
  const [authModalConfig, setAuthModalConfig] = useState(null); // { mode: 'login' | 'register' } or null
  const [redeemModalOpen, setRedeemModalOpen] = useState(false);

  // Success handler from OrderModal
  const handleOrderCreated = (order) => {
    setOrderModalData(null);
    setInstructionData(order);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b1329] text-slate-100">
      
      {/* Navigation */}
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenAuth={(mode) => setAuthModalConfig({ mode })}
        onOpenRedeem={() => {
          if (!user) {
            setAuthModalConfig({ mode: 'login' });
          } else {
            setRedeemModalOpen(true);
          }
        }}
      />

      {/* Main View Router */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        
        {activeView === 'store' && (
          <div className="space-y-6">
            <HeroBanner />
            <TopUpSection
              onOpenOrderModal={(data) => setOrderModalData(data)}
              onOpenAuth={(mode) => setAuthModalConfig({ mode })}
            />
          </div>
        )}

        {activeView === 'about' && (
          <AboutView onBackToStore={() => setActiveView('store')} />
        )}

        {activeView === 'history' && (
          <HistoryView onBackToStore={() => setActiveView('store')} />
        )}

        {activeView === 'admin' && (
          user?.role === 'admin' ? (
            <AdminDashboard onBackToStore={() => setActiveView('store')} />
          ) : (
            <div className="p-12 text-center text-slate-400">
              <p>Akses Terlarang. Halaman ini hanya untuk Administrator.</p>
              <button
                onClick={() => setActiveView('store')}
                className="mt-4 px-4 py-2 rounded-xl bg-sky-500 text-white text-xs font-bold"
              >
                Kembali ke Toko
              </button>
            </div>
          )
        )}

      </main>

      {/* Footer */}
      <Footer onNavigate={(view) => setActiveView(view)} />

      {/* Modals */}
      {orderModalData && (
        <OrderModal
          orderData={orderModalData}
          onClose={() => setOrderModalData(null)}
          onSuccess={handleOrderCreated}
        />
      )}

      {instructionData && (
        <PaymentInstructionModal
          orderDetails={instructionData}
          onClose={() => setInstructionData(null)}
        />
      )}

      {authModalConfig && (
        <AuthModal
          initialMode={authModalConfig.mode}
          onClose={() => setAuthModalConfig(null)}
        />
      )}

      {redeemModalOpen && (
        <RedeemModal
          onClose={() => setRedeemModalOpen(false)}
        />
      )}

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainLayout />
    </AuthProvider>
  );
}

