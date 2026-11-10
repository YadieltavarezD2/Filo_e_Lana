import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Catalog } from './components/Catalog';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderTracker } from './components/OrderTracker';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';

const MainLayout: React.FC = () => {
  const { currentView, selectedProduct, setSelectedProduct } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FBFC] text-[#1E2C3A]">
      {/* Top Banner de Descarga Inmediata */}
      <aside aria-label="Descargar archivos del proyecto" className="bg-[#1E2C3A] text-white py-2.5 px-4 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-center sm:text-left">
            <span className="inline-block w-2 h-2 rounded-full bg-[#E58B82] animate-pulse"></span>
            <span>
              <strong>Archivos listos para descargar:</strong> Paquete completo autónomo en <strong>HTML5, CSS3 y JavaScript</strong> con el logo e imágenes locales.
            </span>
          </div>
          <a
            href="/filoconnect-html-css-js.zip"
            download="filoconnect-html-css-js.zip"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#E58B82] hover:bg-[#D46E65] text-white font-semibold rounded-md transition-all shadow-xs shrink-0 cursor-pointer text-xs"
          >
            <span>↓ Descargar ZIP (3.8 MB)</span>
          </a>
        </div>
      </aside>

      {/* Top Bar Navigation */}
      <Header />

      {/* Main Content Area: Tienda de Compra y Seguimiento */}
      <main className="flex-1">
        {currentView === 'seguimiento' ? (
          <OrderTracker />
        ) : (
          <>
            <Hero />
            <Catalog />
          </>
        )}
      </main>

      {/* Modales y Cajón de Compra */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      <CartDrawer />
      <CheckoutModal />
      <ToastContainer />

      {/* Pie de página */}
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
