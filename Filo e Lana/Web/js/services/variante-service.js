
import { supabase } from '../config/supabase.js';
import { VarianteProducto } from '../entities/VarianteProducto.js';

export class VarianteService {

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

    static async obtenerVariante(id) {
        const { data, error } = await supabase
            .from('variantes_producto')
            .select('*, productos(*)')
            .eq('id', id)
            .single();

        if (error) throw error;

        return new VarianteProducto(data);
    }

    static async crearVariante(variante) {
        const { data, error } = await supabase
            .from('variantes_producto')
            .insert(variante)
            .select()
            .single();

        if (error) throw error;

        return new VarianteProducto(data);
    }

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
