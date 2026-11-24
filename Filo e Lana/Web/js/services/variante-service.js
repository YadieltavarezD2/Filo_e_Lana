
import { supabase } from '../config/supabase.js';
import { VarianteProducto } from '../entities/VarianteProducto.js';

/** Administra las variantes vendibles de los productos en Supabase. */
export class VarianteService {

    /** Lista las variantes activas de un producto. */
    static async obtenerVariantes(productoId) {
        const { data, error } = await supabase
            .from('variantes_producto')
            .select('*')
            .eq('producto_id', productoId)
            .eq('estado', true)
            .order('id');

        if (error) throw error;

        return data.map(v => new VarianteProducto(v));
    }

    /** Obtiene una variante junto con su producto. */
    static async obtenerVariante(id) {
        const { data, error } = await supabase
            .from('variantes_producto')
            .select('*, productos(*)')
            .eq('id', id)
            .single();

        if (error) throw error;

        return new VarianteProducto(data);
    }

    /** Inserta una variante nueva. */
    static async crearVariante(variante) {
        const { data, error } = await supabase
            .from('variantes_producto')
            .insert(variante)
            .select()
            .single();

        if (error) throw error;

        return new VarianteProducto(data);
    }

    /** Actualiza atributos de la variante sin modificar su stock. */
    static async actualizarVariante(id, variante) {
        // No permitir modificar stock desde este método.
        const { stock, ...datosPermitidos } = variante;

        const { data, error } = await supabase
            .from('variantes_producto')
            .update(datosPermitidos)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return new VarianteProducto(data);
    }

    /** Desactiva una variante sin eliminar su registro. */
    static async desactivarVariante(id) {
        const { data, error } = await supabase
            .from('variantes_producto')
            .update({ estado: false })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return new VarianteProducto(data);
    }
}
