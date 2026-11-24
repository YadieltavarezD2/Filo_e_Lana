import { AuthService } from '../services/auth-service.js';

const CART_KEY = 'filo_web_cart_dop';
const ORDERS_KEY = 'filo_web_orders_dop';
const accountLayout = document.querySelector('.account-layout');
let currentUser = null;
let addresses = [];
let editingAddress = null;
let notificationTimer = null;

function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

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

function readStoredArray(key) {
    const raw = localStorage.getItem(key);
    if (!raw) return [];

    const value = JSON.parse(raw);
    if (!Array.isArray(value)) {
        throw new Error('Los datos guardados en este navegador no tienen un formato válido.');
    }
    return value;
}

function saveStoredArray(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function showSection(id, button) {
    document.querySelectorAll('.account-section').forEach((section) => {
        section.style.display = section.id === id ? 'block' : 'none';
    });
    document.querySelectorAll('.menu-item[data-section]').forEach((item) => {
        item.classList.toggle('active', item === button);
    });
}

function populateProfile() {
    const metadata = currentUser.user_metadata || {};
    const fullName = metadata.full_name || metadata.nombre_completo || '';
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    const firstName = metadata.first_name || parts.shift() || '';
    const lastName = metadata.last_name || parts.join(' ');
    const displayName = [firstName, lastName].filter(Boolean).join(' ') || currentUser.email;

    document.getElementById('account-name').textContent = displayName;
    document.getElementById('account-email').textContent = currentUser.email || '';
    document.getElementById('nombre').value = firstName;
    document.getElementById('apellido').value = lastName;
    document.getElementById('correo').value = currentUser.email || '';
    document.getElementById('telefono').value = metadata.phone || metadata.telefono || '';
}

function renderAddresses() {
    const list = document.getElementById('listaDirecciones');
    if (addresses.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-map-marker-alt"></i>
                <h3>No tienes direcciones guardadas</h3>
                <p>Agrega una dirección para recibir tus pedidos.</p>
            </div>`;
        return;
    }

    list.innerHTML = addresses.map((address, index) => `
        <article class="address-card">
            <div class="address-info">
                <span class="address-tag">${index === 0 ? 'Dirección principal' : 'Dirección guardada'}</span>
                <h3>${escapeHtml(address.nombre)}</h3>
                <p><i class="fas fa-phone"></i>${escapeHtml(address.telefono)}</p>
                <p><i class="fas fa-map-marker-alt"></i>${escapeHtml(address.provincia)}, ${escapeHtml(address.municipio)}</p>
                <p><i class="fas fa-truck"></i>${escapeHtml(address.empresa)} · ${escapeHtml(address.sucursal)}</p>
            </div>
            <div class="address-actions">
                <button class="btn-edit" type="button" data-edit-address="${index}"><i class="fas fa-edit"></i> Editar</button>
                <button class="btn-delete" type="button" data-delete-address="${index}"><i class="fas fa-trash"></i> Eliminar</button>
            </div>
        </article>`).join('');
}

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

function openAddressForm(address = null, index = null) {
    const form = document.getElementById('formDireccion');
    editingAddress = index;
    form.reset();
    document.getElementById('tituloFormulario').textContent = address ? 'Editar dirección' : 'Agregar dirección';
    if (address) {
        document.getElementById('nombreDestinatario').value = address.nombre;
        document.getElementById('telefonoDestinatario').value = address.telefono;
        document.getElementById('provincia').value = address.provincia;
        document.getElementById('municipio').value = address.municipio;
        document.getElementById('empresaTransporte').value = address.empresa;
        document.getElementById('sucursalDestino').value = address.sucursal;
    }
    document.getElementById('formularioDireccion').style.display = 'block';
    document.getElementById('formularioDireccion').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closeAddressForm() {
    document.getElementById('formularioDireccion').style.display = 'none';
    document.getElementById('formDireccion').reset();
    editingAddress = null;
}

async function initializeAccount() {
    try {
        currentUser = await AuthService.obtenerUsuarioActual();
        if (!currentUser) {
            const returnTo = `${window.location.pathname}${window.location.search}`;
            window.location.replace(`Login.html?returnTo=${encodeURIComponent(returnTo)}`);
            return;
        }

        accountLayout.hidden = false;
        populateProfile();
        const savedAddresses = currentUser.user_metadata?.addresses || [];
        if (!Array.isArray(savedAddresses)) {
            throw new Error('Las direcciones guardadas en tu cuenta no tienen un formato válido.');
        }
        addresses = savedAddresses;
        renderAddresses();
        renderCart();
        renderOrders();
        showSection('personal', document.querySelector('[data-section="personal"]'));
    } catch (error) {
        showMessage(error.message || 'No se pudo cargar tu cuenta.', 'error');
        if (accountLayout) accountLayout.style.display = 'none';
    }
}

document.querySelectorAll('.menu-item[data-section]').forEach((button) => {
    button.addEventListener('click', () => showSection(button.dataset.section, button));
});

document.getElementById('formPersonal').addEventListener('submit', async (event) => {
    event.preventDefault();
    const firstName = document.getElementById('nombre').value.trim();
    const lastName = document.getElementById('apellido').value.trim();
    const phone = document.getElementById('telefono').value.trim();

    try {
        currentUser = await AuthService.actualizarPerfil({
            ...currentUser.user_metadata,
            first_name: firstName,
            last_name: lastName,
            full_name: `${firstName} ${lastName}`.trim(),
            nombre_completo: `${firstName} ${lastName}`.trim(),
            phone,
            telefono: phone
        });
        populateProfile();
        showMessage('Información personal actualizada.');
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

document.getElementById('btnAgregarDireccion').addEventListener('click', () => openAddressForm());
document.getElementById('cancelarDireccion').addEventListener('click', closeAddressForm);

document.getElementById('formDireccion').addEventListener('submit', async (event) => {
    event.preventDefault();
    const editing = editingAddress !== null;
    const address = {
        nombre: document.getElementById('nombreDestinatario').value.trim(),
        telefono: document.getElementById('telefonoDestinatario').value.trim(),
        provincia: document.getElementById('provincia').value.trim(),
        municipio: document.getElementById('municipio').value.trim(),
        empresa: document.getElementById('empresaTransporte').value,
        sucursal: document.getElementById('sucursalDestino').value.trim()
    };

    const updatedAddresses = [...addresses];
    if (editingAddress === null) updatedAddresses.push(address);
    else updatedAddresses[editingAddress] = address;

    try {
        currentUser = await AuthService.actualizarPerfil({
            ...currentUser.user_metadata,
            addresses: updatedAddresses
        });
        addresses = updatedAddresses;
        renderAddresses();
        closeAddressForm();
        showMessage(editing ? 'Dirección actualizada.' : 'Dirección guardada.');
    } catch (error) {
        showMessage(error.message || 'No se pudo guardar la dirección.', 'error');
    }
});

document.getElementById('listaDirecciones').addEventListener('click', async (event) => {
    const editButton = event.target.closest('[data-edit-address]');
    if (editButton) {
        const index = Number(editButton.dataset.editAddress);
        openAddressForm(addresses[index], index);
        return;
    }

    const deleteButton = event.target.closest('[data-delete-address]');
    if (deleteButton) {
        const index = Number(deleteButton.dataset.deleteAddress);
        if (!window.confirm('¿Deseas eliminar esta dirección?')) return;
        const updatedAddresses = addresses.filter((_, addressIndex) => addressIndex !== index);
        try {
            currentUser = await AuthService.actualizarPerfil({
                ...currentUser.user_metadata,
                addresses: updatedAddresses
            });
            addresses = updatedAddresses;
            renderAddresses();
            showMessage('Dirección eliminada.');
        } catch (error) {
            showMessage(error.message || 'No se pudo eliminar la dirección.', 'error');
        }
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
