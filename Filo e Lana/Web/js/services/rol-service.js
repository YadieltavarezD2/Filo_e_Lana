
import { supabase } from '../config/supabase.js';
import { Rol } from '../entities/Rol.js';

/** Consulta roles disponibles y delega el filtrado de acceso en RLS. */
export class RolService {

    /** Lista roles activos en orden alfabético. */
    static async obtenerRoles() {
        const { data, error } = await supabase
            .from('roles')
            .select('*')
            .eq('estado', true)
            .order('nombre');

        if (error) throw error;

        return data.map(r => new Rol(r));
    }

    /** Obtiene un rol por su identificador. */
    static async obtenerRol(id) {
        const { data, error } = await supabase
            .from('roles')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        return new Rol(data);
    }
}
