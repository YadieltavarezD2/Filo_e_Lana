
import { InventarioService } from "../services/inventario-service.js";

// Movimientos almacenados en memoria.
let movimientosCargados = [];

// Cargar todos los movimientos.
export async function cargarMovimientos() {
    try {
        movimientosCargados = await InventarioService.obtenerMovimientos();

        return movimientosCargados;
    } catch (error) {
        console.error("Error al cargar los movimientos:", error);
        throw error;
    }
}

// Obtener los movimientos cargados.
export function obtenerMovimientosCargados() {
    return movimientosCargados;
}

// Obtener los movimientos de una variante específica.
export async function cargarMovimientosPorVariante(varianteId) {
    try {
        if (!varianteId) {
            throw new Error("Se necesita el ID de la variante.");
        }

        return await InventarioService.obtenerMovimientosPorVariante(varianteId);
    } catch (error) {
        console.error("Error al cargar los movimientos de la variante:", error);
        throw error;
    }
}

// Buscar movimientos por motivo, referencia o tipo.
export function buscarMovimientos(texto) {
    const busqueda = texto.trim().toLowerCase();

    if (!busqueda) {
        return movimientosCargados;
    }

    return movimientosCargados.filter(movimiento =>
        (movimiento.motivo ?? "").toLowerCase().includes(busqueda) ||
        (movimiento.referencia ?? "").toLowerCase().includes(busqueda) ||
        movimiento.tipoMovimiento.toLowerCase().includes(busqueda)
    );
}

// Filtrar movimientos por tipo.
export function filtrarMovimientosPorTipo(tipo) {
    if (!tipo || tipo === "todos") {
        return movimientosCargados;
    }

    return movimientosCargados.filter(
        movimiento => movimiento.tipoMovimiento === tipo
    );
}

// Registrar una entrada.
export async function registrarEntrada(varianteId, cantidad, motivo) {
    try {
        const resultado = await InventarioService.registrarEntrada(
            varianteId,
            cantidad,
            motivo
        );

        await cargarMovimientos();

        return resultado;
    } catch (error) {
        console.error("Error al registrar la entrada:", error);
        throw error;
    }
}

// Registrar una salida.
export async function registrarSalida(varianteId, cantidad, motivo) {
    try {
        const resultado = await InventarioService.registrarSalida(
            varianteId,
            cantidad,
            motivo
        );

        await cargarMovimientos();

        return resultado;
    } catch (error) {
        console.error("Error al registrar la salida:", error);
        throw error;
    }
}

// Ajustar el stock a una cantidad final.
export async function ajustarStock(varianteId, stockFinal, motivo) {
    try {
        const resultado = await InventarioService.ajustarStock(
            varianteId,
            stockFinal,
            motivo
        );

        await cargarMovimientos();

        return resultado;
    } catch (error) {
        console.error("Error al ajustar el inventario:", error);
        throw error;
    }
}

// Limpiar los movimientos almacenados.
export function limpiarMovimientos() {
    movimientosCargados = [];
}
