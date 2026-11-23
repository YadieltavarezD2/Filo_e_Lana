
import { supabase } from '../config/supabase.js';
import { Usuario } from '../entities/Usuario.js';

export class UsuarioService {

    // Obtener los usuarios que las políticas permitan consultar
    static async obtenerUsuarios() {
        const { data, error } = await supabase
            .from('usuarios')
            .select('*')
            .order('nombre');

        if (error) throw error;

        return data.map(u => new Usuario(u));
    }

    // Obtener un usuario por su ID
    static async obtenerUsuario(id) {
        const { data, error } = await supabase
            .from('usuarios')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        return new Usuario(data);
    }

    // Crear registro de usuario
    static async crearUsuario(usuario) {
        const { data, error } = await supabase
            .from('usuarios')
            .insert(usuario)
            .select()
            .single();

        if (error) throw error;

        return new Usuario(data);
    }

    // Actualizar datos personales y dirección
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

    // Desactivar usuario
    // Requiere una operación administrativa protegida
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
