
import { CarritoService } from "../../services/carrito-service.js";
import { AuthService } from "../../services/auth-service.js";

// Elementos de la página
const contenedorItems = document.getElementById("cart-page-items");
const contadorProductos = document.getElementById("cart-page-count");
const subtotalElemento = document.getElementById("cart-page-subtotal");
const totalElemento = document.getElementById("cart-page-total");
const botonCheckout = document.getElementById("btn-checkout-page");

let usuarioActual = null;

// Formato de moneda dominicana
function formatearPrecio(precio) {
    return new Intl.NumberFormat("es-DO", {
        style: "currency",
        currency: "DOP"
    }).format(precio);
}

// Evita que los datos de la BD puedan interpretarse como HTML
function escaparHTML(texto = "") {
    return String(texto).replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caracter]);
}

// Muestra el carrito vacío
function mostrarCarritoVacio(mensaje = "Tu cesta está vacía.") {
    contenedorItems.innerHTML = `
        <div class="cart-page-empty">
            <h2>${escaparHTML(mensaje)}</h2>
            <p>¡Encuentra tus hilos, lanas y materiales favoritos!</p>
            <a href="./catalogo.html" class="btn-primary">
                Explorar catálogo
            </a>
        </div>
    `;

    contadorProductos.textContent = "0";
    subtotalElemento.textContent = formatearPrecio(0);
    totalElemento.textContent = formatearPrecio(0);
    botonCheckout.disabled = true;
}

// Dibuja los productos en la página
function renderizarCarrito(carrito) {
    if (!carrito || !carrito.items || carrito.items.length === 0) {
        mostrarCarritoVacio();
        return;
    }

    let cantidadTotal = 0;

    const html = carrito.items.map(item => {
        const variante = item.variante;
        const producto = variante?.producto;

        if (!variante || !producto) {
            return "";
        }

        const nombre = producto.nombre || "Producto";
        const imagen = variante.imagenUrl || producto.imagenUrl || "";
        const precio = Number(variante.precio || 0);
        const cantidad = Number(item.cantidad || 1);
        const subtotalItem = precio * cantidad;

        cantidadTotal += cantidad;

        const opciones = [
            variante.color,
            variante.tamano,
            variante.presentacion
        ].filter(Boolean);

        return `
            <article class="cart-item-row cart-page-item">
                <img
                    class="cart-item-img"
                    src="${escaparHTML(imagen)}"
                    alt="${escaparHTML(nombre)}"
                    onerror="this.style.display='none'"
                >

                <div class="cart-item-info">
                    <h3>${escaparHTML(nombre)}</h3>

                    <p>${escaparHTML(opciones.join(" · ") || "Sin variantes")}</p>

                    <p>${formatearPrecio(precio)} por unidad</p>

                    <strong>${formatearPrecio(subtotalItem)}</strong>
                </div>

                <div class="cart-item-actions">
                    <div class="qty-control">
                        <button
                            type="button"
                            class="qty-btn"
                            data-accion="disminuir"
                            data-id="${item.id}"
                            aria-label="Disminuir cantidad"
                        >−</button>

                        <span class="qty-val">${cantidad}</span>

                        <button
                            type="button"
                            class="qty-btn"
                            data-accion="aumentar"
                            data-id="${item.id}"
                            aria-label="Aumentar cantidad"
                        >+</button>
                    </div>

                    <button
                        type="button"
                        class="cart-remove"
                        data-accion="eliminar"
                        data-id="${item.id}"
                    >
                        Eliminar
                    </button>
                </div>
            </article>
        `;
    }).join("");

    contenedorItems.innerHTML = html || `
        <p>No hay productos disponibles en tu cesta.</p>
    `;

    const subtotal = Number(CarritoService.calcularTotal(carrito) || 0);

    contadorProductos.textContent = cantidadTotal;
    subtotalElemento.textContent = formatearPrecio(subtotal);
    totalElemento.textContent = formatearPrecio(subtotal);

    botonCheckout.disabled = carrito.items.length === 0;
}

// Consulta el carrito del usuario en Supabase
async function cargarCarrito() {
    try {
        contenedorItems.innerHTML = "<p>Cargando tu cesta...</p>";

        usuarioActual = await AuthService.obtenerUsuarioActual();

        if (!usuarioActual) {
            mostrarCarritoVacio("Inicia sesión para ver tu cesta.");
            return;
        }

        const carrito = await CarritoService.obtenerCarritoActivo(
            usuarioActual.id
        );

        renderizarCarrito(carrito);

    } catch (error) {
        console.error("Error al cargar el carrito:", error);
        contenedorItems.innerHTML = `
            <p>No pudimos cargar tu cesta. Inténtalo nuevamente.</p>
        `;
    }
}

// Ejecuta las acciones de los botones
contenedorItems.addEventListener("click", async (event) => {
    const boton = event.target.closest("[data-accion][data-id]");

    if (!boton || !usuarioActual) return;

    const accion = boton.dataset.accion;
    const itemId = Number(boton.dataset.id);

    try {
        boton.disabled = true;

        const carritoActual = await CarritoService.obtenerCarritoActivo(
            usuarioActual.id
        );

        const item = carritoActual?.items.find(
            elemento => elemento.id === itemId
        );

        if (!item) {
            await cargarCarrito();
            return;
        }

        if (accion === "aumentar") {
            await CarritoService.actualizarCantidad(
                usuarioActual.id,
                itemId,
                item.cantidad + 1
            );
        }

        if (accion === "disminuir") {
            if (item.cantidad <= 1) {
                await CarritoService.eliminarProducto(
                    usuarioActual.id,
                    itemId
                );
            } else {
                await CarritoService.actualizarCantidad(
                    usuarioActual.id,
                    itemId,
                    item.cantidad - 1
                );
            }
        }

        if (accion === "eliminar") {
            await CarritoService.eliminarProducto(
                usuarioActual.id,
                itemId
            );
        }

        const carritoActualizado = await CarritoService.obtenerCarritoActivo(
            usuarioActual.id
        );

        renderizarCarrito(carritoActualizado);

        // Notifica al carrito lateral para mantener ambos sincronizados
       document.dispatchEvent(new CustomEvent("carrito:actualizado", {
    detail: { carrito: carritoActualizado }
}));

    } catch (error) {
        console.error("Error al modificar el carrito:", error);
        alert(error.message || "No se pudo modificar el producto.");
    } finally {
        boton.disabled = false;
    }
});

// Si el carrito cambia desde el sidebar, actualizamos esta página
document.addEventListener("carrito:actualizado", (event) => {
    if (event.detail?.carrito) {
        renderizarCarrito(event.detail.carrito);
    }
});

// Ir al checkout desde la página del carrito
document.getElementById("btn-checkout-page")
    ?.addEventListener("click", () => {

        window.location.href = "/pages/tienda/Checkout.html";

    });

    

// Carga inicial
cargarCarrito();

