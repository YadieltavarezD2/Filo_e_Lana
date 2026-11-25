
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

    // Obtener productos y variantes de cualquier estado para su administración.
    static async obtenerProductosAdmin() {
        const { data, error } = await supabase
            .from('productos')
            .select(`
                *,
                categorias(*),
                variantes_producto(*)
            `)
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
    // DIAGNÓSTICO TEMPORAL: comprobar sesión y permisos
    const { data: { user }, error: authError } =
        await supabase.auth.getUser();

    const { data: esAdmin, error: adminError } =
        await supabase.rpc('tiene_rol', {
            nombre_rol: 'Administrador'
        });

    const { data: esInventario, error: inventarioError } =
        await supabase.rpc('tiene_rol', {
            nombre_rol: 'Inventario'
        });

    console.log('USUARIO AUTENTICADO:', user);
    console.log('ERROR DE AUTENTICACIÓN:', authError);
    console.log('ES ADMINISTRADOR:', esAdmin);
    console.log('ERROR ADMIN:', adminError);
    console.log('ES INVENTARIO:', esInventario);
    console.log('ERROR INVENTARIO:', inventarioError);

    // CREAR PRODUCTO
    const { data, error } = await supabase
        .from('productos')
        .insert(producto)
        .select()
        .single();

    if (error) throw error;

    return new Producto(data);
}


    // Crear producto y variante inicial en una sola operación.
    
// Crear producto y su variante inicial.
static async crearProductoConVariante(producto, variante) {
    // 1. Crear el producto.
    const { data: nuevoProducto, error: errorProducto } = await supabase
        .from('productos')
        .insert(producto)
        .select()
        .single();

    if (errorProducto) throw errorProducto;

    // 2. Crear la variante relacionada con el producto.
    const { error: errorVariante } = await supabase
        .from('variantes_producto')
        .insert({
            ...variante,
            producto_id: nuevoProducto.id
        });

    if (errorVariante) throw errorVariante;

    // 3. Obtener el producto con su categoría y sus variantes.
    const { data, error } = await supabase
        .from('productos')
        .select(`
            *,
            categorias(*),
            variantes_producto(*)
        `)
        .eq('id', nuevoProducto.id)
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


