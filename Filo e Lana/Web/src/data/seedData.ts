import { Product, Order } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-merino-aurora',
    name: 'Lana Merino Orgánica Aurora',
    slug: 'lana-merino-organica-aurora',
    description: 'Lana merino 100% virgen hilada en torsión suave, extra suave al tacto y sin irritación. Ideal para suéteres, cuellos, mantas térmicas y prendas de vestir de alta durabilidad.',
    category: 'hilos-lanas',
    brand: 'Filo e Lana Selección',
    price: 520.00,
    originalPrice: 590.00,
    rating: 4.9,
    reviewsCount: 38,
    isFeatured: true,
    isActive: true,
    minStockThreshold: 10,
    primaryImage: '/assets/images/product_merino_wool_skeins_1792520827494.jpg',
    specs: {
      material: '100% Lana Merino Virgen',
      weightGrams: 100,
      lengthMeters: 210,
      needleSize: '4.5 - 5.5 mm',
      hookSize: '5.0 mm'
    },
    variants: [
      { id: 'var-mer-terra', colorName: 'Coral Salmón Logo', hexColor: '#E58B82', stock: 18, minStockAlert: 5, sku: 'LMO-SAL-01' },
      { id: 'var-mer-denim', colorName: 'Azul Pizarra Filo', hexColor: '#5B83A8', stock: 16, minStockAlert: 5, sku: 'LMO-BLU-02' },
      { id: 'var-mer-sky', colorName: 'Celeste Pastel Suave', hexColor: '#A3CEE8', stock: 14, minStockAlert: 5, sku: 'LMO-SKY-03' },
      { id: 'var-mer-linen', colorName: 'Crudo Avena Natural', hexColor: '#E9E4DB', stock: 8, minStockAlert: 6, sku: 'LMO-LIN-04' },
      { id: 'var-mer-must', colorName: 'Mostaza Cálido', hexColor: '#D8A038', stock: 12, minStockAlert: 5, sku: 'LMO-MUS-05' }
    ],
    createdAt: '2026-01-10T10:00:00Z'
  },
  {
    id: 'prod-kit-fox',
    name: 'Kit Completo Amigurumi: Zorro Rústico del Bosque',
    slug: 'kit-amigurumi-zorro-rustico',
    description: 'Kit para principiantes y nivel medio con todo lo indispensable: 2 ovillos de algodón peinado, ganchillo ergonómico de bambú 3.0mm, ojitos de seguridad, aguja lanera, marcadores de puntos y guía ilustrada paso a paso.',
    category: 'kits-amigurumi',
    brand: 'Filo e Lana Kits',
    price: 1450.00,
    originalPrice: 1650.00,
    rating: 5.0,
    reviewsCount: 42,
    isFeatured: true,
    isActive: true,
    minStockThreshold: 5,
    primaryImage: '/assets/images/product_amigurumi_fox_kit_1792520844961.jpg',
    specs: {
      material: 'Algodón peinado mercerizado + fibra hueca siliconada',
      weightGrams: 280,
      hookSize: '3.0 mm (incluido)',
      difficulty: 'Principiante'
    },
    variants: [
      { id: 'var-kit-fox-org', colorName: 'Edición Otoñal (Naranja y Crema)', hexColor: '#E58B82', stock: 9, minStockAlert: 3, sku: 'KIT-FOX-AUT' },
      { id: 'var-kit-fox-snow', colorName: 'Edición Invernal (Zorro Ártico)', hexColor: '#A3CEE8', stock: 5, minStockAlert: 3, sku: 'KIT-FOX-ICE' }
    ],
    createdAt: '2026-02-01T12:00:00Z'
  },
  {
    id: 'prod-cotton-safran',
    name: 'Algodón Peinado Egipcio Drops Safran',
    slug: 'algodon-drops-safran-50g',
    description: 'Hilado de fibra larga 100% algodón egipcio peinado. Suave, fresco y con brillo sutil, ideal para prendas de entretiempo, ropa de bebé y accesorios de amigurumi con alta definición de punto.',
    category: 'hilos-lanas',
    brand: 'Drops Design',
    price: 195.00,
    rating: 4.8,
    reviewsCount: 64,
    isFeatured: true,
    isActive: true,
    minStockThreshold: 15,
    primaryImage: '/assets/images/product_merino_wool_skeins_1792520827494.jpg',
    specs: {
      material: '100% Algodón Egipcio',
      weightGrams: 50,
      lengthMeters: 160,
      needleSize: '3.0 mm',
      hookSize: '2.5 - 3.0 mm'
    },
    variants: [
      { id: 'var-saf-coral', colorName: 'Coral Rosa Logo', hexColor: '#E58B82', stock: 26, minStockAlert: 8, sku: 'DRP-SAF-14' },
      { id: 'var-saf-sky', colorName: 'Celeste Filo', hexColor: '#A3CEE8', stock: 22, minStockAlert: 8, sku: 'DRP-SAF-22' },
      { id: 'var-saf-denim', colorName: 'Azul Pizarra', hexColor: '#5B83A8', stock: 18, minStockAlert: 8, sku: 'DRP-SAF-09' },
      { id: 'var-saf-white', colorName: 'Blanco Puro', hexColor: '#FFFFFF', stock: 30, minStockAlert: 10, sku: 'DRP-SAF-01' }
    ],
    createdAt: '2026-01-15T09:30:00Z'
  },
  {
    id: 'prod-crochet-set-clover',
    name: 'Set de Ganchillos Ergonómicos Soft Touch',
    slug: 'set-ganchillos-ergonomicos-soft-touch',
    description: 'Estuche de 8 ganchillos ergonómicos de aluminio con mango anatómico antideslizante (2.0mm a 6.0mm). Diseñados para largas jornadas de tejido sin fatiga en la mano ni en la muñeca.',
    category: 'herramientas',
    brand: 'Clover & Filo',
    price: 2250.00,
    originalPrice: 2600.00,
    rating: 4.95,
    reviewsCount: 51,
    isFeatured: false,
    isActive: true,
    minStockThreshold: 4,
    primaryImage: '/assets/images/hero_yarn_craft_store_1792520811886.jpg',
    specs: {
      material: 'Aluminio pulido + Mango de elastómero soft-grip',
      weightGrams: 160,
      hookSize: '2.0 - 6.0 mm (8 piezas)'
    },
    variants: [
      { id: 'var-clov-gold', colorName: 'Edición Mango Ámbar Dorado', hexColor: '#D8A038', stock: 7, minStockAlert: 3, sku: 'CLV-SET-8G' }
    ],
    createdAt: '2026-01-20T14:15:00Z'
  },
  {
    id: 'prod-alpaca-malabrigo',
    name: 'Malabrigo Silkpaca (Baby Alpaca & Seda Natural)',
    slug: 'malabrigo-silkpaca-lace',
    description: 'Lujosa mezcla hilada a mano de 70% baby alpaca y 30% seda morera teñida artesanalmente por madejas. Brillo elegante y caída sedosa inigualable para chales y prendas finas.',
    category: 'hilos-lanas',
    brand: 'Malabrigo',
    price: 850.00,
    rating: 5.0,
    reviewsCount: 29,
    isFeatured: true,
    isActive: true,
    minStockThreshold: 6,
    primaryImage: '/assets/images/product_merino_wool_skeins_1792520827494.jpg',
    specs: {
      material: '70% Baby Alpaca, 30% Seda Morera',
      weightGrams: 50,
      lengthMeters: 385,
      needleSize: '3.25 - 5.0 mm',
      hookSize: '3.5 mm'
    },
    variants: [
      { id: 'var-sil-blue', colorName: 'Pizarra Suave', hexColor: '#5B83A8', stock: 11, minStockAlert: 4, sku: 'MAL-SPK-850' },
      { id: 'var-sil-rose', colorName: 'Rosa Coral Artesanal', hexColor: '#E58B82', stock: 7, minStockAlert: 4, sku: 'MAL-SPK-842' }
    ],
    createdAt: '2026-02-05T16:00:00Z'
  },
  {
    id: 'prod-kit-succulents',
    name: 'Kit Amigurumi: Trío de Suculentas Botánicas',
    slug: 'kit-amigurumi-suculentas-botanicas',
    description: 'Set completo para tejer 3 macetitas de suculentas tejidas a ganchillo. Incluye ovillos en verde oliva, azul suave y terracota, 3 mini tiestos de barro cocido reales y relleno.',
    category: 'kits-amigurumi',
    brand: 'Filo e Lana Kits',
    price: 1295.00,
    rating: 4.85,
    reviewsCount: 27,
    isFeatured: false,
    isActive: true,
    minStockThreshold: 5,
    primaryImage: '/assets/images/product_amigurumi_fox_kit_1792520844961.jpg',
    specs: {
      material: 'Algodón rústico 100% + mini macetas de barro',
      weightGrams: 220,
      hookSize: '2.5 mm',
      difficulty: 'Principiante'
    },
    variants: [
      { id: 'var-suc-green', colorName: 'Pack Botánico Clásico', hexColor: '#5B83A8', stock: 14, minStockAlert: 4, sku: 'KIT-SUC-01' }
    ],
    createdAt: '2026-02-12T11:00:00Z'
  },
  {
    id: 'prod-blocking-board',
    name: 'Tablero de Bloqueo de Madera con Varillas de Acero',
    slug: 'tablero-bloqueo-madera-varillas-acero',
    description: 'Base de madera maciza de haya con cuadrícula milimétrica perforada de 20x20 cm. Incluye 20 varillas de acero inoxidable y soporte inclinado para tensar cuadrados de abuela (granny squares).',
    category: 'herramientas',
    brand: 'Filo e Lana Taller',
    price: 1750.00,
    rating: 4.9,
    reviewsCount: 19,
    isFeatured: false,
    isActive: true,
    minStockThreshold: 3,
    primaryImage: '/assets/images/hero_yarn_craft_store_1792520811886.jpg',
    specs: {
      material: 'Madera de Haya barnizada + Varillas de acero 304',
      weightGrams: 650
    },
    variants: [
      { id: 'var-blk-wood', colorName: 'Madera Natural de Haya', hexColor: '#D8A038', stock: 6, minStockAlert: 2, sku: 'HER-BLK-20' }
    ],
    createdAt: '2026-01-28T08:00:00Z'
  },
  {
    id: 'prod-pattern-sweater-nordic',
    name: 'Patrón Descargable: Jersey Nórdico Texturas de Invierno',
    slug: 'patron-jersey-nordico-texturas',
    description: 'Guía digital paso a paso en PDF de 24 páginas con diagramas claros, tallas desde la XS a la 3XL y enlaces a tutoriales en vídeo exclusivos para las vueltas más complejas.',
    category: 'patrones',
    brand: 'Filo e Lana Diseño',
    price: 395.00,
    rating: 4.95,
    reviewsCount: 33,
    isFeatured: false,
    isActive: true,
    minStockThreshold: 999,
    primaryImage: '/assets/images/workshop_crochet_table_1792520862533.jpg',
    specs: {
      material: 'Formato Digital PDF (Descarga instantánea)',
      difficulty: 'Intermedio'
    },
    variants: [
      { id: 'var-pat-pdf', colorName: 'Edición Digital PDF Español', hexColor: '#5B83A8', stock: 999, minStockAlert: 10, sku: 'PAT-JER-ES' }
    ],
    createdAt: '2026-02-18T10:00:00Z'
  },
  {
    id: 'prod-stitch-markers-brass',
    name: 'Cajita de 30 Marcadores Metálicos Tipo Bombilla',
    slug: 'caja-marcadores-metalicos-bombilla',
    description: 'Práctica latita metálica vintage con 30 marcadores de punto metálicos inoxidables en acabado bronce envejecido. No enganchan las hebras y cierran de forma segura.',
    category: 'accesorios',
    brand: 'DMC',
    price: 290.00,
    rating: 4.8,
    reviewsCount: 45,
    isFeatured: false,
    isActive: true,
    minStockThreshold: 8,
    primaryImage: '/assets/images/hero_yarn_craft_store_1792520811886.jpg',
    specs: {
      material: 'Metal esmaltado bronce antioxidante',
      weightGrams: 45
    },
    variants: [
      { id: 'var-mrk-brz', colorName: 'Coral Logo', hexColor: '#E58B82', stock: 22, minStockAlert: 8, sku: 'ACC-MRK-BZ' },
      { id: 'var-mrk-gold', colorName: 'Dorado Filo', hexColor: '#D8A038', stock: 15, minStockAlert: 8, sku: 'ACC-MRK-GD' }
    ],
    createdAt: '2026-01-05T15:00:00Z'
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'FILO-1042',
    customerName: 'Mariana Silva',
    customerEmail: 'mariana.silva@email.com',
    customerPhone: '(809) 555-0142',
    deliveryType: 'retiro_tienda',
    paymentMethod: 'pago_movil',
    paymentReference: 'REF-789021',
    items: [
      {
        productId: 'prod-merino-aurora',
        variantId: 'var-mer-terra',
        productName: 'Lana Merino Orgánica Aurora',
        variantColorName: 'Coral Salmón Logo',
        unitPrice: 520.00,
        quantity: 3,
        maxStock: 18,
        image: '/assets/images/product_merino_wool_skeins_1792520827494.jpg',
        brand: 'Filo e Lana Selección'
      },
      {
        productId: 'prod-kit-fox',
        variantId: 'var-kit-fox-org',
        productName: 'Kit Completo Amigurumi: Zorro Rústico del Bosque',
        variantColorName: 'Edición Otoñal (Naranja y Crema)',
        unitPrice: 1450.00,
        quantity: 1,
        maxStock: 8,
        image: '/assets/images/product_amigurumi_fox_kit_1792520844961.jpg',
        brand: 'Filo e Lana Kits'
      }
    ],
    subtotal: 3010.00,
    shippingFee: 0,
    total: 3010.00,
    status: 'en_preparacion',
    createdAt: '2026-10-19T14:30:00Z',
    customerNotes: 'Pasaré a retirarlo el viernes por la tarde.',
    timeline: [
      { status: 'pendiente', timestamp: '2026-10-19T14:30:00Z', note: 'Pedido recibido a través del catálogo web.' },
      { status: 'confirmado', timestamp: '2026-10-19T15:05:00Z', note: 'Comprobante de pago verificado por la tienda.' },
      { status: 'en_preparacion', timestamp: '2026-10-20T09:15:00Z', note: 'Separando ovillos en el taller y empaquetando en bolsa de tela.' }
    ]
  },
  {
    id: 'FILO-1041',
    customerName: 'Javier Castillo',
    customerEmail: 'javi.castillo@correo.do',
    customerPhone: '(829) 420-1920',
    deliveryType: 'envio_nacional',
    shippingAddress: {
      street: 'Av. Winston Churchill #105, Piantini',
      city: 'Santo Domingo',
      sector: 'Distrito Nacional',
      postalCode: '10148',
      notes: 'Llamar antes de entregar.'
    },
    paymentMethod: 'transferencia',
    paymentReference: 'TRF-BHD-9081',
    items: [
      {
        productId: 'prod-crochet-set-clover',
        variantId: 'var-clov-gold',
        productName: 'Set de Ganchillos Ergonómicos Soft Touch',
        variantColorName: 'Edición Mango Ámbar Dorado',
        unitPrice: 2250.00,
        quantity: 1,
        maxStock: 7,
        image: '/assets/images/hero_yarn_craft_store_1792520811886.jpg',
        brand: 'Clover & Filo'
      },
      {
        productId: 'prod-stitch-markers-brass',
        variantId: 'var-mrk-brz',
        productName: 'Cajita de 30 Marcadores Metálicos Tipo Bombilla',
        variantColorName: 'Coral Logo',
        unitPrice: 290.00,
        quantity: 2,
        maxStock: 22,
        image: '/assets/images/hero_yarn_craft_store_1792520811886.jpg',
        brand: 'DMC'
      }
    ],
    subtotal: 2830.00,
    shippingFee: 250.00,
    total: 3080.00,
    status: 'enviado',
    createdAt: '2026-10-18T10:12:00Z',
    timeline: [
      { status: 'pendiente', timestamp: '2026-10-18T10:12:00Z', note: 'Pedido creado en la plataforma.' },
      { status: 'confirmado', timestamp: '2026-10-18T11:00:00Z', note: 'Transferencia bancaria recibida.' },
      { status: 'en_preparacion', timestamp: '2026-10-18T15:20:00Z', note: 'Paquete precintado para mensajería.' },
      { status: 'enviado', timestamp: '2026-10-19T08:30:00Z', note: 'Despachado con Metro Pac #MP-88319.' }
    ]
  }
];
