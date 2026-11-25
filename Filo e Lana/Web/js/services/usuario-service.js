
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

    // Obtener los datos del usuario que inició sesión
    static async obtenerMiUsuario() {
        const { data: { user }, error: authError } =
            await supabase.auth.getUser();

        if (authError) throw authError;
        if (!user) return null;

        const { data, error } = await supabase
            .from('usuarios')
            .select('*')
            .eq('id', user.id)
            .maybeSingle();

        if (error) throw error;
        if (!data) return null;

        return new Usuario(data);
    }

    // Crear registro de usuario (operación administrativa)
    static async crearUsuario(usuario) {
        const { data, error } = await supabase
            .from('usuarios')
            .insert(usuario)
            .select()
            .single();

        if (error) throw error;

        return new Usuario(data);
    }

    // Actualizar datos de un usuario por ID (operación administrativa)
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

    // Actualizar los datos personales del usuario autenticado
    static async actualizarMisDatos(datos) {
        const { data: { user }, error: authError } =
            await supabase.auth.getUser();

        if (authError) throw authError;
        if (!user) throw new Error('Debes iniciar sesión.');

        // Solo permitimos modificar estos campos
        const camposPermitidos = [
            'nombre',
            'apellido',
            'telefono',
            'provincia',
            'municipio',
            'sector',
            'calle',
            'numero_casa',
            'referencia'
        ];

        const datosPermitidos = {};

        for (const campo of camposPermitidos) {
            if (Object.prototype.hasOwnProperty.call(datos, campo)) {
                datosPermitidos[campo] = datos[campo];
            }
        }

        if (Object.keys(datosPermitidos).length === 0) {
            throw new Error('No hay datos válidos para actualizar.');
        }

        const { data, error } = await supabase
            .from('usuarios')
            .update(datosPermitidos)
            .eq('id', user.id)
            .select()
            .single();

        if (error) throw error;

        return new Usuario(data);

        if (datosPermitidos.nombre !== undefined &&
    datosPermitidos.nombre.trim() === '') {
    throw new Error('El nombre no puede estar vacío.');
}
    }

    // Desactivar usuario (operación administrativa protegida)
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
