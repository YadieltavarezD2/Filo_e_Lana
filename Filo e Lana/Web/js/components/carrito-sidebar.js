
/* =========================================================
   Filo e Lana - Carrito Sidebar reutilizable
   ========================================================= */

(() => {
    "use strict";

    // Buscar los elementos que ya existen en el HTML.
    let drawer = document.getElementById("cart-drawer");
    let backdrop = document.getElementById("cart-drawer-backdrop");

    // Si la página no tiene el carrito en su HTML,
    // insertar una estructura básica como alternativa.
    if (!drawer || !backdrop) {

        const carritoHTML = `
            <div
                id="cart-drawer-backdrop"
                class="cart-drawer-backdrop"
                aria-hidden="true">
            </div>

            <aside
                id="cart-drawer"
                class="cart-drawer"
                aria-label="Tu cesta de compra"
                aria-hidden="true">

                <div class="drawer-head">
                    <h3>Tu Cesta de Compra</h3>

                    <button
                        id="btn-close-cart"
                        class="close-btn"
                        type="button"
                        aria-label="Cerrar cesta">
                        &times;
                    </button>
                </div>

                <div id="cart-drawer-items" class="drawer-body"></div>

                <div class="drawer-foot">
                    <div>
                        <span>Subtotal:</span>
                        <strong id="cart-drawer-subtotal">
                            RD$ 0.00
                        </strong>
                    </div>

                    <button
                        id="btn-checkout-drawer"
                        class="btn-primary"
                        type="button">
                        Tramitar Pedido
                    </button>
                </div>

            </aside>
        `;

        document.body.insertAdjacentHTML("beforeend", carritoHTML);

        drawer = document.getElementById("cart-drawer");
        backdrop = document.getElementById("cart-drawer-backdrop");
    }

    // Abrir carrito.
    function abrirCarrito() {

        drawer.classList.add("open");
        backdrop.classList.add("open");

        drawer.setAttribute("aria-hidden", "false");
        backdrop.setAttribute("aria-hidden", "false");

        document.dispatchEvent(
            new CustomEvent("carrito:abrir")
        );
    }

    // Cerrar carrito.
    function cerrarCarrito() {

        drawer.classList.remove("open");
        backdrop.classList.remove("open");

        drawer.setAttribute("aria-hidden", "true");
        backdrop.setAttribute("aria-hidden", "true");

        document.dispatchEvent(
            new CustomEvent("carrito:cerrar")
        );
    }

    // Alternar entre abierto y cerrado.
    function alternarCarrito() {

        if (drawer.classList.contains("open")) {
            cerrarCarrito();
        } else {
            abrirCarrito();
        }
    }

    // Escuchar los clics en todo el documento.
    document.addEventListener("click", (event) => {

        const objetivo = event.target;

        // Abrir desde el botón del header.
        if (objetivo.closest("#cart-toggle-btn")) {
            event.preventDefault();
            alternarCarrito();
            return;
        }

        // Cerrar desde el botón de cierre.
        if (
            objetivo.closest("#btn-close-cart") ||
            objetivo.closest("#close-cart-drawer")
        ) {
            cerrarCarrito();
            return;
        }

        // Cerrar al pulsar el fondo.
        if (objetivo.closest("#cart-drawer-backdrop")) {
            cerrarCarrito();
        }

    });

    // Cerrar con Escape.
    document.addEventListener("keydown", (event) => {

        if (
            event.key === "Escape" &&
            drawer.classList.contains("open")
        ) {
            cerrarCarrito();
        }

    });

    // Funciones disponibles globalmente.
    window.abrirCarrito = abrirCarrito;
    window.cerrarCarrito = cerrarCarrito;

})();
