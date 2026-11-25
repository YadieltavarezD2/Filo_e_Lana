

import { supabase } from '../config/supabase.js';
import { Carrito } from '../entities/Carrito.js';

export class CarritoService {

    // ==========================================
    // 1. OBTENER CARRITO ACTIVO
    // ==========================================

    static async obtenerCarritoActivo(usuarioId) {

        const { data, error } = await supabase
            .from('carritos')
            .select(`
                *,
                items_carrito (
                    *,
                    variantes_producto (
                        *,
                        productos (*)
                    )
                )
            `)
            .eq('usuario_id', usuarioId)
            .eq('completado', false)
            .maybeSingle();

        if (error) throw error;

        return data ? new Carrito(data) : null;
    }


    // ==========================================
    // 2. CREAR CARRITO
    // ==========================================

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


    // ==========================================
    // 3. OBTENER O CREAR CARRITO
    // ==========================================

    static async obtenerOCrearCarrito(usuarioId) {

        if (!usuarioId) {
            throw new Error('Debes iniciar sesión para utilizar el carrito.');
        }

        const carrito = await this.obtenerCarritoActivo(usuarioId);

        if (carrito) return carrito;

        return this.crearCarrito(usuarioId);
    }


    // ==========================================
    // 4. OBTENER HISTORIAL DE CARRITOS
    // ==========================================

    static async obtenerHistorial(usuarioId) {

        const { data, error } = await supabase
            .from('carritos')
            .select(`
                *,
                items_carrito (
                    *,
                    variantes_producto (
                        *,
                        productos (*)
                    )
                )
            `)
            .eq('usuario_id', usuarioId)
            .eq('completado', true)
            .order('actualizado_en', { ascending: false });

        if (error) throw error;

        return data.map(c => new Carrito(c));
    }


    // ==========================================
    // 5. AGREGAR PRODUCTO AL CARRITO
    // ==========================================

    static async agregarProducto(usuarioId, varianteId, cantidad = 1) {

        varianteId = Number(varianteId);
        cantidad = Number(cantidad);

        if (!Number.isInteger(varianteId) || varianteId <= 0) {
            throw new Error('La variante seleccionada no es válida.');
        }

        if (!Number.isInteger(cantidad) || cantidad <= 0) {
            throw new Error('La cantidad debe ser mayor que cero.');
        }

        const carrito = await this.obtenerOCrearCarrito(usuarioId);

        // Comprobar que la variante y el producto estén activos.
        const { data: variante, error: varianteError } = await supabase
            .from('variantes_producto')
            .select(`
                id,
                precio,
                stock,
                estado,
                productos!inner (
                    id,
                    nombre,
                    estado
                )
            `)
            .eq('id', varianteId)
            .eq('estado', true)
            .eq('productos.estado', true)
            .single();

        if (varianteError) throw varianteError;

        if (variante.stock <= 0) {
            throw new Error('Esta variante no tiene existencias disponibles.');
        }

        // Buscar si ya existe en el carrito.
        const { data: itemExistente, error: buscarError } = await supabase
            .from('items_carrito')
            .select('*')
            .eq('carrito_id', carrito.id)
            .eq('variante_id', varianteId)
            .maybeSingle();

        if (buscarError) throw buscarError;

        const cantidadActual = itemExistente
            ? itemExistente.cantidad
            : 0;

        const nuevaCantidad = cantidadActual + cantidad;

        if (nuevaCantidad > variante.stock) {
            throw new Error(
                `Solo quedan ${variante.stock} unidades disponibles.`
            );
        }

        // Si ya existe, actualizar cantidad.
        if (itemExistente) {

            const { error } = await supabase
                .from('items_carrito')
                .update({
                    cantidad: nuevaCantidad,
                    actualizado_en: new Date().toISOString()
                })
                .eq('id', itemExistente.id)
                .eq('carrito_id', carrito.id);

            if (error) throw error;

        } else {

            // Si no existe, insertar un artículo nuevo.
            const { error } = await supabase
                .from('items_carrito')
                .insert({
                    carrito_id: carrito.id,
                    variante_id: varianteId,
                    cantidad
                });

            if (error) throw error;
        }

        return await this.obtenerCarritoActivo(usuarioId);
    }


    // ==========================================
    // 6. ACTUALIZAR CANTIDAD
    // ==========================================

    static async actualizarCantidad(usuarioId, itemId, cantidad) {

        itemId = Number(itemId);
        cantidad = Number(cantidad);

        if (!Number.isInteger(cantidad) || cantidad <= 0) {
            throw new Error('La cantidad debe ser mayor que cero.');
        }

        const carrito = await this.obtenerCarritoActivo(usuarioId);

        if (!carrito) {
            throw new Error('No tienes un carrito activo.');
        }

        // Recuperar el artículo y el stock de su variante.
        const { data: item, error: itemError } = await supabase
            .from('items_carrito')
            .select(`
                id,
                variantes_producto (
                    stock,
                    estado,
                    productos (
                        estado
                    )
                )
            `)
            .eq('id', itemId)
            .eq('carrito_id', carrito.id)
            .single();

        if (itemError) throw itemError;

        const variante = item.variantes_producto;

        if (!variante.estado || !variante.productos.estado) {
            throw new Error('Este producto ya no está disponible.');
        }

        if (cantidad > variante.stock) {
            throw new Error(
                `Solo quedan ${variante.stock} unidades disponibles.`
            );
        }

        const { error } = await supabase
            .from('items_carrito')
            .update({
                cantidad,
                actualizado_en: new Date().toISOString()
            })
            .eq('id', itemId)
            .eq('carrito_id', carrito.id);

        if (error) throw error;

        return await this.obtenerCarritoActivo(usuarioId);
    }


    // ==========================================
    // 7. ELIMINAR PRODUCTO
    // ==========================================

    static async eliminarProducto(usuarioId, itemId) {

        const carrito = await this.obtenerCarritoActivo(usuarioId);

        if (!carrito) {
            throw new Error('No tienes un carrito activo.');
        }

        const { error } = await supabase
            .from('items_carrito')
            .delete()
            .eq('id', itemId)
            .eq('carrito_id', carrito.id);

        if (error) throw error;

        return await this.obtenerCarritoActivo(usuarioId);
    }


    // ==========================================
    // 8. VACIAR CARRITO
    // ==========================================

    static async vaciarCarrito(usuarioId) {

        const carrito = await this.obtenerCarritoActivo(usuarioId);

        if (!carrito) return null;

        const { error } = await supabase
            .from('items_carrito')
            .delete()
            .eq('carrito_id', carrito.id);

        if (error) throw error;

        return await this.obtenerCarritoActivo(usuarioId);
    }


    // ==========================================
    // 9. CALCULAR TOTAL
    // ==========================================

    static calcularTotal(carrito) {

        if (!carrito || !carrito.items) return 0;

        return carrito.items.reduce((total, item) => {

            const precio = item.variante?.precio ?? 0;

            return total + (precio * item.cantidad);

        }, 0);
    }
}


