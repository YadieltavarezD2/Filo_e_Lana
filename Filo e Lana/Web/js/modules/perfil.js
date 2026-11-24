
import { PerfilService } from "../services/perfil-service.js";

// Perfiles cargados en memoria.
let perfilesCargados = [];
let miPerfil = null;

/**
 * Carga el perfil del usuario autenticado.
 */
export async function cargarMiPerfil() {
    try {
        miPerfil = await PerfilService.obtenerMiPerfil();

        return miPerfil;

    } catch (error) {
        console.error("Error al cargar mi perfil:", error);
        throw error;
    }
}

/**
 * Devuelve el perfil del usuario actual.
 */
export function obtenerMiPerfil() {
    return miPerfil;
}

/**
 * Carga todos los perfiles permitidos por RLS.
 */
export async function cargarPerfiles() {
    try {
        perfilesCargados = await PerfilService.obtenerPerfiles();

        return perfilesCargados;

    } catch (error) {
        console.error("Error al cargar los perfiles:", error);
        throw error;
    }
}

/**
 * Devuelve los perfiles cargados.
 */
export function obtenerPerfilesCargados() {
    return perfilesCargados;
}

/**
 * Actualiza el nombre visible del usuario autenticado.
 */
export async function actualizarNombreMostrar(nombreMostrar) {
    try {
        if (!nombreMostrar?.trim()) {
            throw new Error("El nombre visible no puede estar vacío.");
        }

        miPerfil = await PerfilService.actualizarPerfil(
            nombreMostrar.trim()
        );

        return miPerfil;

    } catch (error) {
        console.error("Error al actualizar el perfil:", error);
        throw error;
    }
}

/**
 * Busca perfiles por nombre visible.
 */
export function buscarPerfiles(texto) {
    const busqueda = texto.trim().toLowerCase();

    if (!busqueda) {
        return perfilesCargados;
    }

    return perfilesCargados.filter(perfil =>
        perfil.nombreMostrar.toLowerCase().includes(busqueda)
    );
}

/**
 * Filtra perfiles por estado.
 */
export function filtrarPerfilesPorEstado(estado) {
    if (estado === "todos" || estado === null || estado === undefined) {
        return perfilesCargados;
    }

    return perfilesCargados.filter(
        perfil => perfil.estado === estado
    );
}

/**
 * Crea un empleado mediante una Edge Function.
 */
export async function crearEmpleado(datos) {
    try {
        return await PerfilService.crearEmpleado(datos);

    } catch (error) {
        console.error("Error al crear el empleado:", error);
        throw error;
    }
}

/**
 * Desactiva un empleado mediante una Edge Function.
 */
export async function desactivarEmpleado(usuarioId) {
    try {
        if (!usuarioId) {
            throw new Error("Se necesita el ID del usuario.");
        }

        const resultado =
            await PerfilService.desactivarEmpleado(usuarioId);

        perfilesCargados = perfilesCargados.filter(
            perfil => perfil.id !== usuarioId
        );

        return resultado;

    } catch (error) {
        console.error("Error al desactivar el empleado:", error);
        throw error;
    }
}

/**
 * Limpia los perfiles almacenados en memoria.
 */
export function limpiarPerfiles() {
    perfilesCargados = [];
    miPerfil = null;
}
