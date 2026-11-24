
import { cargarProductos } from "../../modules/producto.js";
import { cargarCategorias } from "../../modules/categoria.js";
// Elementos del catálogo
const contenedorProductos = document.getElementById("products-container");
const contadorProductos = document.getElementById("catalog-results-count");
const mensajeVacio = document.getElementById("products-empty");
const filtroCategoria = document.getElementById("filter-category");
const filtroPrecioMin = document.getElementById("filter-price-min");
const filtroPrecioMax = document.getElementById("filter-price-max");
const buscador = document.getElementById("catalog-search");
const botonLimpiar = document.getElementById("btn-clear-filters");


// Formatear precios en pesos dominicanos
function formatearMonedaRD(precio) {
    return new Intl.NumberFormat("es-DO", {
        style: "currency",
        currency: "DOP",
        minimumFractionDigits: 2
    }).format(precio);
}

// Evitar que los textos de la base de datos se interpreten como HTML
function escaparHTML(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caracter]);
}

// Aceptar URLs web y rutas relativas de imágenes
function obtenerImagenSegura(ruta) {
    if (!ruta) return "";

    const imagen = String(ruta).trim();

    if (
        imagen.startsWith("https://") ||
        imagen.startsWith("http://") ||
        imagen.startsWith("/") ||
        imagen.startsWith("./") ||
        imagen.startsWith("../")
    ) {
        return escaparHTML(imagen);
    }

    return "";
}

// Obtener el precio que se mostrará en la tarjeta
function obtenerTextoPrecio(producto) {
    const minimo = producto.precioMinimo;
    const maximo = producto.precioMaximo;

    if (minimo === null || minimo === undefined) {
        return "Precio no disponible";
    }

    if (maximo === null || maximo === undefined || minimo === maximo) {
        return formatearMonedaRD(minimo);
    }

    return `Desde ${formatearMonedaRD(minimo)}`;
}

// Crear la tarjeta HTML de un producto
function crearTarjetaProducto(producto) {
    const imagen = obtenerImagenSegura(producto.imagenUrl);
    const nombre = escaparHTML(producto.nombre);
    const descripcion = escaparHTML(producto.descripcion);
    const categoria = escaparHTML(producto.categoria?.nombre || "Sin categoría");

    const cantidadVariantes = producto.variantes?.length ?? 0;
    const stock = Number(producto.stockTotal ?? 0);
    const disponible = producto.disponible && stock > 0;

    const precio = obtenerTextoPrecio(producto);

    const contenidoImagen = imagen
        ? `
            <img
                src="${imagen}"
                alt="${nombre}"
                loading="lazy"
            >
        `
        : `
            <div class="product-image-placeholder">
                <span>Imagen no disponible</span>
            </div>
        `;

    return `
        <a
            href="producto.html?id=${encodeURIComponent(producto.id)}"
            class="product-card"
            aria-label="Ver detalles de ${nombre}"
        >
            <div class="card-img-wrap">
                ${contenidoImagen}

                <span class="badge-tag">
                    ${disponible ? "Disponible" : "Agotado"}
                </span>
            </div>

            <div class="card-body">
                <div>
                    <span class="card-meta">${categoria}</span>

                    <h3 class="card-title">
                        ${nombre}
                    </h3>

                    <p class="card-desc">
                        ${descripcion || "Descubre este producto de Filo e Lana."}
                    </p>

                    <p class="stock-indicator">
                        ${cantidadVariantes} ${cantidadVariantes === 1 ? "variante" : "variantes"}
                        · ${stock} ${stock === 1 ? "unidad disponible" : "unidades disponibles"}
                    </p>
                </div>

                <div class="card-footer">
                    <span class="price">${precio}</span>

                    <span class="stock-indicator">
                        Ver producto →
                    </span>
                </div>
            </div>
        </a>
    `;
}

// Mostrar todos los productos recibidos
function mostrarProductos(productos) {
    if (!contenedorProductos) {
        console.error("No se encontró #products-container en el HTML.");
        return;
    }

    contadorProductos.textContent =
        `${productos.length} ${productos.length === 1 ? "producto encontrado" : "productos encontrados"}`;

    if (productos.length === 0) {
        contenedorProductos.innerHTML = "";
        mensajeVacio.hidden = false;
        return;
    }

    mensajeVacio.hidden = true;

    contenedorProductos.innerHTML = productos
        .map(crearTarjetaProducto)
        .join("");
}

// Cargar productos desde Supabase al abrir la página
async function inicializarCatalogo() {
    try {
        contenedorProductos.innerHTML = `
            <p class="catalog-loading">Cargando productos...</p>
        `;

        contadorProductos.textContent = "Consultando catálogo...";

        // Cargar productos desde Supabase.
        productosCargados = await cargarProductos();

        console.log("Productos recibidos:", productosCargados);

        // Cargar categorías desde Supabase.
        await inicializarFiltroCategorias();

        // Configurar los filtros.
        configurarEventosFiltros();

        // Mostrar catálogo completo inicialmente.
        mostrarProductos(productosCargados);

    } catch (error) {
        console.error("No se pudieron cargar los productos:", error);

        contenedorProductos.innerHTML = `
            <p class="catalog-error">
                No fue posible cargar los productos.
                Intenta recargar la página.
            </p>
        `;

        contadorProductos.textContent = "Error al cargar el catálogo";
    }
}

document.addEventListener("DOMContentLoaded", inicializarCatalogo);

async function inicializarFiltroCategorias() {
    if (!filtroCategoria) return;

    try {
        const categorias = await cargarCategorias();

        filtroCategoria.innerHTML = `
            <option value="todas">Todas las categorías</option>
        `;

        categorias.forEach(categoria => {
            const opcion = document.createElement("option");

            opcion.value = categoria.id;
            opcion.textContent = categoria.nombre;

            filtroCategoria.appendChild(opcion);
        });

    } catch (error) {
        console.error("Error al cargar las categorías:", error);
    }
}

function aplicarFiltros() {
    let productos = [...productosCargados];

    // Filtro por categoría.
    const categoriaSeleccionada = filtroCategoria?.value;

    if (categoriaSeleccionada && categoriaSeleccionada !== "todas") {
        productos = productos.filter(producto =>
            String(producto.categoriaId) === String(categoriaSeleccionada)
        );
    }

    // Filtro por precio mínimo.
    const precioMinimo = filtroPrecioMin?.value !== ""
        ? Number(filtroPrecioMin.value)
        : null;

    // Filtro por precio máximo.
    const precioMaximo = filtroPrecioMax?.value !== ""
        ? Number(filtroPrecioMax.value)
        : null;

    if (precioMinimo !== null) {
        productos = productos.filter(producto =>
            producto.precioMaximo !== null &&
            producto.precioMaximo >= precioMinimo
        );
    }

    if (precioMaximo !== null) {
        productos = productos.filter(producto =>
            producto.precioMinimo !== null &&
            producto.precioMinimo <= precioMaximo
        );
    }

    // Filtro por nombre o descripción.
    const textoBusqueda = buscador?.value.trim().toLowerCase();

    if (textoBusqueda) {
        productos = productos.filter(producto =>
            producto.nombre.toLowerCase().includes(textoBusqueda) ||
            (producto.descripcion ?? "").toLowerCase().includes(textoBusqueda)
        );
    }

    mostrarProductos(productos);
}

function configurarEventosFiltros() {

    filtroCategoria?.addEventListener("change", aplicarFiltros);

    filtroPrecioMin?.addEventListener("input", aplicarFiltros);

    filtroPrecioMax?.addEventListener("input", aplicarFiltros);

    buscador?.addEventListener("input", aplicarFiltros);

    botonLimpiar?.addEventListener("click", () => {

        if (filtroCategoria) {
            filtroCategoria.value = "todas";
        }

        if (filtroPrecioMin) {
            filtroPrecioMin.value = "";
        }

        if (filtroPrecioMax) {
            filtroPrecioMax.value = "";
        }

        if (buscador) {
            buscador.value = "";
        }

        aplicarFiltros();
    });
}

let productosCargados = [];