
import { supabase } from '../config/supabase.js';
import { Carrito } from '../entities/Carrito.js';

/** Lee y modifica carritos persistidos en las tablas carritos e items_carrito. */
export class CarritoService {

    /** Busca el carrito incompleto del usuario e incluye artículos, variantes y productos. */
    static async obtenerCarritoActivo(usuarioId) {
        const { data, error } = await supabase
            .from('carritos')
           .select(`
    *,
    items_carrito(
        *,
        variantes_producto(
            *,
            productos(*)
        )
    )
`)
            .eq('usuario_id', usuarioId)
            .eq('completado', false)
            .maybeSingle();

        if (error) throw error;

        return data ? new Carrito(data) : null;
    }

    /** Crea un carrito nuevo para el usuario indicado. */
    static async crearCarrito(usuarioId) {
        const { data, error } = await supabase
            .from('carritos')
            .insert({
                usuario_id: usuarioId,
                completado: false
            })
            .select()
            .single();

        if (error) throw error;

        return new Carrito(data);
    }

    /** Reutiliza el carrito activo o crea uno cuando todavía no existe. */
    static async obtenerOCrearCarrito(usuarioId) {
        const carrito = await this.obtenerCarritoActivo(usuarioId);

        if (carrito) return carrito;

        return this.crearCarrito(usuarioId);
    }

    /** Devuelve los carritos completados más recientes, junto con sus artículos. */
    static async obtenerHistorial(usuarioId) {
        const { data, error } = await supabase
            .from('carritos')
           .select(`
    *,
    items_carrito(
        *,
        variantes_producto(
            *,
            productos(*)
        )
    )
`)
            .eq('usuario_id', usuarioId)
            .eq('completado', true)
            .order('actualizado_en', { ascending: false });

        if (error) throw error;

        return data.map(c => new Carrito(c));
    }
}
