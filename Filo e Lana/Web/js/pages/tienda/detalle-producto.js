import { ProductoService } from "../../services/producto-service.js";
import { CarritoService } from "../../services/carrito-service.js";
import { AuthService } from "../../services/auth-service.js";
import "../../../css/detalle-producto.css";


console.log("✅ DETALLE-PRODUCTO.JS SE ESTÁ EJECUTANDO");
// Elemento principal donde se mostrará el producto.
const mainContent = document.getElementById("main-content");

// Estado de la página.
let productoActual = null;
let varianteSeleccionada = null;
let cantidadSeleccionada = 1;

/**
 * Escapa texto para evitar insertar HTML no deseado.
 */
function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caracter]);
}

/**
 * Formatea los precios en pesos dominicanos.
 */
function formatearMonedaRD(precio) {
    return new Intl.NumberFormat("es-DO", {
        style: "currency",
        currency: "DOP"
    }).format(Number(precio) || 0);
}

/**
 * Muestra un mensaje en la página.
 */
function mostrarMensaje(mensaje, tipo = "info") {
    const contenedor = document.getElementById("producto-mensaje");

    if (!contenedor) return;

    contenedor.textContent = mensaje;
    contenedor.className = `producto-mensaje ${tipo}`;
}

/**
 * Obtiene la imagen que debe mostrarse.
 * La variante tiene prioridad sobre la imagen general.
 */
function obtenerImagen(variante) {
    return variante?.imagenUrl || productoActual?.imagenUrl || "";
}

/**
 * Genera el texto descriptivo de una variante.
 */
function obtenerNombreVariante(variante) {
    return [
        variante.color,
        variante.tamaño,
        variante.presentacion
    ].filter(Boolean).join(" · ") || "Variante estándar";
}

/**
 * Renderiza la información principal del producto.
 */
function renderizarProducto() {
    if (!productoActual) return;

    const variantes = productoActual.variantes || [];

    const primeraVarianteDisponible =
        variantes.find(variante => variante.stock > 0);

    varianteSeleccionada =
        primeraVarianteDisponible || variantes[0] || null;

    cantidadSeleccionada = 1;

    const imagen = obtenerImagen(varianteSeleccionada);

    mainContent.innerHTML = `
        <section class="detalle-producto-section">

            <div class="detalle-producto-breadcrumb">
                <a href="./catalogo.html">Catálogo</a>
                <span>/</span>
                <span>${escaparHTML(productoActual.nombre)}</span>
            </div>

            <div class="detalle-producto-grid">

                <!-- Galería del producto -->
                <div class="detalle-producto-galeria">

                    <div class="detalle-producto-imagen">
                        <img
                            id="producto-imagen-principal"
                            src="${escaparHTML(imagen)}"
                            alt="${escaparHTML(productoActual.nombre)}"
                        >
                    </div>

                </div>

                <!-- Información del producto -->
                <div class="detalle-producto-info">

                    <span class="detalle-producto-categoria">
                        ${escaparHTML(productoActual.categoria?.nombre || "Producto")}
                    </span>

                    <h1>${escaparHTML(productoActual.nombre)}</h1>

                    <p class="detalle-producto-descripcion">
                        ${escaparHTML(productoActual.descripcion || "Sin descripción disponible.")}
                    </p>

                    <div class="detalle-producto-precio" id="producto-precio">
                        ${varianteSeleccionada
                            ? formatearMonedaRD(varianteSeleccionada.precio)
                            : "Sin variantes disponibles"}
                    </div>

                    <div class="detalle-producto-separador"></div>

                    <!-- Selector de variantes -->
                    <div class="detalle-producto-variantes">

                        <h3>Selecciona una variante</h3>

                        <div class="variantes-lista" id="variantes-lista">
                            ${variantes.length
                                ? variantes.map(variante => `
                                    <button
                                        type="button"
                                        class="variante-opcion ${
                                            variante.id === varianteSeleccionada?.id
                                                ? "seleccionada"
                                                : ""
                                        }"
                                        data-variante-id="${escaparHTML(variante.id)}"
                                        aria-pressed="${
                                            variante.id === varianteSeleccionada?.id
                                        }"
                                    >
                                        <span class="variante-nombre">
                                            ${escaparHTML(obtenerNombreVariante(variante))}
                                        </span>

                                        <span class="variante-precio">
                                            ${formatearMonedaRD(variante.precio)}
                                        </span>

                                        <span class="variante-stock">
                                            ${variante.stock > 0
                                                ? `Stock: ${variante.stock}`
                                                : "Agotado"}
                                        </span>
                                    </button>
                                `).join("")
                                : `<p>No hay variantes disponibles para este producto.</p>`
                            }
                        </div>

                    </div>

                    <!-- Disponibilidad -->
                    <div
                        id="producto-disponibilidad"
                        class="producto-disponibilidad">
                    </div>

                    <!-- Cantidad -->
                    <div class="producto-cantidad-contenedor">

                        <h3>Cantidad</h3>

                        <div class="producto-cantidad-control">
                            <button
                                type="button"
                                id="btn-cantidad-restar"
                                aria-label="Disminuir cantidad">
                                −
                            </button>

                            <span id="producto-cantidad">1</span>

                            <button
                                type="button"
                                id="btn-cantidad-sumar"
                                aria-label="Aumentar cantidad">
                                +
                            </button>
                        </div>

                    </div>

                    <!-- Acción de compra -->
                    <button
                        type="button"
                        id="btn-agregar-cesta"
                        class="btn-primary btn-agregar-producto"
                    >
                        Agregar a la cesta
                    </button>

                    <div
                        id="producto-mensaje"
                        class="producto-mensaje"
                        role="status"
                        aria-live="polite">
                    </div>

                    <!-- Ficha técnica -->
                    <div class="detalle-producto-ficha">

                        <h3>Ficha técnica</h3>

                        <p>
                            ${escaparHTML(
                                productoActual.fichaTecnica ||
                                "No hay ficha técnica disponible."
                            )}
                        </p>

                    </div>

                </div>

            </div>

        </section>
    `;

    actualizarInformacionVariante();
    registrarEventos();
}

/**
 * Actualiza precio, imagen, stock y cantidad
 * según la variante seleccionada.
 */
function actualizarInformacionVariante() {
    if (!varianteSeleccionada) return;

    const imagen = document.getElementById(
        "producto-imagen-principal"
    );

    const precio = document.getElementById("producto-precio");

    const disponibilidad = document.getElementById(
        "producto-disponibilidad"
    );

    const cantidad = document.getElementById("producto-cantidad");

    const botonAgregar = document.getElementById(
        "btn-agregar-cesta"
    );

    const botonRestar = document.getElementById(
        "btn-cantidad-restar"
    );

    const botonSumar = document.getElementById(
        "btn-cantidad-sumar"
    );

    if (imagen) {
        imagen.src = obtenerImagen(varianteSeleccionada);
        imagen.alt = `${productoActual.nombre} - ${obtenerNombreVariante(varianteSeleccionada)}`;
    }

    if (precio) {
        precio.textContent = formatearMonedaRD(
            varianteSeleccionada.precio
        );
    }

    const stock = Number(varianteSeleccionada.stock) || 0;

    if (disponibilidad) {
        disponibilidad.textContent = stock > 0
            ? `Disponible · ${stock} unidades en existencia`
            : "Actualmente agotado";

        disponibilidad.className = stock > 0
            ? "producto-disponibilidad disponible"
            : "producto-disponibilidad agotado";
    }

    if (stock <= 0) {
        cantidadSeleccionada = 1;
    } else {
        cantidadSeleccionada = Math.min(
            Math.max(1, cantidadSeleccionada),
            stock
        );
    }

    if (cantidad) {
        cantidad.textContent = cantidadSeleccionada;
    }

    if (botonAgregar) {
        botonAgregar.disabled = stock <= 0;
        botonAgregar.textContent = stock > 0
            ? "Agregar a la cesta"
            : "Producto agotado";
    }

    if (botonRestar) {
        botonRestar.disabled = cantidadSeleccionada <= 1;
    }

    if (botonSumar) {
        botonSumar.disabled =
            stock <= 0 || cantidadSeleccionada >= stock;
    }
}

/**
 * Registra los eventos de la página.
 */
function registrarEventos() {

    // Seleccionar una variante.
    document.querySelectorAll(".variante-opcion").forEach(boton => {
        boton.addEventListener("click", () => {

            const id = boton.dataset.varianteId;

            varianteSeleccionada = productoActual.variantes.find(
                variante => String(variante.id) === String(id)
            );

            if (!varianteSeleccionada) return;

            document.querySelectorAll(".variante-opcion").forEach(opcion => {
                const seleccionada = opcion === boton;

                opcion.classList.toggle("seleccionada", seleccionada);
                opcion.setAttribute("aria-pressed", String(seleccionada));
            });

            mostrarMensaje("");
            actualizarInformacionVariante();
        });
    });

    // Disminuir cantidad.
    document.getElementById("btn-cantidad-restar")
        ?.addEventListener("click", () => {

            if (cantidadSeleccionada > 1) {
                cantidadSeleccionada--;
                actualizarInformacionVariante();
            }
        });

    // Aumentar cantidad.
    document.getElementById("btn-cantidad-sumar")
        ?.addEventListener("click", () => {

            if (
                varianteSeleccionada &&
                cantidadSeleccionada < varianteSeleccionada.stock
            ) {
                cantidadSeleccionada++;
                actualizarInformacionVariante();
            }
        });

    // Preparar el evento para la futura integración con el carrito.
    // Agregar producto a la cesta.
document.getElementById("btn-agregar-cesta")
    ?.addEventListener("click", async (event) => {

        const boton = event.currentTarget;

        if (!varianteSeleccionada || varianteSeleccionada.stock <= 0) {
            mostrarMensaje(
                "Esta variante no está disponible.",
                "error"
            );
            return;
        }

        boton.disabled = true;
        boton.textContent = "Agregando...";

        try {

            // 1. Obtener el usuario autenticado.
            const usuario = await AuthService.obtenerUsuarioActual();

            if (!usuario) {
                mostrarMensaje(
                    "Debes iniciar sesión para agregar productos a tu cesta.",
                    "error"
                );
                return;
            }

            // 2. Agregar la variante al carrito.
            const carrito = await CarritoService.agregarProducto(
                usuario.id,
                varianteSeleccionada.id,
                cantidadSeleccionada
            );

            // 3. Notificar que el carrito cambió.
            document.dispatchEvent(
                new CustomEvent("carrito:actualizado", {
                    detail: { carrito }
                })
            );

            mostrarMensaje(
                "¡Producto agregado correctamente a tu cesta!",
                "success"
            );

            console.log("Carrito actualizado:", carrito);

        } catch (error) {

            console.error("Error al agregar a la cesta:", error);

            mostrarMensaje(
                error.message || "No pudimos agregar el producto a tu cesta.",
                "error"
            );

        } finally {

            boton.disabled = false;

            boton.textContent = varianteSeleccionada?.stock > 0
                ? "Agregar a la cesta"
                : "Producto agotado";
        }
    });
}

/**
 * Carga el producto desde Supabase.
 */
async function cargarDetalleProducto() {

    const parametros = new URLSearchParams(window.location.search);
    const productoId = parametros.get("id");

    if (!productoId) {
        mainContent.innerHTML = `
            <div class="detalle-producto-error">
                <h2>Producto no especificado</h2>
                <p>No se recibió el identificador del producto.</p>
                <a href="./catalogo.html" class="btn-primary">
                    Volver al catálogo
                </a>
            </div>
        `;

        return;
    }

    mainContent.innerHTML = `
        <div class="detalle-producto-cargando">
            Cargando producto...
        </div>
    `;

    try {
        productoActual = await ProductoService.obtenerProducto(productoId);

        if (!productoActual) {
            throw new Error("No se encontró el producto.");
        }

        renderizarProducto();

        // Si no hay variantes activas, informar al cliente.
        if (!productoActual.variantes?.length) {
            mostrarMensaje(
                "Este producto no tiene variantes disponibles actualmente.",
                "info"
            );
        }

    } catch (error) {
        console.error("Error al cargar el detalle del producto:", error);

        mainContent.innerHTML = `
            <div class="detalle-producto-error">
                <h2>No pudimos cargar este producto</h2>
                <p>
                    Puede que ya no esté disponible o que haya ocurrido
                    un problema de conexión.
                </p>
                <a href="./catalogo.html" class="btn-primary">
                    Volver al catálogo
                </a>
            </div>
        `;
    }
}

// Botón para regresar a la página anterior.
/**
 * Configura el botón para regresar.
 */
/**
 * Configura el botón para regresar a la página anterior.
 */
function configurarBotonVolver() {

    const btnVolver = document.getElementById("btn-volver");

    if (!btnVolver) return;

    btnVolver.addEventListener("click", () => {

        // Si existe una página anterior en el historial.
        if (window.history.length > 1) {
            window.history.back();
        } else {
            // Si abrió directamente el producto.
            window.location.href = "./catalogo.html";
        }

    });
}

configurarBotonVolver();

// Iniciar página.
cargarDetalleProducto();


