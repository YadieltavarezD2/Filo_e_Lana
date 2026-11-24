
import { supabase } from '../config/supabase.js';
import { Producto } from '../entities/Producto.js';

/** Lee y mantiene productos del catálogo en Supabase. */
export class ProductoService {

    /** Lista productos activos con su categoría. */
    static async obtenerProductos() {
        const { data, error } = await supabase
            .from('productos')
            .select(`
                *,
                categorias(*),
                variantes_producto(*)
            `)
            .eq('estado', true)
            .eq('variantes_producto.estado', true)
            .order('nombre');

        if (error) throw error;

        return data.map(producto => new Producto(producto));
    }

    /** Obtiene un producto, su categoría y las variantes asociadas. */
    static async obtenerProducto(id) {
        const { data, error } = await supabase
            .from('productos')
            .select(`
                *,
                categorias(*),
                variantes_producto(*)
            `)
            .eq('id', id)
            .eq('estado', true)
            .eq('variantes_producto.estado', true)
            .single();

        if (error) throw error;

        return new Producto(data);
    }

    /** Inserta un producto y devuelve el registro guardado. */
    static async crearProducto(producto) {
        const { data, error } = await supabase
            .from('productos')
            .insert(producto)
            .select()
            .single();

        if (error) throw error;

        return new Producto(data);
    }

    /** Actualiza los datos indicados de un producto. */
    static async actualizarProducto(id, producto) {
        const { data, error } = await supabase
            .from('productos')
            .update(producto)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return new Producto(data);
    }

    /** Desactiva un producto sin eliminar su registro. */
    static async desactivarProducto(id) {
        const { data, error } = await supabase
            .from('productos')
            .update({ estado: false })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return new Producto(data);
    }
}


