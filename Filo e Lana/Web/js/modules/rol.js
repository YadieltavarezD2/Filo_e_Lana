
import { RolService } from "../services/rol-service.js";

// Roles cargados en memoria.
let rolesCargados = [];

/**
 * Carga todos los roles activos.
 */
export async function cargarRoles() {
    try {
        rolesCargados = await RolService.obtenerRoles();

        return rolesCargados;

    } catch (error) {
        console.error("Error al cargar los roles:", error);
        throw error;
    }
}

/**
 * Devuelve los roles cargados.
 */
export function obtenerRolesCargados() {
    return rolesCargados;
}

/**
 * Obtiene un rol específico por su ID.
 */
export async function obtenerRol(id) {
    try {
        if (!id) {
            throw new Error("Se necesita el ID del rol.");
        }

        return await RolService.obtenerRol(id);

    } catch (error) {
        console.error("Error al obtener el rol:", error);
        throw error;
    }
}

/**
 * Busca roles por nombre o descripción.
 */
export function buscarRoles(texto) {
    const busqueda = texto.trim().toLowerCase();

    if (!busqueda) {
        return rolesCargados;
    }

    return rolesCargados.filter(rol =>
        rol.nombre.toLowerCase().includes(busqueda) ||
        (rol.descripcion ?? "").toLowerCase().includes(busqueda)
    );
}

/**
 * Limpia los roles almacenados en memoria.
 */
export function limpiarRoles() {
    rolesCargados = [];
}
