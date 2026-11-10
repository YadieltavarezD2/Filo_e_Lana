# FiloConnect - Tienda Web para Filo e Lana
### Versión Autónoma en HTML5, CSS3 y JavaScript Vanilla (Pesos Dominicanos - RD$)

Este paquete contiene la versión completa, lista para producción y autónoma de **FiloConnect**, diseñada exclusivamente como tienda de compras online y rastreo de pedidos para los clientes de **Filo e Lana**.

---

## Estructura de Carpetas

```text
filoconnect-web/
│
├── index.html                  # Página web principal completa (sin dependencias externas)
├── README.md                   # Documentación y guía de uso
├── css/
│   └── styles.css              # Estilos con variables CSS extraídas del logo oficial
├── js/
│   ├── data.js                 # Base de datos local (localStorage), formateador RD$ y catálogo
│   └── app.js                  # Lógica del catálogo, filtros, carrito y tramitación de pedidos
└── assets/
    └── images/                 # Fotografías y logo oficial en local
        ├── logo.jpeg                               # Logo oficial Filo e Lana
        ├── hero_yarn_craft_store_1792520811886.jpg # Imagen principal de bienvenida
        ├── product_merino_wool_skeins_1792520827494.jpg # Hilos y lanas merino
        ├── product_amigurumi_fox_kit_1792520844961.jpg  # Kits amigurumi
        └── workshop_crochet_table_1792520862533.jpg     # Accesorios y herramientas
```

---

## Cómo Ejecutarlo en tu Computadora

No necesitas instalar Node.js, npm ni ningún programa especial.

1. Descomprime el archivo `.zip`.
2. Haz **doble clic en `index.html`** para abrirlo en cualquier navegador (Google Chrome, Microsoft Edge, Safari, Firefox).
3. O en **Visual Studio Code**, haz clic derecho en `index.html` y selecciona **"Open with Live Server"**.

---

## Paleta de Colores Oficial del Logo (Variables CSS)

Los colores fueron extraídos directamente de las letras y el ovillo del logo:
- `--color-primary: #5B83A8` (Azul Pizarra / Denim - letras 'F' y 'ana')
- `--color-primary-dark: #476C8E`
- `--color-primary-light: #A3CEE8` (Celeste Pastel - letras 'il' y 'e')
- `--color-secondary: #E58B82` (Coral Salmón - ovillo de lana, agujas y letra 'L')
- `--color-secondary-dark: #D46E65`
- `--color-secondary-soft: #FCECE9`
- `--color-background: #F9FBFC` (Fondo general luminoso)
- `--color-surface: #FFFFFF` (Tarjetas y modales)
- `--color-text: #1E2C3A` (Texto principal de alta legibilidad)
- `--color-text-secondary: #5A6E82` (Texto secundario)
- `--color-border: #DDE7F0` (Bordes sutiles)

---

## Moneda Oficial y Formato

- **Moneda:** Pesos Dominicanos (DOP)
- **Símbolo:** `RD$`
- **Formato:** `RD$ 1,250.00`
- Centralizado mediante la función `formatCurrencyRD(amount)` en `js/data.js`.

---

## Cómo Sustituir las Imágenes por las Tuyas Propias

Para cambiar las fotos de los productos por las fotos reales de tu inventario:
1. Guarda tus fotos en formato `.jpg` o `.png` dentro de la carpeta `assets/images/`.
2. Abre el archivo `js/data.js` con un editor de texto.
3. Busca la propiedad `image` en el arreglo `INITIAL_PRODUCTS` y cambia la ruta por el nombre de tu archivo.
   Ejemplo:
   ```javascript
   image: 'assets/images/mi_hilo_nuevo.jpg'
   ```
4. Guarda el archivo y refresca tu navegador.

---

## Funcionalidades Incluidas

- **Catálogo Digital:** Visualización de ovillos, kits y herramientas con filtros por categoría, marca, color y stock.
- **Ficha Detallada:** Selector interactivo de colores/variantes y cálculo de existencias en tiempo real.
- **Cesta Desplegable:** Control de cantidades con tope de stock por variante y subtotal en RD$.
- **Checkout Dominicano:** Selección entre Retiro en Tienda (Gratis, Piantini) y Envío Nacional (+RD$ 250.00).
- **Integración con WhatsApp:** Envío de la orden detallada formateada en RD$ directamente al chat de la tienda.
- **Rastreo de Pedido:** Consulta del estado de entrega en tiempo real usando el código asignado.
- **Persistencia Local:** Los pedidos y el carrito se guardan en el `localStorage` del navegador.
