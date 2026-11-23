
import { supabase } from '../config/supabase.js';
import { Producto } from '../entities/Producto.js';

export class ProductoService {

    // Catálogo de productos activos
    static async obtenerProductos() {
        const { data, error } = await supabase
            .from('productos')
            .select('*, categorias(*)')
            .eq('estado', true)
            .order('nombre');

        if (error) throw error;

        return data.map(p => new Producto(p));
    }

    // Obtener producto y sus variantes
    static async obtenerProducto(id) {
        const { data, error } = await supabase
            .from('productos')
            .select(`
                *,
                categorias(*),
                variantes_producto(*)
            `)
            .eq('id', id)
            .single();

        if (error) throw error;

        return new Producto(data);
    }

    // Buscar por slug
    static async obtenerPorSlug(slug) {
        const { data, error } = await supabase
            .from('productos')
            .select('*, categorias(*), variantes_producto(*)')
            .eq('slug', slug)
            .eq('estado', true)
            .single();

        if (error) throw error;

        return new Producto(data);
    }

    // Crear producto
    static async crearProducto(producto) {
        const { data, error } = await supabase
            .from('productos')
            .insert(producto)
            .select()
            .single();

        if (error) throw error;

        return new Producto(data);
    }

    // Actualizar producto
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

    // Desactivar producto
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
