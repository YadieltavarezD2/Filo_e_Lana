
import { ItemCarrito } from "./ItemCarrito.js";

/** Convierte un registro de carrito y sus artículos de Supabase al modelo de la tienda. */
export class Carrito {
    constructor(datos = {}) {
        this.id = datos.id ?? null;
        this.usuarioId = datos.usuario_id ?? null;
        this.completado = datos.completado ?? false;

        // Artículos que contiene el carrito.
        this.items = (datos.items_carrito ?? []).map(
            item => new ItemCarrito(item)
        );

        this.creadoEn = datos.creado_en ?? null;
        this.actualizadoEn = datos.actualizado_en ?? null;
    }
}
