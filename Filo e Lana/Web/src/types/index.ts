export type ProductCategory =
  | 'hilos-lanas'
  | 'herramientas'
  | 'accesorios'
  | 'patrones'
  | 'kits-amigurumi';

export interface ProductVariant {
  id: string;
  colorName: string;
  hexColor: string;
  stock: number;
  minStockAlert: number;
  sku: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: ProductCategory;
  brand: string;
  price: number; // En Pesos Dominicanos (RD$)
  originalPrice?: number; // En Pesos Dominicanos (RD$)
  rating: number;
  reviewsCount: number;
  isFeatured?: boolean;
  isActive: boolean;
  minStockThreshold: number;
  specs: {
    material: string;
    weightGrams?: number;
    lengthMeters?: number;
    needleSize?: string;
    hookSize?: string;
    difficulty?: 'Principiante' | 'Intermedio' | 'Avanzado';
  };
  variants: ProductVariant[];
  primaryImage: string;
  galleryImages?: string[];
  createdAt: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  productName: string;
  variantColorName: string;
  unitPrice: number; // En Pesos Dominicanos (RD$)
  quantity: number;
  maxStock: number;
  image: string;
  brand: string;
}

export type OrderStatus =
  | 'pendiente'
  | 'confirmado'
  | 'en_preparacion'
  | 'listo_retiro'
  | 'enviado'
  | 'entregado'
  | 'cancelado';

export type PaymentMethod =
  | 'transferencia'
  | 'pago_movil'
  | 'efectivo_tienda'
  | 'tarjeta';

export type DeliveryType = 'retiro_tienda' | 'envio_nacional';

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface Order {
  id: string;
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
  items: CartItem[];
  subtotal: number; // En Pesos Dominicanos (RD$)
  shippingFee: number; // En Pesos Dominicanos (RD$)
  total: number; // En Pesos Dominicanos (RD$)
  status: OrderStatus;
  createdAt: string;
  customerNotes?: string;
  timeline: OrderTimelineEvent[];
}
