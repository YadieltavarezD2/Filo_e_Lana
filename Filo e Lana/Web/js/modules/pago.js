
import { PagoService } from "../services/pago-service.js";

// Pagos cargados del pedido consultado.
let pagosCargados = [];

/**
 * Carga todos los pagos de un pedido.
 */
export async function cargarPagos(pedidoId) {
    try {
        if (!pedidoId) {
            throw new Error("Se necesita el ID del pedido.");
        }

        pagosCargados =
            await PagoService.obtenerPagosPorPedido(pedidoId);

        return pagosCargados;

    } catch (error) {
        console.error("Error al cargar los pagos:", error);
        throw error;
    }
}

/**
 * Obtiene un pago específico por su ID.
 */
export async function obtenerPago(id) {
    try {
        if (!id) {
            throw new Error("Se necesita el ID del pago.");
        }

        return await PagoService.obtenerPago(id);

    } catch (error) {
        console.error("Error al obtener el pago:", error);
        throw error;
    }
}

/**
 * Devuelve los pagos cargados.
 */
export function obtenerPagosCargados() {
    return pagosCargados;
}

/**
 * Inicia el proceso de pago mediante una Edge Function.
 */
export async function procesarPago(datos) {
    try {
        return await PagoService.procesarPago(datos);

    } catch (error) {
        console.error("Error al procesar el pago:", error);
        throw error;
    }
}

/**
 * Consulta el estado actual de un pago.
 */
export async function consultarEstadoPago(pagoId) {
    try {
        return await PagoService.consultarEstado(pagoId);

    } catch (error) {
        console.error("Error al consultar el estado del pago:", error);
        throw error;
    }
}

/**
 * Filtra los pagos por estado.
 */
export function filtrarPagosPorEstado(estado) {
    if (!estado || estado === "todos") {
        return pagosCargados;
    }

    return pagosCargados.filter(
        pago => pago.estado === estado
    );
}

/**
 * Calcula el total de los pagos cargados.
 */
export function calcularTotalPagado() {
    return pagosCargados
        .filter(pago => pago.estado === "APROBADO")
        .reduce((total, pago) => total + pago.monto, 0);
}

/**
 * Limpia los pagos almacenados en memoria.
 */
export function limpiarPagos() {
    pagosCargados = [];
}
