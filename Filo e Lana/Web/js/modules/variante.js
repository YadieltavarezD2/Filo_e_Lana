
import { VarianteService } from "../services/variante-service.js";

// Variantes cargadas en memoria.
let variantesCargadas = [];

// Producto al que pertenecen las variantes cargadas.
let productoActualId = null;

/**
 * Carga las variantes activas de un producto.
 */
export async function cargarVariantes(productoId) {
    try {
        productoActualId = productoId;

        variantesCargadas =
            await VarianteService.obtenerVariantes(productoId);

        return variantesCargadas;

    } catch (error) {
        console.error("Error al cargar las variantes:", error);
        throw error;
    }
}

/**
 * Obtiene una variante específica.
 */
export async function obtenerVariante(id) {
    try {
        return await VarianteService.obtenerVariante(id);

    } catch (error) {
        console.error("Error al obtener la variante:", error);
        throw error;
    }
}

/**
 * Devuelve las variantes cargadas.
 */
export function obtenerVariantesCargadas() {
    return variantesCargadas;
}

/**
 * Busca variantes por color, tamaño o presentación.
 */
export function buscarVariantes(texto) {
    const busqueda = texto.trim().toLowerCase();

    if (!busqueda) return variantesCargadas;

    return variantesCargadas.filter(variante =>
        (variante.color ?? "").toLowerCase().includes(busqueda) ||
        (variante.tamaño ?? "").toLowerCase().includes(busqueda) ||
        (variante.presentacion ?? "").toLowerCase().includes(busqueda)
    );
}

/**
 * Filtra variantes por disponibilidad de stock.
 */
export function filtrarVariantesPorStock(disponibles = true) {
    return variantesCargadas.filter(variante =>
        disponibles
            ? variante.stock > 0
            : variante.stock <= 0
    );
}

/**
 * Crea una variante.
 */
export async function crearVariante(datos) {
    try {
        const nuevaVariante =
            await VarianteService.crearVariante(datos);

        if (
            String(nuevaVariante.productoId) ===
            String(productoActualId) &&
            nuevaVariante.estado
        ) {
            variantesCargadas.push(nuevaVariante);
        }

        return nuevaVariante;

    } catch (error) {
        console.error("Error al crear la variante:", error);
        throw error;
    }
}

/**
 * Actualiza una variante.
 */
export async function actualizarVariante(id, datos) {
    try {
        const varianteActualizada =
            await VarianteService.actualizarVariante(id, datos);

        variantesCargadas = variantesCargadas.filter(
            variante => variante.id !== varianteActualizada.id
        );

        if (
            varianteActualizada.estado &&
            String(varianteActualizada.productoId) ===
            String(productoActualId)
        ) {
            variantesCargadas.push(varianteActualizada);
        }

        return varianteActualizada;

    } catch (error) {
        console.error("Error al actualizar la variante:", error);
        throw error;
    }
}

/**
 * Desactiva una variante.
 */
export async function desactivarVariante(id) {
    try {
        const varianteDesactivada =
            await VarianteService.desactivarVariante(id);

        variantesCargadas = variantesCargadas.filter(
            variante => variante.id !== varianteDesactivada.id
        );

        return varianteDesactivada;

    } catch (error) {
        console.error("Error al desactivar la variante:", error);
        throw error;
    }
}

