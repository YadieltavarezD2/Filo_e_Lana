
import { PedidoService } from "../services/pedido-service.js";

// Pedidos cargados en memoria.
let pedidosCargados = [];

/**
 * Carga los pedidos.
 */
export async function cargarPedidos() {
    try {
        pedidosCargados = await PedidoService.obtenerMisPedidos();

        return pedidosCargados;

    } catch (error) {
        console.error("Error al cargar los pedidos:", error);
        throw error;
    }
}

/**
 * Devuelve los pedidos cargados.
 */
export function obtenerPedidosCargados() {
    return pedidosCargados;
}

/**
 * Obtiene un pedido por su ID.
 */
export async function obtenerPedido(id) {
    try {
        return await PedidoService.obtenerPedido(id);

    } catch (error) {
        console.error("Error al obtener el pedido:", error);
        throw error;
    }
}

/**
 * Busca un pedido mediante su código.
 */
export async function buscarPedidoPorCodigo(codigo) {
    try {
        if (!codigo?.trim()) {
            throw new Error("Debes proporcionar un código de pedido.");
        }

        return await PedidoService.obtenerPorCodigo(codigo.trim());

    } catch (error) {
        console.error("Error al buscar el pedido:", error);
        throw error;
    }
}

/**
 * Filtra pedidos por código o destinatario.
 */
export function buscarPedidos(texto) {
    const busqueda = texto.trim().toLowerCase();

    if (!busqueda) {
        return pedidosCargados;
    }

    return pedidosCargados.filter(pedido =>
        pedido.codigoPedido.toLowerCase().includes(busqueda) ||
        pedido.nombreDestinatario.toLowerCase().includes(busqueda)
    );
}

/**
 * Filtra pedidos por estado.
 */
export function filtrarPedidosPorEstado(estado) {
    if (!estado || estado === "todos") {
        return pedidosCargados;
    }

    return pedidosCargados.filter(
        pedido => pedido.estado === estado
    );
}

/**
 * Crea un pedido mediante la Edge Function.
 */
export async function crearPedido(datos) {
    try {
        return await PedidoService.crearPedido(datos);

    } catch (error) {
        console.error("Error al crear el pedido:", error);
        throw error;
    }
}

/**
 * Actualiza el estado de un pedido.
 */
export async function actualizarEstadoPedido(id, estado) {
    try {
        const pedidoActualizado =
            await PedidoService.actualizarEstado(id, estado);

        pedidosCargados = pedidosCargados.map(pedido =>
            pedido.id === pedidoActualizado.id
                ? pedidoActualizado
                : pedido
        );

        return pedidoActualizado;

    } catch (error) {
        console.error("Error al actualizar el estado:", error);
        throw error;
    }
}

/**
 * Limpia los pedidos almacenados en memoria.
 */
export function limpiarPedidos() {
    pedidosCargados = [];
}
