
import { supabase } from '../config/supabase.js';
import { Categoria } from '../entities/Categoria.js';

/** Acceso a lectura y mantenimiento de categorías en Supabase. */
export class CategoriaService {

    /** Lista categorías activas en orden alfabético. */
    static async obtenerCategorias() {
        const { data, error } = await supabase
            .from('categorias')
            .select('*')
            .eq('estado', true)
            .order('nombre');

        if (error) throw error;

        return data.map(c => new Categoria(c));
    }

    /** Obtiene una categoría por su identificador. */
    static async obtenerCategoria(id) {
        const { data, error } = await supabase
            .from('categorias')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        return new Categoria(data);
    }

    /** Inserta una categoría y devuelve el registro creado. */
    static async crearCategoria(categoria) {
        const { data, error } = await supabase
            .from('categorias')
            .insert(categoria)
            .select()
            .single();

        if (error) throw error;

        return new Categoria(data);
    }

    /** Actualiza los campos indicados de una categoría. */
    static async actualizarCategoria(id, categoria) {
        const { data, error } = await supabase
            .from('categorias')
            .update(categoria)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return new Categoria(data);
    }

    /** Desactiva una categoría sin borrar su registro histórico. */
    static async desactivarCategoria(id) {
        const { data, error } = await supabase
            .from('categorias')
            .update({ estado: false })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return new Categoria(data);
    }
}
