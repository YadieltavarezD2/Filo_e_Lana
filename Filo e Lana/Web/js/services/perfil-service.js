import { supabase } from '../config/supabase.js';
import { Perfil } from '../entities/Perfil.js';

export class PerfilService {

    // Obtener el perfil del usuario autenticado.
    static async obtenerMiPerfil() {

        // Comprobar quién inició sesión.
        const { data: { user }, error: authError } =
            await supabase.auth.getUser();

        if (authError) throw authError;

        // Si no hay sesión, no existe perfil que consultar.
        if (!user) return null;

        const { data, error } = await supabase
            .from('perfiles')
            .select(`
                *,
                roles (
                    id,
                    nombre,
                    estado
                )
            `)
            .eq('id', user.id)
            .maybeSingle();

        if (error) throw error;

        // Una cuenta de comprador puede no tener perfil.
        if (!data) return null;

        return new Perfil(data);
    }

    // Obtener todos los perfiles (administrador).
    static async obtenerPerfiles() {
        const { data, error } = await supabase
            .from('perfiles')
            .select('*, roles(*)')
            .order('nombre_mostrar');

        if (error) throw error;

        return data.map(p => new Perfil(p));
    }

    // Actualizar nombre visible.
    static async actualizarPerfil(nombreMostrar) {
        const { data, error } = await supabase
            .from('perfiles')
            .update({ nombre_mostrar: nombreMostrar })
            .select('*, roles(*)')
            .single();

        if (error) throw error;

        return new Perfil(data);
    }

    // Crear empleado mediante Edge Function.
    static async crearEmpleado(datos) {
        const { data, error } = await supabase.functions.invoke(
            'crear-empleado',
            { body: datos }
        );

        if (error) throw error;

        return data;
    }

    // Desactivar empleado mediante Edge Function.
    static async desactivarEmpleado(usuarioId) {
        const { data, error } = await supabase.functions.invoke(
            'desactivar-empleado',
            { body: { usuarioId } }
        );

        if (error) throw error;

        return data;
    }
}