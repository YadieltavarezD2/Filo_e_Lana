
import { ItemCarritoService } from "../services/item-carrito-service.js";

// Artículos cargados del carrito actual.
let itemsCargados = [];

/**
 * Carga los artículos de un carrito.
 */
export async function cargarItems(carritoId) {
    try {
        if (!carritoId) {
            throw new Error("Se necesita el ID del carrito.");
        }

        itemsCargados = await ItemCarritoService.obtenerItems(carritoId);

        return itemsCargados;

    } catch (error) {
        console.error("Error al cargar los artículos:", error);
        throw error;
    }
}

/**
 * Devuelve los artículos cargados.
 */
export function obtenerItemsCargados() {
    return itemsCargados;
}

/**
 * Agrega un artículo al carrito.
 */
export async function agregarItem(carritoId, varianteId, cantidad = 1) {
    try {
        const nuevoItem = await ItemCarritoService.agregarItem(
            carritoId,
            varianteId,
            cantidad
        );

        const indice = itemsCargados.findIndex(
            item => item.varianteId === varianteId
        );

        if (indice !== -1) {
            itemsCargados[indice] = nuevoItem;
        } else {
            itemsCargados.push(nuevoItem);
        }

        return nuevoItem;

    } catch (error) {
        console.error("Error al agregar el artículo:", error);
        throw error;
    }
}

/**
 * Actualiza la cantidad de un artículo.
 */
export async function actualizarCantidad(itemId, cantidad) {
    try {
        const itemActualizado =
            await ItemCarritoService.actualizarCantidad(itemId, cantidad);

        itemsCargados = itemsCargados.map(item =>
            item.id === itemActualizado.id
                ? itemActualizado
                : item
        );

        return itemActualizado;

    } catch (error) {
        console.error("Error al actualizar la cantidad:", error);
        throw error;
    }
}

/**
 * Elimina un artículo del carrito.
 */
export async function eliminarItem(itemId) {
    try {
        await ItemCarritoService.eliminarItem(itemId);

        itemsCargados = itemsCargados.filter(
            item => item.id !== itemId
        );

        return true;

    } catch (error) {
        console.error("Error al eliminar el artículo:", error);
        throw error;
    }
}

/**
 * Vacía todos los artículos del carrito.
 */
export async function vaciarCarrito(carritoId) {
    try {
        await ItemCarritoService.vaciarCarrito(carritoId);

        itemsCargados = [];

        return true;

    } catch (error) {
        console.error("Error al vaciar el carrito:", error);
        throw error;
    }
}

/**
 * Calcula la cantidad total de unidades.
 */
export function calcularCantidadTotal() {
    return itemsCargados.reduce(
        (total, item) => total + item.cantidad,
        0
    );
}

/**
 * Calcula el subtotal del carrito.
 */
export function calcularSubtotal() {
    return itemsCargados.reduce((total, item) => {
        const precio = Number(item.variante?.precio ?? 0);

        return total + precio * item.cantidad;
    }, 0);
}

/**
 * Limpia los artículos almacenados en memoria.
 */
export function limpiarItems() {
    itemsCargados = [];
}
