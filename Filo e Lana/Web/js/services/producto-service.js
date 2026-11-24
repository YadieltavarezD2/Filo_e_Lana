
import { supabase } from '../config/supabase.js';
import { Producto } from '../entities/Producto.js';

export class ProductoService {

    // Obtener todos los productos activos con sus categorías y variantes activas.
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

    // Obtener un producto activo por su ID.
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

    // Crear producto.
    static async crearProducto(producto) {
        const { data, error } = await supabase
            .from('productos')
            .insert(producto)
            .select()
            .single();

        if (error) throw error;

        return new Producto(data);
    }

    // Actualizar producto.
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

    // Desactivar producto.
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


