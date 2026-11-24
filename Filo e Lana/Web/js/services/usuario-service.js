
import { supabase } from '../config/supabase.js';
import { Usuario } from '../entities/Usuario.js';

/** Acceso a los registros de public.usuarios, sujetos a las políticas RLS activas. */
export class UsuarioService {

    /** Lista los usuarios que la sesión tiene permiso para consultar. */
    static async obtenerUsuarios() {
        const { data, error } = await supabase
            .from('usuarios')
            .select('*')
            .order('nombre');

        if (error) throw error;

        return data.map(u => new Usuario(u));
    }

    /** Obtiene un usuario por su identificador. */
    static async obtenerUsuario(id) {
        const { data, error } = await supabase
            .from('usuarios')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        return new Usuario(data);
    }

    /** Inserta un registro en public.usuarios; no crea una identidad de Auth. */
    static async crearUsuario(usuario) {
        const { data, error } = await supabase
            .from('usuarios')
            .insert(usuario)
            .select()
            .single();

        if (error) throw error;

        return new Usuario(data);
    }

    /** Actualiza datos del registro público de usuario. */
    static async actualizarUsuario(id, usuario) {
        const { data, error } = await supabase
            .from('usuarios')
            .update(usuario)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return new Usuario(data);
    }

    /** Desactiva un registro; la autorización debe estar protegida por RLS. */
    static async desactivarUsuario(id) {
        const { data, error } = await supabase
            .from('usuarios')
            .update({ estado: false })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return new Usuario(data);
    }
}
