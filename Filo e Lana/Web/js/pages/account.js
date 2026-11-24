/** Controla Mi cuenta: valida la sesión y presenta datos, una dirección, carrito y pedidos locales. */
import { AuthService } from '../services/auth-service.js';
import { PerfilService } from '../services/perfil-service.js';
import { UsuarioService } from '../services/usuario-service.js';

const CART_KEY = 'filo_web_cart_dop';
const ORDERS_KEY = 'filo_web_orders_dop';
const accountLayout = document.querySelector('.account-layout');
let currentUser = null;
let currentCustomer = null;
let notificationTimer = null;

/** Escapa texto del usuario antes de insertarlo en el HTML de la cuenta. */
function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

/** Muestra una notificación accesible y la oculta después de unos segundos. */
function showMessage(message, type = 'success') {
    let notification = document.getElementById('account-notification');
    if (!notification) {
        notification = document.createElement('div');
        notification.id = 'account-notification';
        notification.setAttribute('role', 'status');
        notification.setAttribute('aria-live', 'polite');
        document.body.appendChild(notification);
    }

    notification.textContent = message;
    notification.dataset.type = type;
    notification.classList.add('visible');
    clearTimeout(notificationTimer);
    notificationTimer = setTimeout(() => notification.classList.remove('visible'), 4000);
}

/** Lee una lista de localStorage y falla explícitamente si sus datos no son válidos. */
function readStoredArray(key) {
    const raw = localStorage.getItem(key);
    if (!raw) return [];

    const value = JSON.parse(raw);
    if (!Array.isArray(value)) {
        throw new Error('Los datos guardados en este navegador no tienen un formato válido.');
    }
    return value;
}

/** Guarda una lista serializada en localStorage. */
function saveStoredArray(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

/** Muestra la sección seleccionada y sincroniza el estado activo del menú. */
function showSection(id, button) {
    document.querySelectorAll('.account-section').forEach((section) => {
        section.style.display = section.id === id ? 'block' : 'none';
    });
    document.querySelectorAll('.menu-item[data-section]').forEach((item) => {
        item.classList.toggle('active', item === button);
    });
}

/** Copia el registro de public.usuarios a los campos de información personal y dirección. */
function populateProfile() {
    const firstName = currentCustomer.nombre || '';
    const lastName = currentCustomer.apellido || '';
    const displayName = [firstName, lastName].filter(Boolean).join(' ') || currentUser.email;

    document.getElementById('account-name').textContent = displayName;
    document.getElementById('account-email').textContent = currentUser.email || '';
    document.getElementById('nombre').value = firstName;
    document.getElementById('apellido').value = lastName;
    document.getElementById('correo').value = currentUser.email || '';
    document.getElementById('telefono').value = currentCustomer.telefono || '';
    document.getElementById('provincia').value = currentCustomer.provincia || '';
    document.getElementById('municipio').value = currentCustomer.municipio || '';
    document.getElementById('sector').value = currentCustomer.sector || '';
    document.getElementById('calle').value = currentCustomer.calle || '';
    document.getElementById('numeroCasa').value = currentCustomer.numeroCasa || '';
    document.getElementById('referencia').value = currentCustomer.referencia || '';
}

/** Dibuja el carrito local y calcula sus importes para la cuenta actual. */
function renderCart() {
    const cart = readStoredArray(CART_KEY);
    const list = document.getElementById('listaCarrito');
    const summary = document.getElementById('resumenCarrito');

    if (cart.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shopping-cart"></i>
                <h3>Tu carrito está vacío</h3>
                <p>Explora nuestra tienda y encuentra tus productos favoritos.</p>
                <a href="Index.html" class="btn-primary">Ir a la tienda</a>
            </div>`;
        summary.style.display = 'none';
        return;
    }

    list.innerHTML = cart.map((item, index) => `
        <article class="cart-product">
            <div class="cart-product-info">
                <h3><a href="producto.html?id=${encodeURIComponent(item.productId)}">${escapeHtml(item.productName)}</a></h3>
                <p>${escapeHtml(item.variantColorName || '')} · RD$ ${Number(item.unitPrice).toFixed(2)} c/u</p>
                <div class="cart-quantity">
                    <button type="button" data-cart-delta="-1" data-cart-index="${index}" aria-label="Quitar una unidad">−</button>
                    <span>${Number(item.quantity)}</span>
                    <button type="button" data-cart-delta="1" data-cart-index="${index}" aria-label="Agregar una unidad">+</button>
                </div>
            </div>
            <div class="cart-product-total">
                <strong>RD$ ${(Number(item.unitPrice) * Number(item.quantity)).toFixed(2)}</strong>
                <button type="button" class="btn-delete" data-remove-cart-item="${index}">Eliminar</button>
            </div>
        </article>`).join('');

    const subtotal = cart.reduce((total, item) => total + Number(item.unitPrice) * Number(item.quantity), 0);
    document.getElementById('subtotalCarrito').textContent = `RD$ ${subtotal.toFixed(2)}`;
    document.getElementById('totalCarrito').textContent = `RD$ ${subtotal.toFixed(2)}`;
    summary.style.display = 'block';
}

/** Muestra únicamente los pedidos locales asociados al ID del usuario autenticado. */
function renderOrders() {
    const orders = readStoredArray(ORDERS_KEY)
        .filter((order) => order.customerId === currentUser.id);
    const list = document.getElementById('listaPedidos');

    if (orders.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-box-open"></i>
                <h3>Aún no tienes pedidos</h3>
                <p>Cuando realices una compra, podrás consultar aquí su información.</p>
            </div>`;
        return;
    }

    list.innerHTML = orders.map((order) => `
        <article class="account-order">
            <div class="account-order-heading">
                <div>
                    <h3>Pedido ${escapeHtml(order.id)}</h3>
                    <p>${escapeHtml(new Date(order.createdAt).toLocaleDateString('es-DO'))}</p>
                </div>
                <span class="address-tag">${escapeHtml(order.status || 'Pendiente')}</span>
            </div>
            <ul>${(order.items || []).map((item) => `
                <li>${escapeHtml(item.productName)} · ${Number(item.quantity)} × RD$ ${Number(item.unitPrice).toFixed(2)}</li>
            `).join('')}</ul>
            <p class="account-order-total"><strong>Total: RD$ ${Number(order.total).toFixed(2)}</strong></p>
        </article>`).join('');
}

/** Protege la página y carga los datos de cuenta antes de mostrar la sección solicitada. */
async function initializeAccount() {
    try {
        currentUser = await AuthService.obtenerUsuarioActual();
        if (!currentUser) {
            const returnTo = `${window.location.pathname}${window.location.search}`;
            window.location.replace(`Login.html?returnTo=${encodeURIComponent(returnTo)}`);
            return;
        }

        if (await PerfilService.tienePerfilActivo()) {
            window.location.replace('../panel/dashboard.html');
            return;
        }

        currentCustomer = await UsuarioService.obtenerUsuario(currentUser.id);
        accountLayout.hidden = false;
        populateProfile();
        renderCart();
        renderOrders();
        const requestedSection = new URLSearchParams(window.location.search).get('section');
        const initialButton = Array.from(
            document.querySelectorAll('.menu-item[data-section]')
        ).find((button) => button.dataset.section === requestedSection)
            || document.querySelector('[data-section="personal"]');
        showSection(initialButton.dataset.section, initialButton);
    } catch (error) {
        showMessage(error.message || 'No se pudo cargar tu cuenta.', 'error');
        if (accountLayout) accountLayout.style.display = 'none';
    }
}

// Conecta el menú de secciones y los formularios de datos personales y seguridad.
document.querySelectorAll('.menu-item[data-section]').forEach((button) => {
    button.addEventListener('click', () => showSection(button.dataset.section, button));
});

document.getElementById('formPersonal').addEventListener('submit', async (event) => {
    event.preventDefault();
    const firstName = document.getElementById('nombre').value.trim();
    const lastName = document.getElementById('apellido').value.trim();
    const phone = document.getElementById('telefono').value.trim();
    const datosCliente = {
        nombre: firstName,
        apellido: lastName,
        telefono: phone,
        provincia: document.getElementById('provincia').value.trim(),
        municipio: document.getElementById('municipio').value.trim(),
        sector: document.getElementById('sector').value.trim(),
        calle: document.getElementById('calle').value.trim(),
        numero_casa: document.getElementById('numeroCasa').value.trim(),
        referencia: document.getElementById('referencia').value.trim() || null
    };
    const requiredFields = [
        datosCliente.nombre,
        datosCliente.apellido,
        datosCliente.telefono,
        datosCliente.provincia,
        datosCliente.municipio,
        datosCliente.sector,
        datosCliente.calle,
        datosCliente.numero_casa
    ];
    if (requiredFields.some((value) => !value)) {
        showMessage('Completa tus datos personales y tu dirección de envío.', 'error');
        return;
    }

    try {
        currentCustomer = await UsuarioService.actualizarUsuario(currentUser.id, datosCliente);
        populateProfile();
        showMessage('Información personal y dirección actualizadas.');
    } catch (error) {
        showMessage(error.message || 'No se pudo actualizar tu información.', 'error');
    }
});

document.getElementById('formSeguridad').addEventListener('submit', async (event) => {
    event.preventDefault();
    const currentPassword = document.getElementById('contrasenaActual').value;
    const newPassword = document.getElementById('nuevaContrasena').value;
    const confirmation = document.getElementById('repetirContrasena').value;

    if (newPassword.length < 8) {
        showMessage('La nueva contraseña debe tener al menos 8 caracteres.', 'error');
        return;
    }
    if (newPassword !== confirmation) {
        showMessage('Las nuevas contraseñas no coinciden.', 'error');
        return;
    }
    if (currentPassword === newPassword) {
        showMessage('La nueva contraseña debe ser diferente a la actual.', 'error');
        return;
    }

    try {
        const supabase = await AuthService.obtenerCliente();
        const { error: verifyError } = await supabase.auth.signInWithPassword({
            email: currentUser.email,
            password: currentPassword
        });
        if (verifyError) throw new Error('La contraseña actual no es correcta.');

        await AuthService.actualizarPassword(newPassword);
        document.getElementById('formSeguridad').reset();
        showMessage('Contraseña actualizada correctamente.');
    } catch (error) {
        showMessage(error.message || 'No se pudo actualizar la contraseña.', 'error');
    }
});

document.getElementById('listaCarrito').addEventListener('click', (event) => {
    const deltaButton = event.target.closest('[data-cart-delta]');
    const removeButton = event.target.closest('[data-remove-cart-item]');
    if (!deltaButton && !removeButton) return;

    try {
        const cart = readStoredArray(CART_KEY);
        const index = Number((deltaButton || removeButton).dataset.cartIndex || (deltaButton || removeButton).dataset.removeCartItem);
        if (!cart[index]) return;

        if (removeButton) {
            cart.splice(index, 1);
        } else {
            cart[index].quantity += Number(deltaButton.dataset.cartDelta);
            if (cart[index].quantity <= 0) cart.splice(index, 1);
            else if (cart[index].quantity > cart[index].maxStock) {
                cart[index].quantity = cart[index].maxStock;
                showMessage('No puedes superar el inventario disponible.', 'error');
            }
        }

        saveStoredArray(CART_KEY, cart);
        renderCart();
    } catch (error) {
        showMessage(error.message || 'No se pudo actualizar el carrito.', 'error');
    }
});

document.getElementById('irAlPago').addEventListener('click', () => {
    try {
        if (readStoredArray(CART_KEY).length === 0) {
            showMessage('Tu carrito está vacío.', 'error');
            return;
        }
        const requiredFields = [
            currentCustomer?.nombre,
            currentCustomer?.apellido,
            currentCustomer?.telefono,
            currentCustomer?.provincia,
            currentCustomer?.municipio,
            currentCustomer?.sector,
            currentCustomer?.calle,
            currentCustomer?.numeroCasa
        ];
        if (requiredFields.some((value) => !String(value || '').trim())) {
            showSection('personal', document.querySelector('[data-section="personal"]'));
            showMessage('Completa tus datos personales y tu dirección antes de comprar.', 'error');
            return;
        }
        window.location.assign('catalogo.html?checkout=1');
    } catch (error) {
        showMessage(error.message || 'No se pudo leer el carrito.', 'error');
    }
});

document.getElementById('logout-button').addEventListener('click', async () => {
    if (!window.confirm('¿Deseas cerrar sesión?')) return;
    try {
        await AuthService.cerrarSesion();
        window.location.assign('Index.html');
    } catch (error) {
        showMessage(error.message || 'No se pudo cerrar la sesión.', 'error');
    }
});

initializeAccount();
