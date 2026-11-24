
import { supabase } from '../config/supabase.js';
import { Carrito } from '../entities/Carrito.js';

export class CarritoService {

    // Obtener carrito activo del usuario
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

    // Crear carrito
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

    // Obtener carrito o crear uno si no existe
    static async obtenerOCrearCarrito(usuarioId) {
        const carrito = await this.obtenerCarritoActivo(usuarioId);

        if (carrito) return carrito;

        return this.crearCarrito(usuarioId);
    }

    // Obtener historial de carritos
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
