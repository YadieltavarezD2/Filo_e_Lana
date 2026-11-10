import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Product,
  ProductCategory,
  CartItem,
  Order,
  OrderStatus,
  DeliveryType,
  PaymentMethod,
  OrderTimelineEvent
} from '../types';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS
} from '../data/seedData';
import { formatCurrencyRD } from '../utils/formatCurrency';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextType {
  // Navigation
  currentView: string;
  setCurrentView: (view: string) => void;

  // Products
  products: Product[];
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, variantId: string, quantity: number) => boolean;
  updateCartQuantity: (variantId: string, quantity: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  cartTotal: number;
  cartCount: number;

  // Orders & Tracking
  orders: Order[];
  createOrder: (orderData: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    deliveryType: DeliveryType;
    shippingAddress?: {
      street: string;
      city: string;
      sector?: string;
      postalCode?: string;
      notes?: string;
    };
    paymentMethod: PaymentMethod;
    paymentReference?: string;
    customerNotes?: string;
  }) => Order | null;
  getOrderById: (orderId: string) => Order | undefined;

  // Search & Filter
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: ProductCategory | 'todas';
  setSelectedCategory: (cat: ProductCategory | 'todas') => void;

  // Feedback & Checkout
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  removeToast: (id: string) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // LocalStorage initialization with safety fallback
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('filo_products_dop');
      return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem('filo_orders_dop');
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('filo_cart_dop');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // UI States
  const [currentView, setCurrentView] = useState<string>('catalogo');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'todas'>('todas');
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Persist states
  useEffect(() => {
    localStorage.setItem('filo_products_dop', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('filo_orders_dop', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('filo_cart_dop', JSON.stringify(cart));
  }, [cart]);

  // Toast Helper
  const showToast = (message: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Stock update helper
  const deductStock = (productId: string, variantId: string, quantityDeducted: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          const updatedVariants = p.variants.map((v) => {
            if (v.id === variantId) {
              return { ...v, stock: Math.max(0, v.stock - quantityDeducted) };
            }
            return v;
          });
          return { ...p, variants: updatedVariants };
        }
        return p;
      })
    );
  };

  // Cart Management
  const addToCart = (product: Product, variantId: string, quantity: number): boolean => {
    const variant = product.variants.find((v) => v.id === variantId);
    if (!variant) return false;

    if (variant.stock < quantity) {
      showToast(`Lo sentimos, solo quedan ${variant.stock} unidades de este tono.`, 'warning');
      return false;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.variantId === variantId);
      if (existing) {
        const nextQty = existing.quantity + quantity;
        if (nextQty > variant.stock) {
          showToast(`No puedes superar el stock disponible (${variant.stock} uds).`, 'warning');
          return prev;
        }
        return prev.map((item) =>
          item.variantId === variantId ? { ...item, quantity: nextQty } : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId: variant.id,
          productName: product.name,
          variantColorName: variant.colorName,
          unitPrice: product.price,
          quantity,
          maxStock: variant.stock,
          image: product.primaryImage,
          brand: product.brand
        }
      ];
    });

    showToast(`Añadido: "${product.name} - ${variant.colorName}" (${quantity} uds).`, 'success');
    setIsCartOpen(true);
    return true;
  };

  const updateCartQuantity = (variantId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(variantId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.variantId === variantId) {
          const finalQty = Math.min(quantity, item.maxStock);
          return { ...item, quantity: finalQty };
        }
        return item;
      })
    );
  };

  const removeFromCart = (variantId: string) => {
    setCart((prev) => prev.filter((item) => item.variantId !== variantId));
    showToast('Artículo retirado de la cesta.', 'info');
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Orders Management
  const createOrder = (orderData: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    deliveryType: DeliveryType;
    shippingAddress?: {
      street: string;
      city: string;
      sector?: string;
      postalCode?: string;
      notes?: string;
    };
    paymentMethod: PaymentMethod;
    paymentReference?: string;
    customerNotes?: string;
  }): Order | null => {
    if (cart.length === 0) {
      showToast('Tu cesta de compra está vacía.', 'error');
      return null;
    }

    // Verify stock
    for (const item of cart) {
      const prod = products.find((p) => p.id === item.productId);
      const variant = prod?.variants.find((v) => v.id === item.variantId);
      if (!variant || variant.stock < item.quantity) {
        showToast(`Stock insuficiente para "${item.productName} (${item.variantColorName})".`, 'error');
        return null;
      }
    }

    const orderNumber = 'FILO-' + Math.floor(1000 + Math.random() * 9000);
    // Costo de envío nacional estándar en República Dominicana (ej. Metro Pac / Caribe Tour / Mensajería: RD$ 250.00)
    const shippingFee = orderData.deliveryType === 'envio_nacional' ? 250.00 : 0;
    const total = cartTotal + shippingFee;

    const newOrder: Order = {
      id: orderNumber,
      customerName: orderData.customerName,
      customerEmail: orderData.customerEmail,
      customerPhone: orderData.customerPhone,
      deliveryType: orderData.deliveryType,
      shippingAddress: orderData.shippingAddress,
      paymentMethod: orderData.paymentMethod,
      paymentReference: orderData.paymentReference,
      items: [...cart],
      subtotal: cartTotal,
      shippingFee,
      total,
      status: 'pendiente',
      createdAt: new Date().toISOString(),
      customerNotes: orderData.customerNotes,
      timeline: [
        {
          status: 'pendiente',
          timestamp: new Date().toISOString(),
          note: `Pedido registrado con modalidad: ${orderData.deliveryType === 'retiro_tienda' ? 'Retiro en Tienda' : 'Envío a domicilio'}.`
        }
      ]
    };

    // Deduct stock
    cart.forEach((item) => {
      deductStock(item.productId, item.variantId, item.quantity);
    });

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    showToast(`¡Pedido #${orderNumber} recibido! Total: ${formatCurrencyRD(total)}`, 'success');
    return newOrder;
  };

  const getOrderById = (orderId: string) => {
    const cleanId = orderId.trim().toUpperCase();
    return orders.find(
      (o) =>
        o.id.toUpperCase() === cleanId ||
        o.customerPhone.includes(cleanId) ||
        o.customerEmail.toLowerCase() === cleanId.toLowerCase()
    );
  };

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        products,
        selectedProduct,
        setSelectedProduct,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        cartTotal,
        cartCount,
        orders,
        createOrder,
        getOrderById,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        toasts,
        showToast,
        removeToast,
        isCheckoutOpen,
        setIsCheckoutOpen
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
