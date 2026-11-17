
/* =========================================
   FILO E LANA - MI CUENTA
   ========================================= */


/* =========================================
   1. FUNCIONES GENERALES
   ========================================= */

// Mostrar notificaciones
function mostrarMensaje(mensaje, tipo = "success") {
    let notificacion = document.getElementById("notificacion");

    if (!notificacion) {
        notificacion = document.createElement("div");
        notificacion.id = "notificacion";
        document.body.appendChild(notificacion);
    }

    notificacion.textContent = mensaje;
    notificacion.className = "notificacion " + tipo;
    notificacion.style.display = "block";

    clearTimeout(window.temporizadorNotificacion);

    window.temporizadorNotificacion = setTimeout(() => {
        notificacion.style.display = "none";
    }, 3000);
}


/* =========================================
   2. NAVEGACIÓN ENTRE APARTADOS
   ========================================= */

function mostrarSeccion(id, boton) {

    document.querySelectorAll(".account-section").forEach(seccion => {
        seccion.style.display = "none";
    });

    document.querySelectorAll(".menu-item").forEach(item => {
        item.classList.remove("active");
    });

    const seccionSeleccionada = document.getElementById(id);

    if (seccionSeleccionada) {
        seccionSeleccionada.style.display = "block";
    }

    if (boton) {
        boton.classList.add("active");
    }
}


/* =========================================
   3. INFORMACIÓN PERSONAL
   ========================================= */

const formPersonal = document.getElementById("formPersonal");

if (formPersonal) {
    formPersonal.addEventListener("submit", function(e) {
        e.preventDefault();

        const nombre = document.getElementById("nombre").value.trim();
        const apellido = document.getElementById("apellido").value.trim();
        const correo = document.getElementById("correo").value.trim();
        const telefono = document.getElementById("telefono").value.trim();

        if (!nombre || !apellido || !correo || !telefono) {
            mostrarMensaje("Completa todos los campos.", "error");
            return;
        }

        mostrarMensaje("Información actualizada correctamente.");
    });
}


/* =========================================
   4. SEGURIDAD - CONTRASEÑA
   ========================================= */

const formSeguridad = document.getElementById("formSeguridad");

if (formSeguridad) {
    formSeguridad.addEventListener("submit", function(e) {
        e.preventDefault();

        const actual = document.getElementById("contrasenaActual").value;
        const nueva = document.getElementById("nuevaContrasena").value;
        const repetir = document.getElementById("repetirContrasena").value;

        if (nueva.length < 8) {
            mostrarMensaje(
                "La nueva contraseña debe tener al menos 8 caracteres.",
                "error"
            );
            return;
        }

        if (nueva !== repetir) {
            mostrarMensaje(
                "Las nuevas contraseñas no coinciden.",
                "error"
            );
            return;
        }

        if (actual === nueva) {
            mostrarMensaje(
                "La nueva contraseña debe ser diferente a la actual.",
                "error"
            );
            return;
        }

        mostrarMensaje(
            "Formulario validado. La actualización real requiere conexión con el servidor."
        );

        formSeguridad.reset();
    });
}


/* =========================================
   5. MIS DIRECCIONES
   ========================================= */

let direcciones = [
    {
        nombre: "María Cliente",
        telefono: "809-000-0000",
        provincia: "Santo Domingo",
        municipio: "Distrito Nacional",
        empresa: "",
        sucursal: ""
    }
];

let indiceDireccionEditada = null;

const formDireccion = document.getElementById("formDireccion");
const formularioDireccion = document.getElementById("formularioDireccion");
const listaDirecciones = document.getElementById("listaDirecciones");


// Abrir formulario para agregar dirección
function abrirFormularioDireccion() {

    indiceDireccionEditada = null;

    formDireccion.reset();

    document.getElementById("tituloFormulario").textContent =
        "Agregar dirección";

    formularioDireccion.style.display = "block";

    formularioDireccion.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// Mostrar direcciones
function renderizarDirecciones() {

    if (!listaDirecciones) return;

    if (direcciones.length === 0) {
        listaDirecciones.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-map-marker-alt"></i>
                <h3>No tienes direcciones guardadas</h3>
                <p>Agrega una dirección para recibir tus pedidos.</p>
            </div>
        `;
        return;
    }

    listaDirecciones.innerHTML = direcciones.map((direccion, indice) => `
        <div class="address-card">

            <div class="address-info">

                <span class="address-tag">
                    ${indice === 0 ? "Dirección principal" : "Dirección guardada"}
                </span>

                <h3>${escaparHTML(direccion.nombre)}</h3>

                <p>
                    <i class="fas fa-phone"></i>
                    ${escaparHTML(direccion.telefono)}
                </p>

                <p>
                    <i class="fas fa-map-marker-alt"></i>
                    ${escaparHTML(direccion.provincia)},
                    ${escaparHTML(direccion.municipio)}
                </p>

                <p>
                    <i class="fas fa-truck"></i>
                    ${escaparHTML(direccion.empresa || "Empresa pendiente")}
                    ${direccion.sucursal ? " - " + escaparHTML(direccion.sucursal) : ""}
                </p>

            </div>

            <div class="address-actions">

                <button class="btn-edit"
                        type="button"
                        onclick="editarDireccion(${indice})">
                    <i class="fas fa-edit"></i> Editar
                </button>

                <button class="btn-delete"
                        type="button"
                        onclick="eliminarDireccion(${indice})">
                    <i class="fas fa-trash"></i> Eliminar
                </button>

            </div>

        </div>
    `).join("");
}


// Guardar dirección
if (formDireccion) {

    formDireccion.addEventListener("submit", function(e) {
        e.preventDefault();

        const direccion = {
            nombre: document.getElementById("nombreDestinatario").value.trim(),
            telefono: document.getElementById("telefonoDestinatario").value.trim(),
            provincia: document.getElementById("provincia").value.trim(),
            municipio: document.getElementById("municipio").value.trim(),
            empresa: document.getElementById("empresaTransporte").value,
            sucursal: document.getElementById("sucursalDestino").value.trim()
        };

        if (
            !direccion.nombre ||
            !direccion.telefono ||
            !direccion.provincia ||
            !direccion.municipio ||
            !direccion.empresa ||
            !direccion.sucursal
        ) {
            mostrarMensaje("Completa todos los campos de la dirección.", "error");
            return;
        }

        if (indiceDireccionEditada !== null) {

            direcciones[indiceDireccionEditada] = direccion;

            mostrarMensaje("Dirección actualizada correctamente.");

        } else {

            direcciones.push(direccion);

            mostrarMensaje("Dirección agregada correctamente.");
        }

        renderizarDirecciones();

        formularioDireccion.style.display = "none";

        formDireccion.reset();

        indiceDireccionEditada = null;
    });
}


// Editar dirección
function editarDireccion(indice) {

    const direccion = direcciones[indice];

    if (!direccion) return;

    indiceDireccionEditada = indice;

    document.getElementById("nombreDestinatario").value = direccion.nombre;
    document.getElementById("telefonoDestinatario").value = direccion.telefono;
    document.getElementById("provincia").value = direccion.provincia;
    document.getElementById("municipio").value = direccion.municipio;
    document.getElementById("empresaTransporte").value = direccion.empresa;
    document.getElementById("sucursalDestino").value = direccion.sucursal;

    document.getElementById("tituloFormulario").textContent =
        "Editar dirección";

    formularioDireccion.style.display = "block";

    formularioDireccion.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// Eliminar dirección
function eliminarDireccion(indice) {

    const confirmar = confirm(
        "¿Estás seguro de que deseas eliminar esta dirección?"
    );

    if (!confirmar) return;

    direcciones.splice(indice, 1);

    renderizarDirecciones();

    mostrarMensaje("Dirección eliminada correctamente.");
}


// Cancelar formulario
function cancelarDireccion() {

    formularioDireccion.style.display = "none";

    formDireccion.reset();

    indiceDireccionEditada = null;
}


/* =========================================
   6. MI CARRITO
   ========================================= */

// Productos de demostración.
// Sustituir por los productos reales del carrito.
let carrito = [];

const listaCarrito = document.getElementById("listaCarrito");
const resumenCarrito = document.getElementById("resumenCarrito");


// Mostrar carrito
function renderizarCarrito() {

    if (!listaCarrito) return;

    if (carrito.length === 0) {

        listaCarrito.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shopping-cart"></i>
                <h3>Tu carrito está vacío</h3>
                <p>Explora nuestra tienda y encuentra tus productos favoritos.</p>
                <a href="index.html" class="btn-primary">Ir a la tienda</a>
            </div>
        `;

        if (resumenCarrito) {
            resumenCarrito.style.display = "none";
        }

        return;
    }

    listaCarrito.innerHTML = carrito.map((producto, indice) => `
        <div class="cart-product">

            <div class="cart-product-info">
                <h3>${escaparHTML(producto.nombre)}</h3>
                <p>Precio: RD$ ${producto.precio.toFixed(2)}</p>

                <div class="cart-quantity">
                    <button type="button"
                            onclick="cambiarCantidad(${indice}, -1)">−</button>

                    <span>${producto.cantidad}</span>

                    <button type="button"
                            onclick="cambiarCantidad(${indice}, 1)">+</button>
                </div>
            </div>

            <div>
                <strong>
                    RD$ ${(producto.precio * producto.cantidad).toFixed(2)}
                </strong>

                <button type="button"
                        class="btn-delete"
                        onclick="eliminarProductoCarrito(${indice})">
                    Eliminar
                </button>
            </div>

        </div>
    `).join("");

    const subtotal = carrito.reduce((total, producto) => {
        return total + producto.precio * producto.cantidad;
    }, 0);

    document.getElementById("subtotalCarrito").textContent =
        "RD$ " + subtotal.toFixed(2);

    document.getElementById("totalCarrito").textContent =
        "RD$ " + subtotal.toFixed(2);

    if (resumenCarrito) {
        resumenCarrito.style.display = "block";
    }
}


// Cambiar cantidad
function cambiarCantidad(indice, cambio) {

    if (!carrito[indice]) return;

    carrito[indice].cantidad += cambio;

    if (carrito[indice].cantidad <= 0) {
        carrito.splice(indice, 1);
    }

    renderizarCarrito();
}


// Eliminar producto
function eliminarProductoCarrito(indice) {

    carrito.splice(indice, 1);

    renderizarCarrito();

    mostrarMensaje("Producto eliminado del carrito.");
}


// Continuar compra
function irAlPago() {

    if (carrito.length === 0) {
        mostrarMensaje("Tu carrito está vacío.", "error");
        return;
    }

    mostrarMensaje(
        "El proceso de pago debe conectarse con el sistema de compras."
    );
}


/* =========================================
   7. MIS PEDIDOS
   ========================================= */

// Los pedidos reales deben cargarse desde el servidor.
function mostrarPedidos() {

    const listaPedidos = document.getElementById("listaPedidos");

    if (!listaPedidos) return;

    // Mientras no existan pedidos reales, se muestra el estado vacío.
    listaPedidos.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-box-open"></i>
            <h3>Aún no tienes pedidos</h3>
            <p>
                Cuando realices una compra, podrás consultar aquí
                su información.
            </p>
        </div>
    `;
}


/* =========================================
   8. MÉTODOS DE PAGO
   ========================================= */

// La información bancaria debe configurarse con los datos reales.
// No se deben almacenar datos de tarjetas en este archivo.


/* =========================================
   9. CERRAR SESIÓN
   ========================================= */

function cerrarSesion() {

    const confirmar = confirm("¿Deseas cerrar sesión?");

    if (confirmar) {

        // Para una tienda conectada, aquí se debe cerrar
        // la sesión real desde el servidor.

        window.location.href = "login.html";
    }
}


/* =========================================
   10. PROTECCIÓN DE TEXTO HTML
   ========================================= */

function escaparHTML(valor) {

    return String(valor).replace(/[&<>"']/g, caracter => {
        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return caracteres[caracter];
    });
}


/* =========================================
   11. INICIALIZACIÓN
   ========================================= */

document.addEventListener("DOMContentLoaded", function() {

    // Mostrar información personal al entrar.
    mostrarSeccion(
        "personal",
        document.querySelector(".menu-item")
    );

    // Dibujar direcciones iniciales.
    renderizarDirecciones();

    // Dibujar carrito.
    renderizarCarrito();

    // Mostrar pedidos.
    mostrarPedidos();

});
