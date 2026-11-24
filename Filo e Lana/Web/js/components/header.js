/* =========================================================
   Filo e Lana - Header reutilizable
   Autenticación y detección de perfiles
   ========================================================= */

(() => {
    "use strict";

    const projectRoot = window.location.pathname.includes("/pages/")
        ? "../../"
        : "./";

    const headerHTML = `
        <header class="site-header">
            <div class="container header-inner">

                <!-- Logo y nombre -->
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

                <!-- Navegación central -->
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

                <!-- Acciones a la derecha -->
                <div class="header-actions">

                    <button
                        id="cart-toggle-btn"
                        class="cart-toggle-btn"
                        type="button"
                        aria-label="Abrir cesta de compra">

                        <span>CESTA</span>

                        <span id="cart-count-badge"
                              class="badge-count tabular-nums">0</span>
                    </button>

                    <!-- Usuario no autenticado -->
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

                    <!-- Usuario autenticado sin perfil -->
                    <a href="${projectRoot}pages/tienda/Mi_Cuenta.html"
                       class="nav-btn"
                       data-account-link
                       hidden>
                        Mi cuenta
                    </a>

                    <!-- Usuario con perfil y rol autorizado -->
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

    function initializeHeader() {

        const container = document.getElementById("header-container");

        if (!container || container.dataset.headerLoaded === "true") {
            return;
        }

        container.innerHTML = headerHTML;
        container.dataset.headerLoaded = "true";

        // Resaltar sección actual.
        const currentView = new URLSearchParams(
            window.location.search
        ).get("view");

        container.querySelectorAll(".nav-links a").forEach(link => {
            if (link.dataset.view === currentView) {
                link.classList.add("active");
                link.setAttribute("aria-current", "page");
            }
        });

        const guestLinks = container.querySelector("[data-guest-auth-links]");
        const accountLink = container.querySelector("[data-account-link]");
        const panelLink = container.querySelector("[data-panel-link]");

        // Controlar visibilidad de los enlaces.
        function mostrar(elemento, visible) {
            elemento.hidden = !visible;
            elemento.style.display = visible ? "" : "none";
        }

        // Actualizar navbar según sesión y perfil.
        async function actualizarEstado() {

            try {

                const { AuthService } =
                    await import("../services/auth-service.js");

                const { PerfilService } =
                    await import("../services/perfil-service.js");

                const user = await AuthService.obtenerUsuarioActual();

                // No hay sesión.
                if (!user) {
                    mostrar(guestLinks, true);
                    mostrar(accountLink, false);
                    mostrar(panelLink, false);
                    return;
                }

                // Hay sesión: ocultar enlaces de invitados.
                mostrar(guestLinks, false);

                // Consultar perfil del usuario.
                const perfil = await PerfilService.obtenerMiPerfil();

                // Usuario autenticado sin perfil.
                if (!perfil) {
                    mostrar(accountLink, true);
                    mostrar(panelLink, false);
                    return;
                }

                // Comprobar que el perfil y su rol estén activos.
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

              // Mi cuenta siempre estará disponible para usuarios autenticados.
mostrar(accountLink, true);

// El panel es un acceso adicional.
mostrar(panelLink, tienePermiso);

            } catch (error) {

                console.error(
                    "Error al actualizar el estado del encabezado:",
                    error
                );

                // Ante un error, no mostrar acceso al panel.
                mostrar(guestLinks, false);
                mostrar(accountLink, true);
                mostrar(panelLink, false);
            }
        }

        // Comprobar estado inicial.
        actualizarEstado();

        // Escuchar cambios de autenticación.
        import("../config/supabase.js")
            .then(({ supabase }) => {

                supabase.auth.onAuthStateChange((event, session) => {

                    // No consultar datos si la sesión se cerró.
                    if (!session) {
                        mostrar(guestLinks, true);
                        mostrar(accountLink, false);
                        mostrar(panelLink, false);
                        return;
                    }

                    // Esperar a que termine el callback de Auth.
                    setTimeout(() => {
                        actualizarEstado();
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
