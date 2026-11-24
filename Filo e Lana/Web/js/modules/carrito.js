
import { CarritoService } from "../services/carrito-service.js";

// Carrito activo del usuario actual.
let carritoActual = null;

// Historial de carritos.
let historialCarritos = [];

/**
 * Obtiene el carrito activo del usuario.
 * Si no existe, crea uno.
 */
export async function cargarCarrito(usuarioId) {
    try {
        if (!usuarioId) {
            throw new Error("Se necesita un usuario autenticado.");
        }

        carritoActual =
            await CarritoService.obtenerOCrearCarrito(usuarioId);

        return carritoActual;

    } catch (error) {
        console.error("Error al cargar el carrito:", error);
        throw error;
    }
}

/**
 * Devuelve el carrito que está cargado.
 */
export function obtenerCarritoActual() {
    return carritoActual;
}

/**
 * Consulta el carrito activo sin crear uno nuevo.
 */
export async function obtenerCarritoActivo(usuarioId) {
    try {
        const carrito =
            await CarritoService.obtenerCarritoActivo(usuarioId);

        carritoActual = carrito;

        return carrito;

    } catch (error) {
        console.error("Error al obtener el carrito activo:", error);
        throw error;
    }
}

/**
 * Carga el historial de carritos del usuario.
 */
export async function cargarHistorialCarritos(usuarioId) {
    try {
        if (!usuarioId) {
            throw new Error("Se necesita un usuario autenticado.");
        }

        historialCarritos =
            await CarritoService.obtenerHistorial(usuarioId);

        return historialCarritos;

    } catch (error) {
        console.error("Error al cargar el historial:", error);
        throw error;
    }
}

/**
 * Devuelve el historial cargado.
 */
export function obtenerHistorialCarritos() {
    return historialCarritos;
}

/**
 * Actualiza el carrito almacenado en memoria.
 */
export function establecerCarritoActual(carrito) {
    carritoActual = carrito;
    return carritoActual;
}

/**
 * Limpia los datos del carrito en memoria.
 */
export function limpiarCarritoActual() {
    carritoActual = null;
}
