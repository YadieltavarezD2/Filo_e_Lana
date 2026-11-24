
import { supabase } from '../config/supabase.js';
import { Perfil } from '../entities/Perfil.js';

async function invokeProfileFunction(name, body) {
    const { data, error } = await supabase.functions.invoke(name, { body });
    if (!error) return data;

    const response = error.context;
    if (response && typeof response.clone === 'function') {
        let payload = null;
        try {
            payload = await response.clone().json();
        } catch {
            payload = null;
        }
        if (typeof payload?.error === 'string') {
            throw new Error(payload.error);
        }
    }

    throw error;
}

/** Acceso a perfiles, roles y operaciones administrativas delegadas a Edge Functions. */
export class PerfilService {

    /** Comprueba si la sesión tiene un perfil activo de personal según las políticas RLS. */
    static async tienePerfilActivo() {
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError?.name === 'AuthSessionMissingError') return false;
        if (userError) throw userError;
        if (!userData.user) return false;

        const { data, error } = await supabase
            .from('perfiles')
            .select('id, estado')
            .eq('id', userData.user.id)
            .maybeSingle();

        if (error) throw error;

        return Boolean(data && data.estado);
    }

    /** Obtiene el perfil y el rol asociado a la sesión actual. */
    static async obtenerMiPerfil() {
        const { data, error } = await supabase
            .from('perfiles')
            .select('*, roles(*)')
            .single();

        if (error) throw error;

        return new Perfil(data);
    }

    /** Lista perfiles visibles según las políticas RLS. */
    static async obtenerPerfiles() {
        const { data, error } = await supabase
            .from('perfiles')
            .select('*, roles(*)')
            .order('nombre_mostrar');

        if (error) throw error;

        return data.map(p => new Perfil(p));
    }

    /** Lista perfiles y roles desde una Edge Function autorizada para administradores. */
    static async listarEmpleados() {
        return invokeProfileFunction('listar-empleados', {});
    }

    /** Actualiza el nombre mostrado del perfil actual. */
    static async actualizarPerfil(nombreMostrar) {
        const { data, error } = await supabase
            .from('perfiles')
            .update({ nombre_mostrar: nombreMostrar })
            .select()
            .single();

        if (error) throw error;

        return new Perfil(data);
    }

    /** Delega la creación de un empleado a la Edge Function crear-empleado. */
    static async crearEmpleado(datos) {
        return invokeProfileFunction('crear-empleado', datos);
    }

    /** Delega la desactivación de un empleado a la Edge Function desactivar-empleado. */
    static async desactivarEmpleado(usuarioId) {
        const { data, error } = await supabase.functions.invoke(
            'desactivar-empleado',
            { body: { usuarioId } }
        );

        if (error) throw error;

        return data;
    }
}
