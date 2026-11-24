
import { AuthService } from "../services/auth-service.js";
import { PerfilService } from "../services/perfil-service.js";

/* =========================================================
   Filo e Lana - Header reutilizable
   Diseño basado en la referencia visual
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

                    <span style="font-family: var(--font-serif); font-size: 22px; font-weight: 700; color: var(--color-primary); letter-spacing: -0.02em;">Filo e Lana</span>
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

                    <div class="account-auth-links" data-guest-auth-links>
                        <a href="${projectRoot}pages/tienda/Login.html?mode=login" class="nav-btn">
                            Iniciar sesión
                        </a>
                        <a href="${projectRoot}pages/tienda/Login.html?mode=register" class="nav-btn">
                            Registrarse
                        </a>
                    </div>
                    <a href="${projectRoot}pages/tienda/Mi_Cuenta.html"
                       class="nav-btn"
                       data-account-link
                       hidden>
                        Mi cuenta
                    </a>
                    <a href="${projectRoot}pages/panel/dashboard.html"
                       class="nav-btn"
                       data-admin-panel-link
                       hidden>
                        Ir al panel
                    </a>

                </div>

            </div>
        </header>
    `;

    // Inserta el encabezado una sola vez y sincroniza los enlaces con la sesión actual.
    function initializeHeader() {
        const container = document.getElementById("header-container");

        if (!container || container.dataset.headerLoaded === "true") {
            return;
        }

        container.innerHTML = headerHTML;
        container.dataset.headerLoaded = "true";

        // Resaltar la sección actual.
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
        const adminPanelLink = container.querySelector("[data-admin-panel-link]");
        if (guestLinks && accountLink) {
            AuthService.obtenerUsuarioActual()
                .then(async user => {
                    const isStaff = user ? await PerfilService.tienePerfilActivo() : false;
                    guestLinks.hidden = Boolean(user);
                    accountLink.hidden = !user || isStaff;
                    if (adminPanelLink) adminPanelLink.hidden = !isStaff;
                })
                .catch(error => {
                    console.error("No se pudo comprobar la sesión de cliente:", error);
                });
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initializeHeader);
    } else {
        initializeHeader();
    }

})();
