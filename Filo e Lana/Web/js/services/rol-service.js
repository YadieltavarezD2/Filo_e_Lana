
import { supabase } from '../config/supabase.js';
import { Rol } from '../entities/Rol.js';

export class RolService {

    // Obtener roles activos
    static async obtenerRoles() {
        const { data, error } = await supabase
            .from('roles')
            .select('*')
            .eq('estado', true)
            .order('nombre');

        if (error) throw error;

        return data.map(r => new Rol(r));
    }

    // Obtener un rol por ID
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
