
import { CarritoService } from "../services/carrito-service.js";
import { AuthService } from "../services/auth-service.js";

(() => {
    "use strict";

    // HTML reutilizable de la cesta.
    const sidebarHTML = `
        <div
            id="cart-drawer-backdrop"
            class="cart-drawer-backdrop"
            aria-hidden="true">
        </div>

        <aside
            id="cart-drawer"
            class="cart-drawer"
            aria-label="Cesta de compra"
            aria-hidden="true">

            <div class="drawer-head">

                <h3 style="font-size: 18px;">
                    Tu Cesta de Compra
                </h3>

                <button
                    id="btn-close-cart"
                    class="close-btn"
                    style="position: static;"
                    type="button"
                    aria-label="Cerrar cesta">
                    &times;
                </button>

            </div>

            <div
                id="cart-drawer-items"
                class="drawer-body">
            </div>

          <div class="drawer-foot">

    <div class="cart-subtotal">
        <span>Subtotal:</span>
        <strong
            id="cart-drawer-subtotal"
            class="price tabular-nums">
            RD$ 0.00
        </strong>
    </div>

    <div class="cart-shipping-info">
        Retiro en tienda gratuito en Piantini o envío express nacional (+RD$ 250.00).
    </div>

    <button
        id="btn-checkout-drawer"
        class="btn-primary"
        type="button">
        Tramitar Pedido
    </button>

    <a
        href="/pages/tienda/Carrito.html"
        class="cart-view-full">
        Ver cesta completa →
    </a>

</div>
       </aside>
    `;

    // Crear el sidebar únicamente si no existe.
    if (!document.getElementById("cart-drawer")) {
        document.body.insertAdjacentHTML("beforeend", sidebarHTML);
    }

    const drawer = document.getElementById("cart-drawer");
    const backdrop = document.getElementById("cart-drawer-backdrop");
    const contenedorItems = document.getElementById("cart-drawer-items");
    const subtotalElemento = document.getElementById("cart-drawer-subtotal");

    if (!drawer || !backdrop || !contenedorItems || !subtotalElemento) {
        console.error("No se pudieron inicializar los elementos de la cesta.");
        return;
    }

    let carritoActual = null;
    let cargando = false;

    // Ir al checkout desde el sidebar
// Ir al checkout desde el sidebar
document.getElementById("btn-checkout-drawer")
    ?.addEventListener("click", () => {

        if (!carritoActual?.items?.length) {
            mostrarMensaje("Agrega productos a tu cesta antes de tramitar el pedido.");
            return;
        }

        window.location.href = "/pages/tienda/Checkout.html";
    });

    function formatearPrecio(precio) {
        return new Intl.NumberFormat("es-DO", {
            style: "currency",
            currency: "DOP"
        }).format(precio);
    }

    function escaparHTML(valor) {
        return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[caracter]);
    }

    function mostrarMensaje(mensaje) {

        contenedorItems.innerHTML = `
            <div class="cart-empty">
                <p>${escaparHTML(mensaje)}</p>
            </div>
        `;

        subtotalElemento.textContent = formatearPrecio(0);
    }

    function renderizarCarrito(carrito) {

        carritoActual = carrito;

        if (!carrito?.items?.length) {
            mostrarMensaje("Tu cesta está vacía.");
            return;
        }

        contenedorItems.innerHTML = carrito.items.map(item => {

            const variante = item.variante;
            const producto = variante?.producto;

            const nombre = producto?.nombre ?? "Producto";
            const imagen = variante?.imagenUrl || producto?.imagenUrl || "";
            const precio = variante?.precio ?? 0;
            const cantidad = item.cantidad ?? 1;

            const detalles = [
                variante?.color,
                variante?.tamano,
                variante?.presentacion
            ].filter(Boolean).join(" · ");

            return `
                <article class="cart-item-row">

                    <div>
                        ${
                            imagen
                                ? `<img
                                    class="cart-item-img"
                                    src="${escaparHTML(imagen)}"
                                    alt="${escaparHTML(nombre)}">`
                                : `<div class="cart-item-img">Sin imagen</div>`
                        }
                    </div>

                    <div class="cart-item-info">

                        <h4>${escaparHTML(nombre)}</h4>

                        <p class="cart-item-variant">
                            ${escaparHTML(detalles || "Variante estándar")}
                        </p>

                        <strong>${formatearPrecio(precio)}</strong>

                       <div class="cart-item-actions">
    <div class="qty-control">
      <button
                                type="button"
                                class="qty-btn"
                                data-accion="disminuir"
                                data-id="${item.id}">
                                −
                            </button>

                            <span class="qty-val">${cantidad}</span>

                            <button
                                type="button"
                                class="qty-btn"
                                data-accion="aumentar"
                                data-id="${item.id}">
                                +
                            </button>
    </div>

    <button
        type="button"
        class="cart-remove"
        data-accion="eliminar"
        data-id="${item.id}"
        aria-label="Eliminar producto">
        <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
        Eliminar
    </button>
</div>

                </article>
            `;

        }).join("");

        subtotalElemento.textContent = formatearPrecio(
            CarritoService.calcularTotal(carrito)
        );
    }

    async function cargarCarrito() {

        if (cargando) return;

        cargando = true;
        mostrarMensaje("Cargando tu cesta...");

        try {

            const usuario = await AuthService.obtenerUsuarioActual();

            if (!usuario) {
                carritoActual = null;
                mostrarMensaje("Inicia sesión para consultar tu cesta.");
                return;
            }

            const carrito = await CarritoService.obtenerCarritoActivo(usuario.id);

            renderizarCarrito(carrito);

        } catch (error) {

            console.error("Error al cargar la cesta:", error);
            mostrarMensaje("No pudimos cargar tu cesta. Inténtalo nuevamente.");

        } finally {
            cargando = false;
        }
    }

    function abrirCarrito() {

        drawer.classList.add("open");
        backdrop.classList.add("open");

        drawer.setAttribute("aria-hidden", "false");
        backdrop.setAttribute("aria-hidden", "false");

        document.dispatchEvent(new CustomEvent("carrito:abrir"));
    }

    function cerrarCarrito() {

        drawer.classList.remove("open");
        backdrop.classList.remove("open");

        drawer.setAttribute("aria-hidden", "true");
        backdrop.setAttribute("aria-hidden", "true");

        document.dispatchEvent(new CustomEvent("carrito:cerrar"));
    }

    function alternarCarrito() {

        if (drawer.classList.contains("open")) {
            cerrarCarrito();
        } else {
            abrirCarrito();
        }
    }

    document.addEventListener("carrito:abrir", cargarCarrito);

    document.addEventListener("carrito:actualizado", event => {
        renderizarCarrito(event.detail?.carrito ?? null);
    });

    document.addEventListener("click", async event => {

        const objetivo = event.target;

        if (!(objetivo instanceof Element)) return;

        if (objetivo.closest("#cart-toggle-btn")) {
            event.preventDefault();
            alternarCarrito();
            return;
        }

        if (
            objetivo.closest("#btn-close-cart") ||
            objetivo.closest("#close-cart-drawer")
        ) {
            cerrarCarrito();
            return;
        }

        if (objetivo.closest("#cart-drawer-backdrop")) {
            cerrarCarrito();
            return;
        }

       const boton = objetivo.closest("[data-accion][data-id]");

// El sidebar solamente procesa sus propios botones.
if (!boton || !drawer.contains(boton)) return;

        const accion = boton.dataset.accion;
        const itemId = Number(boton.dataset.id);

        if (!Number.isInteger(itemId) || itemId <= 0) return;

        boton.disabled = true;

        try {

            const usuario = await AuthService.obtenerUsuarioActual();

            if (!usuario) {
                mostrarMensaje("Inicia sesión para modificar tu cesta.");
                return;
            }

            const item = carritoActual?.items?.find(
                elemento => elemento.id === itemId
            );

            if (!item) {
                await cargarCarrito();
                return;
            }

            let carrito;

            if (accion === "aumentar") {

                carrito = await CarritoService.actualizarCantidad(
                    usuario.id,
                    itemId,
                    item.cantidad + 1
                );

            } else if (accion === "disminuir") {

                carrito = item.cantidad <= 1
                    ? await CarritoService.eliminarProducto(usuario.id, itemId)
                    : await CarritoService.actualizarCantidad(
                        usuario.id,
                        itemId,
                        item.cantidad - 1
                    );

            } else if (accion === "eliminar") {

                carrito = await CarritoService.eliminarProducto(
                    usuario.id,
                    itemId
                );

            } else {
                return;
            }

            renderizarCarrito(carrito);

            document.dispatchEvent(
                new CustomEvent("carrito:actualizado", {
                    detail: { carrito }
                })
            );

        } catch (error) {

            console.error("Error al modificar la cesta:", error);
            alert(error.message || "No se pudo modificar la cesta.");

        } finally {
            boton.disabled = false;
        }
    });

    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            drawer.classList.contains("open")
        ) {
            cerrarCarrito();
        }
    });

    window.abrirCarrito = abrirCarrito;
    window.cerrarCarrito = cerrarCarrito;

})();

