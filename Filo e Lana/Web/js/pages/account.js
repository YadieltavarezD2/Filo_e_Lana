
import { AuthService } from '../services/auth-service.js';
import { UsuarioService } from '../services/usuario-service.js';
import { CarritoService } from '../services/carrito-service.js';
import { PedidoService } from '../services/pedido-service.js';
import { DetallePedidoService } from '../services/detalle-pedido-service.js';

const accountLayout = document.querySelector('.account-layout');

let currentUser = null;
let currentUsuario = null;
let notificationTimer = null;

// ============================================
// UTILIDADES
// ============================================

function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

function formatearMoneda(valor) {
    return new Intl.NumberFormat('es-DO', {
        style: 'currency',
        currency: 'DOP'
    }).format(Number(valor) || 0);
}

function formatearFecha(fecha) {
    if (!fecha) return 'Fecha no disponible';

    return new Date(fecha).toLocaleDateString('es-DO', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });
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

    notificationTimer = setTimeout(() => {
        notification.classList.remove('visible');
    }, 4000);
}

// ============================================
// NAVEGACIÓN
// ============================================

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
        showSection(button.dataset.section, button);
    });
});

// ============================================
// PERFIL DEL USUARIO
// ============================================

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

// ============================================
// DIRECCIONES
// ============================================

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

// ============================================
// CARRITO DE COMPRAS - SUPABASE
// ============================================

function renderCart(carrito) {
    const list = document.getElementById('listaCarrito');
    const summary = document.getElementById('resumenCarrito');

    const items = carrito?.items || [];

    if (items.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shopping-cart"></i>
                <h3>Tu carrito está vacío</h3>
                <p>Explora nuestra tienda y encuentra tus productos favoritos.</p>
                <a href="Index.html" class="btn-primary">Ir a la tienda</a>
            </div>
        `;

        summary.style.display = 'none';
        return;
    }

    list.innerHTML = items.map((item) => {
        const variante = item.variante;
        const producto = variante?.producto;

        const nombreProducto = producto?.nombre || 'Producto';
        const precio = Number(variante?.precio || 0);
        const cantidad = Number(item.cantidad || 0);
        const stock = Number(variante?.stock || 0);

        const caracteristicas = [
            variante?.color,
            variante?.tamano,
            variante?.presentacion
        ].filter(Boolean).join(' · ');

        return `
            <article class="cart-product">
                <div class="cart-product-info">
                    <h3>${escapeHtml(nombreProducto)}</h3>

                    <p>
                        ${escapeHtml(caracteristicas || 'Variante estándar')}
                        · ${formatearMoneda(precio)} c/u
                    </p>

                    <div class="cart-quantity">
                        <button
                            type="button"
                            data-cart-delta="-1"
                            data-cart-item-id="${escapeHtml(item.id)}"
                            aria-label="Quitar una unidad">
                            −
                        </button>

                        <span>${cantidad}</span>

                        <button
                            type="button"
                            data-cart-delta="1"
                            data-cart-item-id="${escapeHtml(item.id)}"
                            aria-label="Agregar una unidad"
                            ${cantidad >= stock ? 'disabled' : ''}>
                            +
                        </button>
                    </div>
                </div>

                <div class="cart-product-total">
                    <strong>${formatearMoneda(precio * cantidad)}</strong>

                    <button
                        type="button"
                        class="btn-delete"
                        data-remove-cart-item="${escapeHtml(item.id)}">
                        Eliminar
                    </button>
                </div>
            </article>
        `;
    }).join('');

    const subtotal = CarritoService.calcularTotal(carrito);

    document.getElementById('subtotalCarrito').textContent =
        formatearMoneda(subtotal);

    document.getElementById('totalCarrito').textContent =
        formatearMoneda(subtotal);

    summary.style.display = 'block';
}

async function cargarCarrito() {
    try {
        const carrito = await CarritoService.obtenerCarritoActivo(currentUser.id);

        renderCart(carrito);

        return carrito;
    } catch (error) {
        console.error('Error al cargar el carrito:', error);

        document.getElementById('listaCarrito').innerHTML = `
            <div class="empty-state">
                <h3>No se pudo cargar tu carrito</h3>
                <p>Inténtalo nuevamente.</p>
            </div>
        `;

        document.getElementById('resumenCarrito').style.display = 'none';

        throw error;
    }
}

// ============================================
// HISTORIAL DE PEDIDOS - SUPABASE
// ============================================

function obtenerNombreEstado(estado) {
    const estados = {
        PENDIENTE: 'Pendiente',
        CONFIRMADO: 'Confirmado',
        EN_PREPARACION: 'En preparación',
        LISTO_PARA_RETIRAR: 'Listo para retirar',
        ENVIADO: 'Enviado',
        ENTREGADO: 'Entregado',
        CANCELADO: 'Cancelado'
    };

    return estados[estado] || estado || 'Pendiente';
}

function renderOrders(pedidos) {
    const list = document.getElementById('listaPedidos');

    if (!pedidos || pedidos.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-box-open"></i>
                <h3>Aún no tienes pedidos</h3>
                <p>Cuando realices una compra, podrás consultar aquí su información.</p>
            </div>
        `;
        return;
    }

    list.innerHTML = pedidos.map((pedido) => {
        const detalles = pedido.detalles || [];

        return `
            <article class="account-order">
                <div class="account-order-heading">
                    <div>
                        <h3>
                            Pedido ${escapeHtml(
                                pedido.codigoPedido || pedido.id
                            )}
                        </h3>

                        <p>${escapeHtml(formatearFecha(pedido.fechaPedido))}</p>
                    </div>

                    <span class="address-tag">
                        ${escapeHtml(obtenerNombreEstado(pedido.estado))}
                    </span>
                </div>

                <ul>
                    ${
                        detalles.length > 0
                            ? detalles.map((detalle) => `
                                <li>
                                    ${escapeHtml(detalle.nombreProducto)}
                                    ${detalle.color ? ` · ${escapeHtml(detalle.color)}` : ''}
                                    · ${Number(detalle.cantidad)} ×
                                    ${formatearMoneda(detalle.precioUnitario)}
                                </li>
                            `).join('')
                            : '<li>No hay detalles disponibles para este pedido.</li>'
                    }
                </ul>

                <p class="account-order-total">
                    <strong>Total: ${formatearMoneda(pedido.total)}</strong>
                </p>
            </article>
        `;
    }).join('');
}

async function cargarPedidos() {
    try {
        // Obtener únicamente los pedidos del usuario autenticado.
        const pedidos = await PedidoService.obtenerMisPedidos();

        // Obtener los detalles de cada pedido.
        const pedidosConDetalles = await Promise.all(
            pedidos.map(async (pedido) => {
                try {
                    const detalles = await DetallePedidoService.obtenerDetalles(
                        pedido.id
                    );

                    return {
                        ...pedido,
                        detalles
                    };
                } catch (error) {
                    console.error(
                        `No se pudieron cargar los detalles del pedido ${pedido.id}:`,
                        error
                    );

                    return {
                        ...pedido,
                        detalles: []
                    };
                }
            })
        );

        renderOrders(pedidosConDetalles);

        return pedidosConDetalles;
    } catch (error) {
        console.error('Error al cargar los pedidos:', error);

        document.getElementById('listaPedidos').innerHTML = `
            <div class="empty-state">
                <h3>No se pudo cargar tu historial</h3>
                <p>Inténtalo nuevamente.</p>
            </div>
        `;

        throw error;
    }
}

// ============================================
// INICIALIZAR MI CUENTA
// ============================================

async function initializeAccount() {
    try {
        // 1. Comprobar si existe una sesión.
        currentUser = await AuthService.obtenerUsuarioActual();

        if (!currentUser) {
            const returnTo =
                `${window.location.pathname}${window.location.search}`;

            window.location.replace(
                `Login.html?returnTo=${encodeURIComponent(returnTo)}`
            );

            return;
        }

        // 2. Obtener los datos del usuario desde public.usuarios.
        currentUsuario = await UsuarioService.obtenerMiUsuario();

        if (!currentUsuario) {
            throw new Error('No se encontraron tus datos de usuario.');
        }

        // 3. Mostrar la página de cuenta.
        accountLayout.hidden = false;

        // 4. Mostrar los datos personales.
        populateProfile(currentUsuario);

        // 5. Mostrar la dirección principal.
        renderAddresses();

        // 6. Cargar carrito e historial desde Supabase.
        await Promise.allSettled([
            cargarCarrito(),
            cargarPedidos()
        ]);

        // 7. Mostrar inicialmente la sección personal.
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

// ============================================
// ACTUALIZAR INFORMACIÓN PERSONAL
// ============================================

document.getElementById('formPersonal').addEventListener(
    'submit',
    async (event) => {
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
    }
);

// ============================================
// CAMBIAR CONTRASEÑA
// ============================================

document.getElementById('formSeguridad').addEventListener(
    'submit',
    async (event) => {
        event.preventDefault();

        const currentPassword =
            document.getElementById('contrasenaActual').value;

        const newPassword =
            document.getElementById('nuevaContrasena').value;

        const confirmation =
            document.getElementById('repetirContrasena').value;

        if (newPassword.length < 8) {
            showMessage(
                'La nueva contraseña debe tener al menos 8 caracteres.',
                'error'
            );
            return;
        }

        if (newPassword !== confirmation) {
            showMessage('Las nuevas contraseñas no coinciden.', 'error');
            return;
        }

        if (currentPassword === newPassword) {
            showMessage(
                'La nueva contraseña debe ser diferente a la actual.',
                'error'
            );
            return;
        }

        try {
            const supabase = await AuthService.obtenerCliente();

            const { error: verifyError } =
                await supabase.auth.signInWithPassword({
                    email: currentUser.email,
                    password: currentPassword
                });

            if (verifyError) {
                throw new Error('La contraseña actual no es correcta.');
            }

            await AuthService.actualizarPassword(newPassword);

            document.getElementById('formSeguridad').reset();

            showMessage('Contraseña actualizada correctamente.');

        } catch (error) {
            showMessage(
                error.message || 'No se pudo actualizar la contraseña.',
                'error'
            );
        }
    }
);

// ============================================
// DIRECCIONES
// ============================================

// Abrir formulario de dirección.
document.getElementById('btnAgregarDireccion')
    .addEventListener('click', openAddressForm);

// Cancelar formulario.
const btnCancelarDireccion =
    document.getElementById('cancelarDireccion');

if (btnCancelarDireccion) {
    btnCancelarDireccion.addEventListener('click', closeAddressForm);
}

// Guardar dirección.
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
            currentUsuario =
                await UsuarioService.actualizarMisDatos(datos);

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

// Editar dirección existente.
document.getElementById('listaDirecciones')
    .addEventListener('click', (event) => {
        if (event.target.closest('[data-edit-address]')) {
            openAddressForm();
        }
    });

// ============================================
// EVENTOS DEL CARRITO
// ============================================

document.getElementById('listaCarrito')
    .addEventListener('click', async (event) => {
        const deltaButton = event.target.closest('[data-cart-delta]');
        const removeButton = event.target.closest('[data-remove-cart-item]');

        if (!deltaButton && !removeButton) return;

        try {
            const itemId = removeButton
                ? removeButton.dataset.removeCartItem
                : deltaButton.dataset.cartItemId;

            if (removeButton) {
                await CarritoService.eliminarProducto(
                    currentUser.id,
                    itemId
                );

                showMessage('Producto eliminado del carrito.');

            } else {
                // Obtener el carrito actualizado para encontrar el artículo.
                const carrito =
                    await CarritoService.obtenerCarritoActivo(currentUser.id);

                const item = carrito?.items.find(
                    (elemento) => String(elemento.id) === String(itemId)
                );

                if (!item) {
                    throw new Error('No se encontró el producto en tu carrito.');
                }

                const nuevaCantidad =
                    item.cantidad + Number(deltaButton.dataset.cartDelta);

                if (nuevaCantidad <= 0) {
                    await CarritoService.eliminarProducto(
                        currentUser.id,
                        itemId
                    );
                } else {
                    await CarritoService.actualizarCantidad(
                        currentUser.id,
                        itemId,
                        nuevaCantidad
                    );
                }
            }

            await cargarCarrito();

        } catch (error) {
            console.error('Error al actualizar el carrito:', error);

            showMessage(
                error.message || 'No se pudo actualizar el carrito.',
                'error'
            );
        }
    });

// ============================================
// CONTINUAR AL PAGO
// ============================================

document.getElementById('irAlPago')
    .addEventListener('click', async () => {
        try {
            const carrito =
                await CarritoService.obtenerCarritoActivo(currentUser.id);

            if (!carrito || carrito.items.length === 0) {
                showMessage('Tu carrito está vacío.', 'error');
                return;
            }

            window.location.assign('catalogo.html?checkout=1');

        } catch (error) {
            console.error('Error al consultar el carrito:', error);

            showMessage(
                error.message || 'No se pudo consultar tu carrito.',
                'error'
            );
        }
    });

// ============================================
// CERRAR SESIÓN
// ============================================

document.getElementById('logout-button')
    .addEventListener('click', async () => {
        if (!window.confirm('¿Deseas cerrar sesión?')) return;

        try {
            await AuthService.cerrarSesion();

            window.location.assign('Index.html');

        } catch (error) {
            showMessage(
                error.message || 'No se pudo cerrar la sesión.',
                'error'
            );
        }
    });

// ============================================
// INICIO
// ============================================

initializeAccount();
