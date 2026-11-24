
import { ProductoService } from "../services/producto-service.js";

// Productos que se han cargado desde Supabase.
let productosCargados = [];

/**
 * Carga todos los productos activos.
 */
export async function cargarProductos() {
    try {
        productosCargados = await ProductoService.obtenerProductos();

        return productosCargados;

    } catch (error) {
        console.error("Error al cargar los productos:", error);
        throw error;
    }
}

/**
 * Obtiene un producto específico junto con sus variantes.
 */
export async function obtenerProducto(id) {
    try {
        return await ProductoService.obtenerProducto(id);

    } catch (error) {
        console.error("Error al obtener el producto:", error);
        throw error;
    }
}

/**
 * Devuelve los productos que ya están cargados.
 */
export function obtenerProductosCargados() {
    return productosCargados;
}

/**
 * Busca productos por nombre o descripción.
 */
export function buscarProductos(texto) {
    const busqueda = texto.trim().toLowerCase();

    if (!busqueda) {
        return productosCargados;
    }

    return productosCargados.filter(producto =>
        producto.nombre.toLowerCase().includes(busqueda) ||
        (producto.descripcion ?? "").toLowerCase().includes(busqueda)
    );
}

/**
 * Filtra productos por categoría.
 */
export function filtrarProductosPorCategoria(categoriaId) {
    if (!categoriaId || categoriaId === "todas") {
        return productosCargados;
    }

    return productosCargados.filter(
        producto => String(producto.categoriaId) === String(categoriaId)
    );
}

/**
 * Actualiza un producto y refresca la copia local.
 */
export async function actualizarProducto(id, datos) {
    try {
        const productoActualizado =
            await ProductoService.actualizarProducto(id, datos);

        productosCargados = productosCargados.map(producto =>
            producto.id === productoActualizado.id
                ? productoActualizado
                : producto
        );

        return productoActualizado;

    } catch (error) {
        console.error("Error al actualizar el producto:", error);
        throw error;
    }
}

/**
 * Desactiva un producto.
 */
export async function desactivarProducto(id) {
    try {
        const productoDesactivado =
            await ProductoService.desactivarProducto(id);

        productosCargados = productosCargados.filter(
            producto => producto.id !== productoDesactivado.id
        );

        return productoDesactivado;

    } catch (error) {
        console.error("Error al desactivar el producto:", error);
        throw error;
    }
}

export async function crearProducto(datos) {
    try {
        const nuevoProducto =
            await ProductoService.crearProducto(datos);

        productosCargados.push(nuevoProducto);

        return nuevoProducto;

    } catch (error) {
        console.error("Error al crear el producto:", error);
        throw error;
    }
}