
import { DetallePedidoService } from "../services/detalle-pedido-service.js";

// Detalles del pedido consultado.
let detallesCargados = [];

/**
 * Carga todos los detalles de un pedido.
 */
export async function cargarDetalles(pedidoId) {
    try {
        if (!pedidoId) {
            throw new Error("Se necesita el ID del pedido.");
        }

        detallesCargados =
            await DetallePedidoService.obtenerDetalles(pedidoId);

        return detallesCargados;

    } catch (error) {
        console.error("Error al cargar los detalles:", error);
        throw error;
    }
}

/**
 * Obtiene un detalle específico por su ID.
 */
export async function obtenerDetalle(id) {
    try {
        if (!id) {
            throw new Error("Se necesita el ID del detalle.");
        }

        return await DetallePedidoService.obtenerDetalle(id);

    } catch (error) {
        console.error("Error al obtener el detalle:", error);
        throw error;
    }
}

/**
 * Devuelve los detalles cargados.
 */
export function obtenerDetallesCargados() {
    return detallesCargados;
}

/**
 * Calcula la cantidad total de productos del pedido.
 */
export function calcularCantidadTotal() {
    return detallesCargados.reduce(
        (total, detalle) => total + detalle.cantidad,
        0
    );
}

/**
 * Calcula el subtotal de los detalles.
 */
export function calcularSubtotal() {
    return detallesCargados.reduce(
        (total, detalle) => total + detalle.subtotal,
        0
    );
}

/**
 * Limpia los detalles almacenados en memoria.
 */
export function limpiarDetalles() {
    detallesCargados = [];
}
