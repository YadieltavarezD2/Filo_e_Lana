import { AuthService } from '../services/auth-service.js';
import { UsuarioService } from '../services/usuario-service.js';

const CART_KEY = 'filo_web_cart_dop';
const ORDERS_KEY = 'filo_web_orders_dop';
const accountLayout = document.querySelector('.account-layout');
let currentUser = null;
let notificationTimer = null;
let currentUsuario = null;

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
document.querySelectorAll('.menu-item[data-section]').forEach((button) => {
    button.addEventListener('click', () => {
        const sectionId = button.dataset.section;

        showSection(sectionId, button);
    });
});

function configurarNavegacion() {
    const menu = document.querySelector('.account-menu');

    if (!menu) return;

    menu.addEventListener('click', (event) => {
        // Detectar el botón aunque se haga clic en su icono o texto.
        const button = event.target.closest('.menu-item[data-section]');

        if (!button) return;

        const sectionId = button.dataset.section;

        showSection(sectionId, button);
    });
}


function populateProfile(usuario) {
    document.getElementById('account-name').textContent =
        `${usuario.nombre} ${usuario.apellido || ''}`.trim();

    document.getElementById('account-email').textContent =
        currentUser.email || '';

    document.getElementById('nombre').value = usuario.nombre || '';
    document.getElementById('apellido').value = usuario.apellido || '';
    document.getElementById('correo').value = currentUser.email || '';
    document.getElementById('telefono').value = usuario.telefono || '';
}


function renderAddresses() {
    const list = document.getElementById('listaDirecciones');
    const address = currentUsuario;

    const hasAddress = address && (
        address.provincia ||
        address.municipio ||
        address.sector ||
        address.calle ||
        address.numeroCasa ||
        address.referencia
    );

    if (!hasAddress) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-map-marker-alt"></i>
                <h3>No tienes una dirección guardada</h3>
                <p>Agrega una dirección para recibir tus pedidos.</p>
            </div>
        `;
        return;
    }

    list.innerHTML = `
        <article class="address-card">
            <div class="address-info">
                <span class="address-tag">Dirección principal</span>

                <h3>${escapeHtml(address.calle || 'Sin calle')}</h3>

                <p>${escapeHtml(address.numeroCasa || '')}</p>
                <p>${escapeHtml(address.sector || '')}</p>

                <p>
                    ${escapeHtml(address.municipio || '')},
                    ${escapeHtml(address.provincia || '')}
                </p>

                <p>${escapeHtml(address.referencia || '')}</p>
            </div>

            <div class="address-actions">
                <button class="btn-edit" type="button" data-edit-address>
                    <i class="fas fa-edit"></i> Editar
                </button>
            </div>
        </article>
    `;
}


function closeAddressForm() {
    document.getElementById('formDireccion').reset();

    document.getElementById('formularioDireccion').style.display = 'none';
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

function openAddressForm() {
    const form = document.getElementById('formDireccion');

    form.reset();

    document.getElementById('tituloFormulario').textContent = 'Editar dirección';

    document.getElementById('provincia').value = currentUsuario.provincia || '';
    document.getElementById('municipio').value = currentUsuario.municipio || '';
    document.getElementById('sector').value = currentUsuario.sector || '';
    document.getElementById('calle').value = currentUsuario.calle || '';
    document.getElementById('numeroCasa').value = currentUsuario.numeroCasa || '';
    document.getElementById('referencia').value = currentUsuario.referencia || '';

    document.getElementById('formularioDireccion').style.display = 'block';

    document.getElementById('formularioDireccion')
        .scrollIntoView({ behavior: 'smooth', block: 'start' });
}


async function initializeAccount() {
    try {
        // 1. Comprobar si existe una sesión
        currentUser = await AuthService.obtenerUsuarioActual();

        if (!currentUser) {
            const returnTo = `${window.location.pathname}${window.location.search}`;
            window.location.replace(`Login.html?returnTo=${encodeURIComponent(returnTo)}`);
            return;
        }

        // 2. Obtener los datos del usuario desde public.usuarios
        currentUsuario = await UsuarioService.obtenerMiUsuario();

        if (!currentUsuario) {
            throw new Error('No se encontraron tus datos de usuario.');
        }

        // 3. Mostrar la página de cuenta
        accountLayout.hidden = false;

        // 4. Mostrar los datos personales
        populateProfile(currentUsuario);

        // 5. Mostrar la dirección principal
        renderAddresses();

        // 6. Cargar carrito e historial de pedidos
        renderCart();
        renderOrders();

        // 7. Mostrar la sección personal inicialmente
        showSection(
            'personal',
            document.querySelector('[data-section="personal"]')
        );

    } catch (error) {
        console.error('Error al inicializar Mi Cuenta:', error);

        showMessage(
            error.message || 'No se pudo cargar tu cuenta.',
            'error'
        );

        if (accountLayout) {
            accountLayout.style.display = 'none';
        }
    }
}


document.getElementById('formPersonal').addEventListener('submit', async (event) => {
    event.preventDefault();

    const datos = {
        nombre: document.getElementById('nombre').value.trim(),
        apellido: document.getElementById('apellido').value.trim(),
        telefono: document.getElementById('telefono').value.trim()
    };

    try {
        currentUsuario = await UsuarioService.actualizarMisDatos(datos);

        populateProfile(currentUsuario);

        showMessage('Información personal actualizada correctamente.');

    } catch (error) {
        console.error('Error al actualizar información personal:', error);

        showMessage(
            error.message || 'No se pudieron guardar tus datos.',
            'error'
        );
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

// Abrir formulario de dirección
document.getElementById('btnAgregarDireccion')
    .addEventListener('click', openAddressForm);


// Cancelar formulario
const btnCancelarDireccion = document.getElementById('cancelarDireccion');

if (btnCancelarDireccion) {
    btnCancelarDireccion.addEventListener('click', closeAddressForm);
}


// Guardar dirección
document.getElementById('formDireccion')
    .addEventListener('submit', async (event) => {

        event.preventDefault();

        const datos = {
            provincia: document.getElementById('provincia').value.trim(),
            municipio: document.getElementById('municipio').value.trim(),
            sector: document.getElementById('sector').value.trim(),
            calle: document.getElementById('calle').value.trim(),
            numero_casa: document.getElementById('numeroCasa').value.trim(),
            referencia: document.getElementById('referencia').value.trim()
        };

        try {
            currentUsuario = await UsuarioService.actualizarMisDatos(datos);

            renderAddresses();
            closeAddressForm();

            showMessage('Dirección guardada correctamente.');

        } catch (error) {
            console.error('Error al guardar dirección:', error);

            showMessage(
                error.message || 'No se pudo guardar la dirección.',
                'error'
            );
        }
    });


// Editar dirección existente
document.getElementById('listaDirecciones')
    .addEventListener('click', (event) => {

        if (event.target.closest('[data-edit-address]')) {
            openAddressForm();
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



