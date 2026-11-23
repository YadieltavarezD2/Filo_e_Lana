
import { supabase } from '../config/supabase.js';
import { ItemCarrito } from '../entities/ItemCarrito.js';

export class ItemCarritoService {

    // Obtener artículos del carrito
    static async obtenerItems(carritoId) {
        const { data, error } = await supabase
            .from('items_carrito')
            .select('*, variantes_producto(*, productos(*))')
            .eq('carrito_id', carritoId)
            .order('creado_en');

        if (error) throw error;

        return data.map(i => new ItemCarrito(i));
    }

    // Agregar artículo
    static async agregarItem(carritoId, varianteId, cantidad = 1) {
        if (!Number.isInteger(cantidad) || cantidad < 1) {
            throw new Error('La cantidad debe ser un entero mayor que cero.');
        }

        const { data, error } = await supabase
            .from('items_carrito')
            .upsert(
                {
                    carrito_id: carritoId,
                    variante_id: varianteId,
                    cantidad
                },
                {
                    onConflict: 'carrito_id,variante_id'
                }
            )
            .select()
            .single();

        if (error) throw error;

        return new ItemCarrito(data);
    }

    // Cambiar cantidad
    static async actualizarCantidad(itemId, cantidad) {
        if (!Number.isInteger(cantidad) || cantidad < 1) {
            throw new Error('La cantidad debe ser un entero mayor que cero.');
        }

        const { data, error } = await supabase
            .from('items_carrito')
            .update({ cantidad })
            .eq('id', itemId)
            .select()
            .single();

        if (error) throw error;

        return new ItemCarrito(data);
    }

    // Eliminar artículo
    static async eliminarItem(itemId) {
        const { error } = await supabase
            .from('items_carrito')
            .delete()
            .eq('id', itemId);

        if (error) throw error;

        return true;
    }

    // Vaciar carrito
    static async vaciarCarrito(carritoId) {
        const { error } = await supabase
            .from('items_carrito')
            .delete()
            .eq('carrito_id', carritoId);

        if (error) throw error;

        return true;
    }
}
