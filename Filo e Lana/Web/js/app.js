import { AuthService } from './services/auth-service.js';
import { PerfilService } from './services/perfil-service.js';
import { UsuarioService } from './services/usuario-service.js';

/**
 * FiloConnect - Controlador de Aplicación Web de Compra (Vanilla JS)
 * Filo e Lana - Tienda Textil, Mercería y Kits
 * Moneda: Pesos Dominicanos (DOP / RD$)
 * Coordina catálogo, detalle, carrito y checkout; los pedidos se guardan localmente.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Estado local en memoria
  const isProductDetailPage = /\/(?:producto|detalle_producto)\.html$/i.test(window.location.pathname);
  let currentView = isProductDetailPage ? 'producto' : 'catalogo';
  let selectedCategory = 'todas';
  let selectedBrand = 'todas';
  let selectedColor = 'todos';
  let inStockOnly = false;
  let sortBy = 'popular';
  let searchQuery = '';

  let currentSelectedVariantId = null;
  let currentQuantity = 1;

  // Elementos principales del DOM
  const mainContent = document.getElementById('main-content');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartDrawerBackdrop = document.getElementById('cart-drawer-backdrop');
  const cartBadge = document.getElementById('cart-count-badge');
  const cartDrawerItems = document.getElementById('cart-drawer-items');
  const cartDrawerSubtotal = document.getElementById('cart-drawer-subtotal');
  const checkoutModal = document.getElementById('checkout-modal');
  const toastContainer = document.getElementById('toast-container');

  function imagePath(source) {
    if (!source || /^(?:data:|https?:|\/)/i.test(source)) return source;
    if (!source.startsWith('assets/images/')) return source;

    const fileName = source.split('/').pop();
    const legacyImages = {
      'workshop_crochet_table_1792520862533.jpg': 'nosotrosimg.jpeg',
      'product_merino_wool_skeins_1792520827494.jpg': 'hilo negro.jpeg',
      'product_amigurumi_fox_kit_1792520844961.jpg': 'hilo naranja.jpeg',
      'hero_yarn_craft_store_1792520811886.jpg': 'imagen principal.jpeg'
    };
    const image = legacyImages[fileName] || fileName;
    return `../../assets/img/${image}`;
  }

  // Inicialización
  initNavigation();
  initCartListeners();
  renderCurrentView();
  updateCartUI();

  // Toast Helper
  window.showToast = function (message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.borderLeft = `4px solid ${type === 'success' ? '#4e6b56' : type === 'warning' ? '#E58B82' : '#5B83A8'}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3500);
  };

  if (!document.getElementById('header-container')) {
    initAccountNavigation();
  }
  resumeCheckoutAfterAuthentication();

  /** Muestra enlaces distintos para visitantes, clientes y personal autenticado. */
  async function initAccountNavigation() {
    try {
      const user = await AuthService.obtenerUsuarioActual();
      const isStaff = user ? await PerfilService.tienePerfilActivo() : false;
      document.querySelectorAll('[data-guest-auth-links]').forEach((links) => {
        links.hidden = Boolean(user);
      });
      document.querySelectorAll('[data-account-link]').forEach((link) => {
        link.hidden = !user || isStaff;
      });
      document.querySelectorAll('[data-admin-panel-link]').forEach((link) => {
        link.hidden = !isStaff;
      });
    } catch (error) {
      console.error('No se pudo comprobar la sesión de cliente:', error);
    }
  }

  /** Reanuda el checkout al volver del login y exige una sesión antes de abrirlo. */
  async function resumeCheckoutAfterAuthentication() {
    const url = new URL(window.location.href);
    if (url.searchParams.get('checkout') !== '1') return;

    try {
      const user = await AuthService.obtenerUsuarioActual();
      if (!user) {
        redirectToRegistration();
        return;
      }

      url.searchParams.delete('checkout');
      window.history.replaceState(null, '', url);
      if (DB.getCart().length) await openCheckoutModal(user);
    } catch (error) {
      showToast(error.message || 'No se pudo verificar tu cuenta.', 'warning');
    }
  }

  /** Envía al registro conservando la página y el checkout como destino de retorno. */
  function redirectToRegistration() {
    const returnUrl = new URL(window.location.href);
    returnUrl.searchParams.set('checkout', '1');
    const returnTo = `${returnUrl.pathname}${returnUrl.search}${returnUrl.hash}`;
    window.location.assign(
      `Login.html?mode=register&returnTo=${encodeURIComponent(returnTo)}`
    );
  }

  // Gestión de Navegación
  function initNavigation() {
    document.querySelectorAll('button[data-view]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const view = btn.getAttribute('data-view');
        currentView = view;
        document.querySelectorAll('button[data-view]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderCurrentView();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    const cartToggle = document.getElementById('cart-toggle-btn');
    if (cartToggle) {
      cartToggle.addEventListener('click', toggleCartDrawer);
    }

    const closeCartButton = document.getElementById('close-cart-drawer');
    if (closeCartButton) {
      closeCartButton.addEventListener('click', toggleCartDrawer);
    }

    if (cartDrawerBackdrop) {
      cartDrawerBackdrop.addEventListener('click', toggleCartDrawer);
    }
  }

  function toggleCartDrawer() {
    const isOpen = cartDrawer.classList.contains('open');
    if (isOpen) {
      cartDrawer.classList.remove('open');
      cartDrawerBackdrop.classList.remove('open');
    } else {
      cartDrawer.classList.add('open');
      cartDrawerBackdrop.classList.add('open');
      updateCartUI();
    }
  }

  // Renderizar Vista Principal
  function renderCurrentView() {
    if (currentView === 'seguimiento') {
      renderTrackingView();
    } else if (isProductDetailPage) {
      renderProductDetailPage();
    } else {
      renderCatalogView();
    }
  }

  // =========================================================================
  // VISTA 1: CATÁLOGO Y HERO
  // =========================================================================
  function renderCatalogView() {
    const products = DB.getProducts();

    // Filtros
    let filtered = products.filter((p) => {
      if (!p.isActive) return false;
      if (selectedCategory !== 'todas' && p.category !== selectedCategory) return false;
      if (selectedBrand !== 'todas' && p.brand !== selectedBrand) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const m = p.name.toLowerCase().includes(q) ||
                  p.brand.toLowerCase().includes(q) ||
                  p.description.toLowerCase().includes(q) ||
                  p.variants.some((v) => v.colorName.toLowerCase().includes(q));
        if (!m) return false;
      }

      if (inStockOnly) {
        const totalStock = p.variants.reduce((a, b) => a + b.stock, 0);
        if (totalStock <= 0) return false;
      }

      if (selectedColor !== 'todos') {
        const hasColor = p.variants.some((v) => {
          const c = v.colorName.toLowerCase();
          if (selectedColor === 'coral') return c.includes('coral') || c.includes('salmón') || c.includes('rosa');
          if (selectedColor === 'denim') return c.includes('pizarra') || c.includes('denim') || c.includes('azul');
          if (selectedColor === 'sky') return c.includes('celeste') || c.includes('pastel');
          if (selectedColor === 'linen') return c.includes('crudo') || c.includes('avena') || c.includes('blanco');
          if (selectedColor === 'gold') return c.includes('mostaza') || c.includes('dorad');
          return true;
        });
        if (!hasColor) return false;
      }

      return true;
    });

    if (sortBy === 'price-asc') filtered.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') filtered.sort((a, b) => b.price - a.price);
    else filtered.sort((a, b) => b.reviewsCount - a.reviewsCount);

    const brands = Array.from(new Set(products.map((p) => p.brand)));

    mainContent.innerHTML = `
      <!-- Hero Banner -->
      <section class="hero-section">
        <div class="container">
          <div class="hero-grid">
            <div>
              <div class="kicker">
                <img src="../../assets/img/logo.jpeg" alt="Logo" style="width:16px; height:16px; border-radius:50%; object-fit:contain;">
                <span>Filo e Lana · Tienda Especializada · Precios en RD$</span>
              </div>
              <h1 class="hero-title">Hilados nobles, patrones cuidados y el placer de tejer.</h1>
              <p class="hero-desc">Explora nuestro catálogo en pesos dominicanos (RD$). Encuentra lanas merino, ovillos de algodón peinado, kits completos de amigurumi y herramientas con existencias en tiempo real.</p>
              
              <div class="search-box">
                <input type="text" id="catalog-search" class="search-input" placeholder="Buscar lana merino, kit zorro, ganchillos..." value="${escapeHtml(searchQuery)}">
              </div>

              <div class="hero-tags">
                <span>Colecciones:</span>
                <button type="button" data-filter-cat="hilos-lanas">Lanas Merino</button> ·
                <button type="button" data-filter-cat="kits-amigurumi">Kits Amigurumi</button> ·
                <button type="button" data-filter-cat="herramientas">Ganchillos</button> ·
                <button type="button" data-filter-cat="patrones">Patrones Guía</button>
              </div>
            </div>

            <div class="hero-image-wrap">
              <img src="../../assets/img/imagen principal.jpeg" alt="Taller Filo e Lana">
              <div class="hero-overlay">
                <div style="display:flex; align-items:center; gap:8px;">
                  <img src="../../assets/img/logo.jpeg" alt="Logo" style="width:28px; height:28px; border-radius:50%; background:#fff; padding:1px;">
                  <div>
                    <strong>Colección Filo e Lana</strong>
                    <div>Fibras naturales seleccionadas</div>
                  </div>
                </div>
                <span>Precios en DOP</span>
              </div>
            </div>
          </div>

          <div class="hero-stats-row">
            <div class="stat-item">
              <h4 class="tabular-nums">+45 Colores</h4>
              <p>Fibras puras y teñidos seleccionados</p>
            </div>
            <div class="stat-item">
              <h4 class="tabular-nums">Stock en Vivo</h4>
              <p>Existencias reales por cada tono</p>
            </div>
            <div class="stat-item">
              <h4 class="tabular-nums">Envíos Nacionales</h4>
              <p>Entrega a domicilio o retiro en tienda</p>
            </div>
            <div class="stat-item">
              <h4 class="tabular-nums">Pesos Dominicanos</h4>
              <p>Precios oficiales en RD$ (DOP)</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Catálogo Principal -->
      <section id="catalogo-section" class="catalog-section">
        <div class="container">
          <div class="section-head">
            <div>
              <div class="kicker">Catálogo Filo e Lana · ${filtered.length} artículos</div>
              <h2>Materiales y Fibras Disponibles</h2>
            </div>
            <div>
              <select id="sort-select" class="filter-select" style="width: auto;">
                <option value="popular" ${sortBy === 'popular' ? 'selected' : ''}>Más Populares</option>
                <option value="price-asc" ${sortBy === 'price-asc' ? 'selected' : ''}>Precio: Menor a Mayor</option>
                <option value="price-desc" ${sortBy === 'price-desc' ? 'selected' : ''}>Precio: Mayor a Menor</option>
              </select>
            </div>
          </div>

          <!-- Pestañas de Categoría -->
          <div class="category-tabs">
            ${[
              { id: 'todas', label: 'Todo el Catálogo' },
              { id: 'hilos-lanas', label: 'Hilos y Lanas' },
              { id: 'kits-amigurumi', label: 'Kits Amigurumi' },
              { id: 'herramientas', label: 'Herramientas y Agujas' },
              { id: 'accesorios', label: 'Accesorios' },
              { id: 'patrones', label: 'Patrones' }
            ].map(cat => `
              <button class="tab-btn ${selectedCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}">
                ${cat.label}
              </button>
            `).join('')}
          </div>

          <!-- Barra de Filtros Avanzados -->
          <div class="filters-bar">
            <div class="filter-group">
              <label>Marca o Colección</label>
              <select id="filter-brand" class="filter-select">
                <option value="todas">Todas las marcas</option>
                ${brands.map(b => `<option value="${b}" ${selectedBrand === b ? 'selected' : ''}>${b}</option>`).join('')}
              </select>
            </div>

            <div class="filter-group">
              <label>Gama Cromática</label>
              <select id="filter-color" class="filter-select">
                <option value="todos" ${selectedColor === 'todos' ? 'selected' : ''}>Todos los tonos</option>
                <option value="coral" ${selectedColor === 'coral' ? 'selected' : ''}>Coral Salmón (Logo)</option>
                <option value="denim" ${selectedColor === 'denim' ? 'selected' : ''}>Azul Pizarra (Logo)</option>
                <option value="sky" ${selectedColor === 'sky' ? 'selected' : ''}>Celeste Pastel (Logo)</option>
                <option value="linen" ${selectedColor === 'linen' ? 'selected' : ''}>Crudo / Avena</option>
                <option value="gold" ${selectedColor === 'gold' ? 'selected' : ''}>Mostaza Cálido</option>
              </select>
            </div>

            <div class="filter-group" style="padding-top: 14px;">
              <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
                <input type="checkbox" id="filter-instock" ${inStockOnly ? 'checked' : ''}>
                <span>Solo productos disponibles</span>
              </label>
            </div>

            <div class="filter-group" style="text-align: right; padding-top: 14px;">
              <button id="btn-reset-filters" style="background:none; border:none; color:var(--color-secondary); font-size:12px; font-weight:600; cursor:pointer;">
                ↺ Restablecer filtros
              </button>
            </div>
          </div>

          <!-- Grilla de Productos -->
          ${filtered.length > 0 ? `
            <div class="products-grid">
              ${filtered.map(p => renderProductCard(p)).join('')}
            </div>
          ` : `
            <div style="text-align:center; padding: 60px 20px; background:#fff; border:1px solid var(--border-color); border-radius: var(--radius-md);">
              <h3 style="font-size:24px;">No se encontraron artículos</h3>
              <p style="color:var(--color-text-muted); font-size:13px; margin: 8px 0 16px;">Prueba ajustando los términos de búsqueda o eliminando los filtros activos.</p>
              <button id="btn-empty-reset" class="btn-primary" style="width: auto; padding: 10px 20px;">Ver todo el catálogo</button>
            </div>
          `}
        </div>
      </section>
    `;

    // Listeners del Catálogo
    const searchInput = document.getElementById('catalog-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderCatalogView();
      });
    }

    document.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedCategory = btn.getAttribute('data-cat');
        renderCatalogView();
      });
    });

    document.querySelectorAll('[data-filter-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedCategory = btn.getAttribute('data-filter-cat');
        renderCatalogView();
        document.getElementById('catalogo-section')?.scrollIntoView({ behavior: 'smooth' });
      });
    });

    const brandSelect = document.getElementById('filter-brand');
    if (brandSelect) {
      brandSelect.addEventListener('change', (e) => {
        selectedBrand = e.target.value;
        renderCatalogView();
      });
    }

    const colorSelect = document.getElementById('filter-color');
    if (colorSelect) {
      colorSelect.addEventListener('change', (e) => {
        selectedColor = e.target.value;
        renderCatalogView();
      });
    }

    const inStockCheck = document.getElementById('filter-instock');
    if (inStockCheck) {
      inStockCheck.addEventListener('change', (e) => {
        inStockOnly = e.target.checked;
        renderCatalogView();
      });
    }

    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        sortBy = e.target.value;
        renderCatalogView();
      });
    }

    const resetBtn = document.getElementById('btn-reset-filters');
    if (resetBtn) {
      resetBtn.addEventListener('click', resetAllFilters);
    }

    const emptyResetBtn = document.getElementById('btn-empty-reset');
    if (emptyResetBtn) {
      emptyResetBtn.addEventListener('click', resetAllFilters);
    }

  }

  function resetAllFilters() {
    searchQuery = '';
    selectedCategory = 'todas';
    selectedBrand = 'todas';
    selectedColor = 'todos';
    inStockOnly = false;
    sortBy = 'popular';
    renderCatalogView();
  }

  function renderProductCard(product) {
    const totalStock = product.variants.reduce((a, b) => a + b.stock, 0);
    const isOut = totalStock <= 0;

    return `
      <a class="product-card" href="producto.html?id=${encodeURIComponent(product.id)}" aria-label="Ver ${escapeHtml(product.name)}">
        <div class="card-img-wrap">
          <!-- IMAGEN LOCAL DEL PRODUCTO -->
          <img src="${imagePath(product.primaryImage)}" alt="${escapeHtml(product.name)}">
          ${product.originalPrice ? `<span class="badge-tag">Oferta</span>` : ''}
          ${isOut ? `<span class="badge-tag" style="background:#8b2626;">Agotado</span>` : ''}
        </div>
        <div class="card-body">
          <div>
            <div class="card-meta">${product.brand} · ${product.category.replace('-', ' ')}</div>
            <h3 class="card-title">${escapeHtml(product.name)}</h3>
            <p class="card-desc">${escapeHtml(product.description)}</p>
            
            ${product.variants.length > 1 ? `
              <div class="color-dots">
                ${product.variants.map(v => `
                  <span class="color-dot" style="background-color: ${v.hexColor};" title="${v.colorName} (${v.stock} uds)"></span>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <div class="card-footer">
            <span class="price tabular-nums">${formatearMonedaRD(product.price)}</span>
            <span class="stock-indicator tabular-nums">
              ${isOut ? 'Sin stock' : `${totalStock} disponibles`}
            </span>
          </div>
        </div>
      </a>
    `;
  }

  // =========================================================================
  // FICHA DEL PRODUCTO
  // =========================================================================
  function renderProductDetailPage() {
    const productId = new URLSearchParams(window.location.search).get('id');
    const product = DB.getProducts().find((item) => item.id === productId && item.isActive);

    if (!product) {
      mainContent.innerHTML = `
        <section class="product-detail-page">
          <div class="container product-detail-empty">
            <h1>Producto no disponible</h1>
            <p>Este producto no existe o ya no está disponible.</p>
            <a class="btn-primary" href="catalogo.html">Volver al catálogo</a>
          </div>
        </section>
      `;
      return;
    }

    if (!product.variants.some((variant) => variant.id === currentSelectedVariantId)) {
      currentSelectedVariantId = product.variants[0]?.id || null;
    }

    const selectedVariant = product.variants.find((variant) => variant.id === currentSelectedVariantId);
    const availableStock = selectedVariant?.stock || 0;
    const isOutOfStock = !selectedVariant || availableStock <= 0;
    const specs = product.specs || {};
    const technicalDetails = [
      specs.material,
      specs.weightGrams ? `${specs.weightGrams} g` : '',
      specs.lengthMeters ? `${specs.lengthMeters} m` : '',
      specs.needleSize ? `Agujas ${specs.needleSize}` : '',
      specs.hookSize ? `Ganchillo ${specs.hookSize}` : '',
      specs.difficulty ? `Dificultad: ${specs.difficulty}` : ''
    ].filter(Boolean).map(escapeHtml).join(' · ');

    mainContent.innerHTML = `
      <section class="product-detail-page">
        <div class="container">
          <a class="product-detail-back" href="catalogo.html">← Volver a productos</a>
          <nav class="product-detail-breadcrumb" aria-label="Ruta de navegación">
            <a href="catalogo.html">Catálogo</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">${escapeHtml(product.name)}</span>
          </nav>

          <article class="product-detail-card">
            <div class="product-modal-layout">
              <div class="product-modal-visual">
                <div class="product-modal-image">
                  <img src="${imagePath(product.primaryImage)}" alt="${escapeHtml(product.name)}">
                  ${product.originalPrice ? '<span class="product-detail-offer">Oferta</span>' : ''}
                </div>
                <div class="product-modal-guarantee">
                  <img src="../../assets/img/logo.jpeg" alt="" aria-hidden="true">
                  <span><strong>Garantía Filo e Lana:</strong> Fibras nobles 100% trazables y empaque ecológico.</span>
                </div>
              </div>

              <div class="product-modal-details">
                <div class="product-modal-info">
                  <div class="card-meta">${escapeHtml(product.brand)} · ${escapeHtml(product.category.replaceAll('-', ' '))}</div>
                  <h1 class="product-modal-title">${escapeHtml(product.name)}</h1>

                  ${product.rating ? `
                    <div class="product-detail-rating" aria-label="${product.rating} de 5 estrellas">
                      <span aria-hidden="true">★</span> ${product.rating}
                      <span>(${product.reviewsCount} reseñas)</span>
                    </div>
                  ` : ''}

                  <div class="product-modal-price-row">
                    <span class="price product-modal-price">${formatearMonedaRD(product.price)}</span>
                    ${product.originalPrice ? `<del class="product-detail-original-price">${formatearMonedaRD(product.originalPrice)}</del>` : ''}
                    <span class="product-modal-currency">DOP oficial</span>
                  </div>

                  <p class="product-modal-description">${escapeHtml(product.description)}</p>

                  <div class="product-modal-variant-section">
                    <label class="product-modal-variant-label">
                      Seleccionar color / tono: <strong>${escapeHtml(selectedVariant?.colorName || 'No disponible')}</strong>
                    </label>
                    <div class="product-variant-grid">
                      ${product.variants.map((variant) => `
                        <button type="button" class="tab-btn product-variant-option ${variant.id === currentSelectedVariantId ? 'active' : ''}" data-select-detail-variant="${escapeHtml(variant.id)}" aria-pressed="${variant.id === currentSelectedVariantId}">
                          <span class="color-dot" style="background:${escapeHtml(variant.hexColor)};"></span>
                          <span>
                            <span>${escapeHtml(variant.colorName)}</span>
                            <span class="product-detail-variant-stock">${variant.stock > 0 ? `${variant.stock} disponibles` : 'Agotado'}</span>
                          </span>
                        </button>
                      `).join('')}
                    </div>
                  </div>

                  <div class="product-modal-specs">
                    <strong>Ficha técnica:</strong>
                    ${technicalDetails || 'Información técnica no disponible.'}
                  </div>
                </div>

                <div class="product-modal-purchase">
                  ${isOutOfStock ? `
                    <div class="product-modal-out-of-stock">Este color se encuentra agotado temporalmente.</div>
                  ` : `
                    <div class="product-modal-buy-row">
                      <div class="qty-control" aria-label="Cantidad">
                        <button type="button" class="qty-btn" id="detail-qty-minus" aria-label="Restar una unidad">-</button>
                        <span class="qty-val tabular-nums" id="detail-qty-value">${currentQuantity}</span>
                        <button type="button" class="qty-btn" id="detail-qty-plus" aria-label="Sumar una unidad">+</button>
                      </div>
                      <button type="button" class="btn-primary" id="detail-add-to-cart">
                        Añadir a la cesta — ${formatearMonedaRD(product.price * currentQuantity)}
                      </button>
                    </div>
                    <div class="product-modal-stock">Disponibles en almacén: ${availableStock} unidades</div>
                  `}
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>
    `;

    document.querySelectorAll('[data-select-detail-variant]').forEach((button) => {
      button.addEventListener('click', () => {
        currentSelectedVariantId = button.getAttribute('data-select-detail-variant');
        currentQuantity = 1;
        renderProductDetailPage();
      });
    });

    const minusButton = document.getElementById('detail-qty-minus');
    const plusButton = document.getElementById('detail-qty-plus');
    if (minusButton && plusButton) {
      minusButton.addEventListener('click', () => {
        if (currentQuantity > 1) {
          currentQuantity--;
          renderProductDetailPage();
        }
      });
      plusButton.addEventListener('click', () => {
        if (currentQuantity < availableStock) {
          currentQuantity++;
          renderProductDetailPage();
        }
      });
    }

    document.getElementById('detail-add-to-cart')?.addEventListener('click', () => {
      addToCart(product, selectedVariant, currentQuantity);
      toggleCartDrawer();
    });
  }

  // =========================================================================
  // CESTA DE COMPRAS
  // =========================================================================
  function initCartListeners() {
    const checkoutBtn = document.getElementById('btn-checkout-drawer');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', async () => {
        toggleCartDrawer();
        try {
          await openCheckoutModal();
        } catch (error) {
          showToast(error.message || 'No se pudo verificar tu cuenta.', 'warning');
        }
      });
    }
  }

  function addToCart(product, variant, qty) {
    let cart = DB.getCart();
    const existing = cart.find((i) => i.variantId === variant.id);

    if (existing) {
      const newQty = existing.quantity + qty;
      if (newQty > variant.stock) {
        showToast(`Stock insuficiente. Solo quedan ${variant.stock} unidades.`, 'warning');
        return;
      }
      existing.quantity = newQty;
    } else {
      cart.push({
        productId: product.id,
        variantId: variant.id,
        productName: product.name,
        variantColorName: variant.colorName,
        unitPrice: product.price,
        quantity: qty,
        maxStock: variant.stock,
        image: product.primaryImage
      });
    }

    DB.saveCart(cart);
    updateCartUI();
    showToast(`Añadido: ${product.name} (${variant.colorName})`, 'success');
  }

  function updateCartUI() {
    const cart = DB.getCart();
    const totalCount = cart.reduce((a, b) => a + b.quantity, 0);
    const subtotal = cart.reduce((a, b) => a + (b.unitPrice * b.quantity), 0);

    if (cartBadge) {
      cartBadge.textContent = totalCount;
    }

    if (cartDrawerSubtotal) {
      cartDrawerSubtotal.textContent = formatearMonedaRD(subtotal);
    }

    if (cartDrawerItems) {
      if (cart.length === 0) {
        cartDrawerItems.innerHTML = `
          <div style="text-align:center; padding: 50px 20px; color:var(--color-text-muted);">
            <p style="font-size:16px; font-weight:600; color:var(--color-text-main); margin-bottom:8px;">Tu cesta está vacía</p>
            <p style="font-size:12px;">Agrega lanas o kits para iniciar tu proyecto.</p>
          </div>
        `;
        const chk = document.getElementById('btn-checkout-drawer');
        if (chk) chk.disabled = true;
      } else {
        const chk = document.getElementById('btn-checkout-drawer');
        if (chk) chk.disabled = false;

        cartDrawerItems.innerHTML = cart.map(item => `
          <div class="cart-item-row">
            <img src="${imagePath(item.image)}" alt="${item.productName}" class="cart-item-img">
            <div class="cart-item-info">
              <div>
                <div style="font-size:12px; font-weight:600; color:var(--color-text-main);">${escapeHtml(item.productName)}</div>
                <div style="font-size:11px; color:var(--color-text-muted);">Tono: ${escapeHtml(item.variantColorName)}</div>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">
                <div class="qty-control">
                  <button class="qty-btn" data-cart-minus="${item.variantId}">-</button>
                  <span class="qty-val tabular-nums">${item.quantity}</span>
                  <button class="qty-btn" data-cart-plus="${item.variantId}">+</button>
                </div>
                <span style="font-weight:700; font-size:13px;" class="tabular-nums">${formatearMonedaRD(item.unitPrice * item.quantity)}</span>
              </div>
            </div>
          </div>
        `).join('');

        document.querySelectorAll('[data-cart-minus]').forEach(btn => {
          btn.addEventListener('click', () => {
            const vId = btn.getAttribute('data-cart-minus');
            updateCartItemQty(vId, -1);
          });
        });

        document.querySelectorAll('[data-cart-plus]').forEach(btn => {
          btn.addEventListener('click', () => {
            const vId = btn.getAttribute('data-cart-plus');
            updateCartItemQty(vId, 1);
          });
        });
      }
    }
  }

  function updateCartItemQty(variantId, delta) {
    let cart = DB.getCart();
    const item = cart.find(i => i.variantId === variantId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
      cart = cart.filter(i => i.variantId !== variantId);
    } else if (item.quantity > item.maxStock) {
      showToast(`No puedes superar las existencias disponibles (${item.maxStock} uds).`, 'warning');
      item.quantity = item.maxStock;
    }

    DB.saveCart(cart);
    updateCartUI();
  }

  // =========================================================================
  // TRAMITACIÓN DE PEDIDOS (CHECKOUT)
  // =========================================================================
  async function openCheckoutModal(authenticatedUser = null) {
    const cart = DB.getCart();
    if (cart.length === 0) return;

    const user = authenticatedUser || await AuthService.obtenerUsuarioActual();
    if (!user) {
      redirectToRegistration();
      return;
    }

    if (await PerfilService.tienePerfilActivo()) {
      window.location.assign('../panel/dashboard.html');
      return;
    }

    const customer = await UsuarioService.obtenerUsuario(user.id);
    const requiredCustomerData = [
      customer.nombre,
      customer.apellido,
      customer.telefono,
      customer.provincia,
      customer.municipio,
      customer.sector,
      customer.calle,
      customer.numeroCasa
    ];
    if (requiredCustomerData.some((value) => !String(value || '').trim())) {
      showToast('Completa tus datos personales y tu dirección antes de comprar.', 'warning');
      window.location.assign('Mi_Cuenta.html?section=personal');
      return;
    }

    const subtotal = cart.reduce((a, b) => a + (b.unitPrice * b.quantity), 0);
    const customerName = [customer.nombre, customer.apellido].filter(Boolean).join(' ');
    const customerPhone = customer.telefono;
    const savedAddress = [
      customer.calle,
      customer.numeroCasa,
      customer.sector,
      customer.municipio,
      customer.provincia,
      customer.referencia
    ].filter(Boolean).join(', ');

    checkoutModal.innerHTML = `
      <div class="modal-content" style="max-width: 600px; padding: 24px;" onclick="event.stopPropagation()">
        <button class="close-btn" id="close-checkout-modal">&times;</button>
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:6px;">
          <img src="../../assets/img/logo.jpeg" alt="Logo" style="width:32px; height:32px; border-radius:50%; object-fit:contain;">
          <h2 style="font-size:24px;">Finalizar Pedido</h2>
        </div>
        <p style="font-size:12px; color:var(--color-text-muted); margin-bottom: 20px;">
          Precios en Pesos Dominicanos (RD$) y confirmación directa con la tienda.
        </p>

        <form id="checkout-form">
          <div class="form-group">
            <label>Nombre y Apellidos *</label>
            <input type="text" id="cust-name" class="form-control" required placeholder="Ej. Mariana Silva" value="${escapeHtml(customerName)}">
          </div>

          <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div class="form-group">
              <label>Teléfono (WhatsApp) *</label>
              <input type="tel" id="cust-phone" class="form-control" required placeholder="(809) 000-0000" value="${escapeHtml(customerPhone)}">
            </div>
            <div class="form-group">
              <label>Correo Electrónico *</label>
              <input type="email" id="cust-email" class="form-control" required readonly value="${escapeHtml(user.email || '')}">
            </div>
          </div>

          <div class="form-group">
            <label>Modalidad de Entrega</label>
            <select id="cust-delivery" class="form-control">
              <option value="retiro_tienda">Retiro en Tienda Filo e Lana - ¡Gratis!</option>
              <option value="envio_nacional">Envío Nacional a Domicilio (+RD$ 250.00)</option>
            </select>
          </div>

          <div id="shipping-address-box" style="display:none; background:var(--bg-subtle); padding:12px; border-radius:var(--radius-sm); margin-bottom:16px;">
            <label style="font-size:12px; font-weight:600;">Dirección de envío guardada:</label>
            <p style="margin:6px 0;">${escapeHtml(savedAddress)}</p>
            <a href="Mi_Cuenta.html?section=personal" style="font-size:12px;">Editar en Mi cuenta</a>
          </div>

          <div class="form-group">
            <label>Forma de Pago</label>
            <select id="cust-payment" class="form-control">
              <option value="transferencia">Transferencia Bancaria (Banco Popular, Banreservas, BHD)</option>
              <option value="pago_movil">Pago Móvil / Depósito</option>
              <option value="efectivo_tienda">Pago en Tienda al Retirar</option>
            </select>
          </div>

          <div style="background:var(--bg-subtle); padding:14px; border-radius:var(--radius-sm); margin-bottom: 20px; font-size:13px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
              <span>Subtotal Cesta:</span>
              <strong class="tabular-nums">${formatearMonedaRD(subtotal)}</strong>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
              <span>Gastos de Entrega:</span>
              <span id="delivery-fee-label">Gratis</span>
            </div>
            <div style="display:flex; justify-content:space-between; font-size:16px; font-weight:700; border-top:1px solid var(--border-color); padding-top:6px; margin-top:6px;">
              <span>Total Pedido:</span>
              <span id="total-order-label" class="tabular-nums" style="color:var(--color-secondary);">${formatearMonedaRD(subtotal)}</span>
            </div>
          </div>

          <button type="submit" class="btn-primary" style="padding:14px;">Confirmar Pedido</button>
        </form>
      </div>
    `;

    checkoutModal.style.display = 'flex';

    document.getElementById('close-checkout-modal').addEventListener('click', () => {
      checkoutModal.style.display = 'none';
    });

    const deliverySelect = document.getElementById('cust-delivery');
    const shippingBox = document.getElementById('shipping-address-box');
    const deliveryFeeLabel = document.getElementById('delivery-fee-label');
    const totalOrderLabel = document.getElementById('total-order-label');

    deliverySelect.addEventListener('change', () => {
      const isShip = deliverySelect.value === 'envio_nacional';
      shippingBox.style.display = isShip ? 'block' : 'none';
      const fee = isShip ? 250.00 : 0;
      deliveryFeeLabel.textContent = isShip ? formatearMonedaRD(250) : 'Gratis';
      totalOrderLabel.textContent = formatearMonedaRD(subtotal + fee);
    });

    document.getElementById('checkout-form').addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitButton = e.currentTarget.querySelector('button[type="submit"]');
      submitButton.disabled = true;
      let currentUser;
      try {
        currentUser = await AuthService.obtenerUsuarioActual();
      } catch (error) {
        submitButton.disabled = false;
        showToast(error.message || 'No se pudo verificar tu cuenta.', 'warning');
        return;
      }

      if (!currentUser || currentUser.id !== user.id) {
        checkoutModal.style.display = 'none';
        redirectToRegistration();
        return;
      }

      const name = document.getElementById('cust-name').value.trim();
      const phone = document.getElementById('cust-phone').value.trim();
      const email = document.getElementById('cust-email').value.trim();
      const delivery = deliverySelect.value;
      const payment = document.getElementById('cust-payment').value;

      const orderId = 'FILO-' + Math.floor(1000 + Math.random() * 9000);
      const fee = delivery === 'envio_nacional' ? 250.00 : 0;
      const total = subtotal + fee;

      const newOrder = {
        id: orderId,
        customerId: currentUser.id,
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
        deliveryType: delivery,
        shippingAddress: delivery === 'envio_nacional' ? {
          street: customer.calle,
          houseNumber: customer.numeroCasa,
          sector: customer.sector,
          municipality: customer.municipio,
          province: customer.provincia,
          reference: customer.referencia
        } : null,
        paymentMethod: payment,
        items: [...cart],
        subtotal,
        shippingFee: fee,
        total,
        status: 'pendiente',
        createdAt: new Date().toISOString(),
        timeline: [
          { status: 'pendiente', timestamp: new Date().toISOString(), note: 'Pedido recibido a través del catálogo web.' }
        ]
      };

      // Disminuir existencias de inventario
      let products = DB.getProducts();
      cart.forEach((it) => {
        const prod = products.find(p => p.id === it.productId);
        if (prod) {
          const v = prod.variants.find(vr => vr.id === it.variantId);
          if (v) {
            v.stock = Math.max(0, v.stock - it.quantity);
          }
        }
      });
      DB.saveProducts(products);

      let orders = DB.getOrders();
      orders.unshift(newOrder);
      DB.saveOrders(orders);

      DB.saveCart([]);
      updateCartUI();

      showOrderSuccess(newOrder);
    });
  }

  function showOrderSuccess(order) {
    const waText = encodeURIComponent(
      `¡Hola Filo e Lana! He registrado el pedido *${order.id}* por un total de ${formatearMonedaRD(order.total)}. Cliente: ${order.customerName}. Quedo a la espera de confirmación.`
    );

    checkoutModal.innerHTML = `
      <div class="modal-content" style="max-width: 520px; padding: 32px; text-align:center;" onclick="event.stopPropagation()">
        <img src="../../assets/img/logo.jpeg" alt="Logo" style="width:60px; height:60px; border-radius:50%; margin:0 auto 12px; object-fit:contain; border:2px solid var(--border-color); padding:2px;">
        <h2 style="font-size:26px;">¡Pedido Recibido con Éxito!</h2>
        <p style="font-size:14px; color:var(--color-text-muted); margin: 6px 0 16px;">
          Identificador de pedido: <strong style="color:var(--color-secondary); font-family:var(--font-sans);">${order.id}</strong>
        </p>

        <div style="background:var(--bg-subtle); padding:16px; border-radius:var(--radius-sm); text-align:left; font-size:12px; margin-bottom:20px;">
          <div><strong>Cliente:</strong> ${order.customerName}</div>
          <div><strong>Modalidad:</strong> ${order.deliveryType === 'retiro_tienda' ? 'Retiro en tienda Filo e Lana' : 'Envío a domicilio'}</div>
          <div><strong>Total:</strong> ${formatearMonedaRD(order.total)}</div>
        </div>

        <a href="https://wa.me/18090000000?text=${waText}" target="_blank" class="btn-primary" style="display:block; text-align:center; text-decoration:none; margin-bottom: 10px; background:#25D366;">
          Confirmar Pedido por WhatsApp
        </a>

        <button class="tab-btn" id="btn-track-success" style="width:100%; padding:10px;">
          Ver Seguimiento en Vivo
        </button>
      </div>
    `;

    document.getElementById('btn-track-success').addEventListener('click', () => {
      checkoutModal.style.display = 'none';
      currentView = 'seguimiento';
      renderCurrentView();
    });
  }

  // =========================================================================
  // VISTA 2: SEGUIMIENTO DE PEDIDOS
  // =========================================================================
  function renderTrackingView() {
    const orders = DB.getOrders();
    const demoOrder = orders[0] || null;

    mainContent.innerHTML = `
      <section style="padding: 50px 0;">
        <div class="container" style="max-width: 800px;">
          <div style="text-align:center; margin-bottom: 30px;">
            <div class="kicker">Servicio al Cliente · Consulta en Tiempo Real</div>
            <h2>Seguimiento de tu Pedido</h2>
            <p style="color:var(--color-text-muted); font-size:14px; margin-top:6px;">
              Ingresa tu código de pedido (ej. <strong>FILO-1042</strong>) o tu teléfono de compra.
            </p>

            <div style="display:flex; gap:8px; max-width:400px; margin: 20px auto 10px;">
              <input type="text" id="track-search-input" class="form-control" placeholder="Ej: FILO-1042">
              <button class="btn-secondary" id="btn-search-track" style="width:auto; padding:0 20px;">Buscar</button>
            </div>

            <div style="font-size:12px; color:var(--color-text-muted);">
              Pedidos de prueba: 
              ${orders.slice(0, 3).map(o => `
                <button type="button" class="tab-btn" data-track-id="${o.id}" style="padding:2px 8px; margin:0 2px;">
                  #${o.id}
                </button>
              `).join('')}
            </div>
          </div>

          <div id="track-result-container">
            ${demoOrder ? renderTrackingDetails(demoOrder) : ''}
          </div>
        </div>
      </section>
    `;

    document.getElementById('btn-search-track').addEventListener('click', () => {
      const q = document.getElementById('track-search-input').value.trim().toUpperCase();
      const ord = orders.find(o => o.id === q || o.customerPhone.includes(q));
      const res = document.getElementById('track-result-container');
      if (ord) {
        res.innerHTML = renderTrackingDetails(ord);
      } else {
        res.innerHTML = `
          <div style="text-align:center; padding:40px; background:#fff; border:1px solid var(--border-color); border-radius:var(--radius-md);">
            <p style="font-size:16px; font-weight:600;">No se encontró ningún pedido</p>
            <p style="font-size:12px; color:var(--color-text-muted); margin-top:4px;">Verifica el formato del código.</p>
          </div>
        `;
      }
    });

    document.querySelectorAll('[data-track-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-track-id');
        const ord = orders.find(o => o.id === id);
        if (ord) {
          document.getElementById('track-result-container').innerHTML = renderTrackingDetails(ord);
        }
      });
    });
  }

  function renderTrackingDetails(order) {
    const statuses = ['pendiente', 'confirmado', 'en_preparacion', 'listo_retiro', 'entregado'];
    const currentIdx = Math.max(0, statuses.indexOf(order.status));

    return `
      <div style="background:#fff; border:1px solid var(--border-color); border-radius:var(--radius-lg); padding:30px; box-shadow:var(--shadow-sm);">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-color); padding-bottom:16px; margin-bottom:20px;">
          <div>
            <div style="font-size:11px; text-transform:uppercase; color:var(--color-primary); font-weight:600;">Pedido Registrado</div>
            <h3 style="font-size:24px; color:var(--color-secondary);">#${order.id}</h3>
            <div style="font-size:12px; color:var(--color-text-muted);">${order.customerName} · ${order.deliveryType === 'retiro_tienda' ? 'Retiro en Tienda' : 'Envío Nacional'}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:12px; color:var(--color-text-muted);">Total (DOP):</div>
            <div style="font-size:22px; font-weight:700;">${formatearMonedaRD(order.total)}</div>
          </div>
        </div>

        <!-- Barra de Progreso -->
        <div style="display:grid; grid-template-columns: repeat(5, 1fr); gap:8px; text-align:center; margin-bottom: 30px;">
          ${[
            { id: 'pendiente', label: 'Recibido' },
            { id: 'confirmado', label: 'Confirmado' },
            { id: 'en_preparacion', label: 'En Preparación' },
            { id: 'listo_retiro', label: 'Listo / Enviado' },
            { id: 'entregado', label: 'Entregado' }
          ].map((st, i) => `
            <div>
              <div style="width:28px; height:28px; border-radius:50%; margin: 0 auto 6px; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; ${
                i <= currentIdx ? 'background:var(--color-secondary); color:#fff;' : 'background:#eee; color:#888;'
              }">
                ${i + 1}
              </div>
              <div style="font-size:11px; font-weight:600; color:${i === currentIdx ? 'var(--color-secondary)' : 'var(--color-text-main)'};">${st.label}</div>
            </div>
          `).join('')}
        </div>

        <!-- Lista de Artículos -->
        <div style="border-top:1px solid var(--border-color); padding-top:16px;">
          <h4 style="font-size:14px; margin-bottom:10px;">Artículos Solicitados:</h4>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${order.items.map(it => `
              <div style="display:flex; justify-content:space-between; font-size:12px; background:var(--bg-subtle); padding:10px; border-radius:var(--radius-sm);">
                <span>${it.productName} (${it.variantColorName}) x${it.quantity}</span>
                <strong>${formatearMonedaRD(it.unitPrice * it.quantity)}</strong>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Historial -->
        <div style="margin-top:20px; font-size:12px; color:var(--color-text-muted);">
          <strong>Historial de eventos:</strong>
          <ul style="margin-top:6px; padding-left:18px;">
            ${order.timeline.map(e => `
              <li>${new Date(e.timestamp).toLocaleDateString('es-DO')} - ${e.note}</li>
            `).join('')}
          </ul>
        </div>
      </div>
    `;
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
});

