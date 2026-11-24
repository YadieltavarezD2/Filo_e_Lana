
import { UsuarioService } from "../services/usuario-service.js";

// Usuarios cargados en memoria.
let usuariosCargados = [];

/**
 * Carga los usuarios permitidos por las políticas RLS.
 */
export async function cargarUsuarios() {
    try {
        usuariosCargados = await UsuarioService.obtenerUsuarios();

        return usuariosCargados;

    } catch (error) {
        console.error("Error al cargar los usuarios:", error);
        throw error;
    }
}

/**
 * Obtiene los usuarios cargados.
 */
export function obtenerUsuariosCargados() {
    return usuariosCargados;
}

/**
 * Obtiene un usuario por su ID.
 */
export async function obtenerUsuario(id) {
    try {
        if (!id) {
            throw new Error("Se necesita el ID del usuario.");
        }

        return await UsuarioService.obtenerUsuario(id);

    } catch (error) {
        console.error("Error al obtener el usuario:", error);
        throw error;
    }
}

/**
 * Busca usuarios por nombre, apellido o teléfono.
 */
export function buscarUsuarios(texto) {
    const busqueda = texto.trim().toLowerCase();

    if (!busqueda) {
        return usuariosCargados;
    }

    return usuariosCargados.filter(usuario =>
        usuario.nombre.toLowerCase().includes(busqueda) ||
        (usuario.apellido ?? "").toLowerCase().includes(busqueda) ||
        (usuario.telefono ?? "").toLowerCase().includes(busqueda)
    );
}

/**
 * Filtra usuarios por estado.
 */
export function filtrarUsuariosPorEstado(estado) {
    if (estado === "todos" || estado === null || estado === undefined) {
        return usuariosCargados;
    }

    return usuariosCargados.filter(
        usuario => usuario.estado === estado
    );
}

/**
 * Crea un registro de usuario.
 */
export async function crearUsuario(datos) {
    try {
        const nuevoUsuario = await UsuarioService.crearUsuario(datos);

        if (nuevoUsuario.estado) {
            usuariosCargados.push(nuevoUsuario);

            usuariosCargados.sort((a, b) =>
                a.nombre.localeCompare(b.nombre)
            );
        }

        return nuevoUsuario;

    } catch (error) {
        console.error("Error al crear el usuario:", error);
        throw error;
    }
}

/**
 * Actualiza los datos de un usuario.
 */
export async function actualizarUsuario(id, datos) {
    try {
        const usuarioActualizado =
            await UsuarioService.actualizarUsuario(id, datos);

        const existe = usuariosCargados.some(
            usuario => usuario.id === usuarioActualizado.id
        );

        if (usuarioActualizado.estado && existe) {
            usuariosCargados = usuariosCargados.map(usuario =>
                usuario.id === usuarioActualizado.id
                    ? usuarioActualizado
                    : usuario
            );
        } else if (usuarioActualizado.estado) {
            usuariosCargados.push(usuarioActualizado);
        } else {
            usuariosCargados = usuariosCargados.filter(
                usuario => usuario.id !== usuarioActualizado.id
            );
        }

        usuariosCargados.sort((a, b) =>
            a.nombre.localeCompare(b.nombre)
        );

        return usuarioActualizado;

    } catch (error) {
        console.error("Error al actualizar el usuario:", error);
        throw error;
    }
}

/**
 * Desactiva un usuario.
 */
export async function desactivarUsuario(id) {
    try {
        const usuarioDesactivado =
            await UsuarioService.desactivarUsuario(id);

        usuariosCargados = usuariosCargados.filter(
            usuario => usuario.id !== usuarioDesactivado.id
        );

        return usuarioDesactivado;

    } catch (error) {
        console.error("Error al desactivar el usuario:", error);
        throw error;
    }
}

/**
 * Limpia los usuarios almacenados en memoria.
 */
export function limpiarUsuarios() {
    usuariosCargados = [];
}
