
import { supabase } from '../config/supabase.js';
import { Categoria } from '../entities/Categoria.js';

export class CategoriaService {

    static async obtenerCategorias() {
        const { data, error } = await supabase
            .from('categorias')
            .select('*')
            .eq('estado', true)
            .order('nombre');

        if (error) throw error;

        return data.map(c => new Categoria(c));
    }

    static async obtenerTodasLasCategorias() {
        const { data, error } = await supabase
            .from('categorias')
            .select('*')
            .order('nombre');

        if (error) throw error;

        return data.map(c => new Categoria(c));
    }

    static async obtenerCategoria(id) {
        const { data, error } = await supabase
            .from('categorias')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        return new Categoria(data);
    }

    static async crearCategoria(categoria) {
        const { data, error } = await supabase
            .from('categorias')
            .insert(categoria)
            .select()
            .single();

        if (error) throw error;

        return new Categoria(data);
    }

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
