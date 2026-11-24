
/* =========================================================
   Filo e Lana - Footer reutilizable
   Ubicación: js/components/footer.js
   ========================================================= */

(() => {
    "use strict";

    const projectRoot = window.location.pathname.includes("/pages/")
        ? "../../"
        : "./";

    const footerHTML = `
        <footer class="site-footer">
            <div class="container">

                <div class="footer-main">

                    <!-- Marca e información -->
                    <div class="footer-brand">

                        <a href="${projectRoot}index.html"
                           class="footer-logo">

                            <img
                                src="${projectRoot}assets/img/logo.jpeg"
                                alt="Logo Filo e Lana">

                            <span>Filo e Lana</span>
                        </a>

                        <p class="footer-description">
                            En Filo e Lana encontrarás todo lo que necesitas
                            para dar vida a tus ideas: hilados, herramientas,
                            accesorios y materiales para crear con tus
                            propias manos.
                        </p>

                        <p class="footer-location">
                            <strong>República Dominicana</strong><br>
                            Santo Domingo, D.N.
                        </p>

                        <div class="footer-socials">
                            <a href="#" target="_blank">Instagram</a>
                            <a href="#" target="_blank">WhatsApp</a>
                            <a href="#" target="_blank">Facebook</a>
                        </div>

                    </div>

                    <!-- Explora -->
                    <div class="footer-column">
                        <h4>Explora</h4>

                        <ul>
                            <li><a href="${projectRoot}pages/tienda/index.html" data-view="inicio">Inicio</a></li>
                            <li><a href="${projectRoot}pages/tienda/catalogo.html" data-view="catalogo">Catálogo</a></li>
                            <li><a href="${projectRoot}pages/tienda/nosotros.html" data-view="nosotros">Sobre nosotros</a></li>
                            <li><a href="${projectRoot}pages/tienda/contacto.html" data-view="contacto">Contacto</a></li>
                        </ul>
                    </div>

                    <!-- Atención al cliente -->
                    <div class="footer-column">
                        <h4>Atención al cliente</h4>

                        <ul>
                            <li><a href="#" data-view="seguimiento">Rastrear mi pedido</a></li>
                            <li><a href="${projectRoot}pages/tienda/contacto.html" data-view="contacto">Contáctanos</a></li>
                            <li><a href="${projectRoot}pages/tienda/catalogo.html" data-view="catalogo">Ver productos</a></li>
                        </ul>
                    </div>

                    <!-- Tu compra -->
                    <div class="footer-column">
                        <h4>Tu compra</h4>

                        <ul>
                            <li><a href="${projectRoot}pages/tienda/catalogo.html" data-view="catalogo">Comprar productos</a></li>
                            <li><a href="#" data-view="seguimiento">Estado de mi pedido</a></li>
                            <li><a href="${projectRoot}pages/tienda/contacto.html" data-view="contacto">Ayuda y consultas</a></li>
                        </ul>

                        <div class="footer-currency">
                            <span>Moneda de la tienda</span>
                            <strong>RD$ · Peso dominicano</strong>
                        </div>
                    </div>

                </div>

                <!-- Parte inferior -->
                <div class="footer-bottom">

                    <p>
                        © 2026 Filo e Lana. Todos los derechos reservados.
                    </p>

                    <p>
                        Hecho con cariño para quienes crean con sus manos. 🧶
                    </p>

                </div>

            </div>
        </footer>
    `;

    function initializeFooter() {
        const container = document.getElementById("footer-container");

        if (!container || container.dataset.footerLoaded === "true") {
            return;
        }

        container.innerHTML = footerHTML;
        container.dataset.footerLoaded = "true";
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initializeFooter);
    } else {
        initializeFooter();
    }

})();
