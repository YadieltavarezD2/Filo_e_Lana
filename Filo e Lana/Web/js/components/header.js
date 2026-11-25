
/* =========================================================
   Filo e Lana - Header reutilizable
   Autenticación, perfiles y contador de cesta
   ========================================================= */

(() => {
    "use strict";

    const projectRoot = window.location.pathname.includes("/pages/")
        ? "../../"
        : "./";

    const headerHTML = `
        <header class="site-header">
            <div class="container header-inner">

                <a class="brand-wrapper"
                   href="${projectRoot}index.html"
                   aria-label="Filo e Lana - Inicio">

                    <img
                        class="brand-logo-img"
                        src="${projectRoot}assets/img/logo.jpeg"
                        alt="Logo Filo e Lana">

                    <span style="font-family: var(--font-serif); font-size: 22px; font-weight: 700; color: var(--color-primary); letter-spacing: -0.02em;">
                        Filo e Lana
                    </span>
                </a>

                <ul class="nav-links">
                    <li>
                        <a href="Index.html" class="nav-btn" data-view="inicio">
                            Inicio
                        </a>
                    </li>

                    <li>
                        <a href="catalogo.html" class="nav-btn" data-view="catalogo">
                            Catálogo
                        </a>
                    </li>

                    <li>
                        <a href="nosotros.html" class="nav-btn" data-view="nosotros">
                            Nosotros
                        </a>
                    </li>

                    <li>
                        <a href="contacto.html" class="nav-btn" data-view="contacto">
                            Contacto
                        </a>
                    </li>
                </ul>

                <div class="header-actions">

                    <button
                        id="cart-toggle-btn"
                        class="cart-toggle-btn"
                        type="button"
                        aria-label="Abrir cesta de compra">

                        <span>CESTA</span>

                        <span
                            id="cart-count-badge"
                            class="badge-count tabular-nums">
                            0
                        </span>
                    </button>

                    <div class="account-auth-links" data-guest-auth-links>
                        <a href="${projectRoot}pages/tienda/Login.html?mode=login"
                           class="nav-btn">
                            Iniciar sesión
                        </a>

                        <a href="${projectRoot}pages/tienda/Login.html?mode=register"
                           class="nav-btn">
                            Registrarse
                        </a>
                    </div>

                    <a href="${projectRoot}pages/tienda/Mi_Cuenta.html"
                       class="nav-btn"
                       data-account-link
                       hidden>
                        Mi cuenta
                    </a>

                    <a href="${projectRoot}pages/panel/index.html"
                       class="nav-btn"
                       data-panel-link
                       hidden>
                        Ir al panel
                    </a>

                </div>
            </div>
        </header>
    `;

    function mostrar(elemento, visible) {
        if (!elemento) return;

        elemento.hidden = !visible;
        elemento.style.display = visible ? "" : "none";
    }

    function initializeHeader() {

        const container = document.getElementById("header-container");

        if (!container || container.dataset.headerLoaded === "true") {
            return;
        }

        container.innerHTML = headerHTML;
        container.dataset.headerLoaded = "true";

        const guestLinks = container.querySelector("[data-guest-auth-links]");
        const accountLink = container.querySelector("[data-account-link]");
        const panelLink = container.querySelector("[data-panel-link]");
        const cartCountBadge = container.querySelector("#cart-count-badge");

        // Resaltar la página actual.
        const rutaActual = window.location.pathname.toLowerCase();

        container.querySelectorAll(".nav-links a").forEach(link => {

            const destino = link.getAttribute("href").toLowerCase();

            if (rutaActual.endsWith("/" + destino.toLowerCase())) {
                link.classList.add("active");
                link.setAttribute("aria-current", "page");
            }
        });

        // Actualizar el contador de productos de la cesta.
        async function actualizarContadorCesta(carritoRecibido) {

            try {

                const { AuthService } =
                    await import("../services/auth-service.js");

                const { CarritoService } =
                    await import("../services/carrito-service.js");

                const usuario = await AuthService.obtenerUsuarioActual();

                if (!usuario) {
                    cartCountBadge.textContent = "0";
                    return;
                }

                const carrito = carritoRecibido !== undefined
                    ? carritoRecibido
                    : await CarritoService.obtenerCarritoActivo(usuario.id);

                const cantidadTotal = carrito?.items?.reduce(
                    (total, item) => total + Number(item.cantidad || 0),
                    0
                ) ?? 0;

                cartCountBadge.textContent = cantidadTotal;

            } catch (error) {

                console.error(
                    "Error al actualizar el contador de la cesta:",
                    error
                );
            }
        }

        // Actualizar el encabezado según la sesión y el perfil.
        async function actualizarEstado() {

            try {

                const { AuthService } =
                    await import("../services/auth-service.js");

                const { PerfilService } =
                    await import("../services/perfil-service.js");

                const user = await AuthService.obtenerUsuarioActual();

                if (!user) {
                    mostrar(guestLinks, true);
                    mostrar(accountLink, false);
                    mostrar(panelLink, false);
                    cartCountBadge.textContent = "0";
                    return;
                }

                mostrar(guestLinks, false);

                const perfil = await PerfilService.obtenerMiPerfil();

                if (!perfil) {
                    mostrar(accountLink, true);
                    mostrar(panelLink, false);
                    return;
                }

                const perfilActivo = perfil.estado === true;
                const rolActivo = perfil.rolEstado === true;

                const rolesAutorizados = [
                    "Administrador",
                    "Inventario",
                    "Ventas"
                ];

                const tienePermiso =
                    perfilActivo &&
                    rolActivo &&
                    rolesAutorizados.includes(perfil.rolNombre);

                mostrar(accountLink, true);
                mostrar(panelLink, tienePermiso);

            } catch (error) {

                console.error(
                    "Error al actualizar el estado del encabezado:",
                    error
                );

                mostrar(guestLinks, false);
                mostrar(accountLink, true);
                mostrar(panelLink, false);
            }
        }

        // Cargar datos iniciales.
        actualizarEstado();
        actualizarContadorCesta();

        // Escuchar cambios del carrito.
        document.addEventListener("carrito:actualizado", event => {
            actualizarContadorCesta(event.detail?.carrito ?? null);
        });

        // Escuchar cambios de autenticación.
        import("../config/supabase.js")
            .then(({ supabase }) => {

                supabase.auth.onAuthStateChange((event, session) => {

                    if (!session) {
                        mostrar(guestLinks, true);
                        mostrar(accountLink, false);
                        mostrar(panelLink, false);
                        cartCountBadge.textContent = "0";
                        return;
                    }

                    setTimeout(() => {
                        actualizarEstado();
                        actualizarContadorCesta();
                    }, 0);
                });
            })
            .catch(error => {
                console.error(
                    "No se pudo escuchar el estado de autenticación:",
                    error
                );
            });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initializeHeader);
    } else {
        initializeHeader();
    }

})();

