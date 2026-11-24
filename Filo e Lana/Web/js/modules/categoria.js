
import { CategoriaService } from "../services/categoria-service.js";

// Categorías cargadas en memoria.
let categoriasCargadas = [];

/**
 * Carga las categorías activas.
 */
export async function cargarCategorias() {
    try {
        categoriasCargadas = await CategoriaService.obtenerCategorias();

        return categoriasCargadas;

    } catch (error) {
        console.error("Error al cargar las categorías:", error);
        throw error;
    }
}

/**
 * Obtiene una categoría específica.
 */
export async function obtenerCategoria(id) {
    try {
        return await CategoriaService.obtenerCategoria(id);

    } catch (error) {
        console.error("Error al obtener la categoría:", error);
        throw error;
    }
}

/**
 * Devuelve las categorías cargadas.
 */
export function obtenerCategoriasCargadas() {
    return categoriasCargadas;
}

/**
 * Busca categorías por nombre o descripción.
 */
export function buscarCategorias(texto) {
    const busqueda = texto.trim().toLowerCase();

    if (!busqueda) {
        return categoriasCargadas;
    }

    return categoriasCargadas.filter(categoria =>
        categoria.nombre.toLowerCase().includes(busqueda) ||
        (categoria.descripcion ?? "").toLowerCase().includes(busqueda)
    );
}

/**
 * Crea una categoría.
 */
export async function crearCategoria(datos) {
    try {
        const nuevaCategoria =
            await CategoriaService.crearCategoria(datos);

        if (nuevaCategoria.estado) {
            categoriasCargadas.push(nuevaCategoria);

            categoriasCargadas.sort((a, b) =>
                a.nombre.localeCompare(b.nombre)
            );
        }

        return nuevaCategoria;

    } catch (error) {
        console.error("Error al crear la categoría:", error);
        throw error;
    }
}

/**
 * Actualiza una categoría.
 */
export async function actualizarCategoria(id, datos) {
    try {
        const categoriaActualizada =
            await CategoriaService.actualizarCategoria(id, datos);

        const existe = categoriasCargadas.some(
            categoria => categoria.id === categoriaActualizada.id
        );

        if (categoriaActualizada.estado && existe) {
            categoriasCargadas = categoriasCargadas.map(categoria =>
                categoria.id === categoriaActualizada.id
                    ? categoriaActualizada
                    : categoria
            );
        } else if (categoriaActualizada.estado) {
            categoriasCargadas.push(categoriaActualizada);
        } else {
            categoriasCargadas = categoriasCargadas.filter(
                categoria => categoria.id !== categoriaActualizada.id
            );
        }

        categoriasCargadas.sort((a, b) =>
            a.nombre.localeCompare(b.nombre)
        );

        return categoriaActualizada;

    } catch (error) {
        console.error("Error al actualizar la categoría:", error);
        throw error;
    }
}

/**
 * Desactiva una categoría.
 */
export async function desactivarCategoria(id) {
    try {
        const categoriaDesactivada =
            await CategoriaService.desactivarCategoria(id);

        categoriasCargadas = categoriasCargadas.filter(
            categoria => categoria.id !== categoriaDesactivada.id
        );

        return categoriaDesactivada;

    } catch (error) {
        console.error("Error al desactivar la categoría:", error);
        throw error;
    }
}
