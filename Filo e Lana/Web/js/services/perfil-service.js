
import { supabase } from '../config/supabase.js';
import { Perfil } from '../entities/Perfil.js';

export class PerfilService {

    // Obtener mi perfil
    static async obtenerMiPerfil() {
        const { data, error } = await supabase
            .from('perfiles')
            .select('*, roles(*)')
            .single();

        if (error) throw error;

        return new Perfil(data);
    }

    // Obtener todos los perfiles (administrador)
    static async obtenerPerfiles() {
        const { data, error } = await supabase
            .from('perfiles')
            .select('*, roles(*)')
            .order('nombre_mostrar');

        if (error) throw error;

        return data.map(p => new Perfil(p));
    }

    // Actualizar nombre visible
    static async actualizarPerfil(nombreMostrar) {
        const { data, error } = await supabase
            .from('perfiles')
            .update({ nombre_mostrar: nombreMostrar })
            .select()
            .single();

        if (error) throw error;

        return new Perfil(data);
    }

    // Crear empleado mediante Edge Function
    static async crearEmpleado(datos) {
        const { data, error } = await supabase.functions.invoke(
            'crear-empleado',
            { body: datos }
        );

        if (error) throw error;

        return data;
    }

    // Desactivar empleado mediante Edge Function
    static async desactivarEmpleado(usuarioId) {
        const { data, error } = await supabase.functions.invoke(
            'desactivar-empleado',
            { body: { usuarioId } }
        );

        if (error) throw error;

        return data;
    }
}
