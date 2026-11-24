
/** Agrupa las operaciones de autenticación y perfil realizadas con Supabase Auth. */
export class AuthService {

    /** Carga la configuración de Supabase cuando se necesita una operación de Auth. */
    static async obtenerCliente() {
        const { supabase } = await import('../config/supabase.js');
        return supabase;
    }

    /** Registra un cliente y entrega sus datos iniciales al trigger de public.usuarios. */
    static async registrarCliente(email, password, datosCliente) {
        const supabase = await AuthService.obtenerCliente();
        const nombreCompleto = `${datosCliente.nombre} ${datosCliente.apellido}`.trim();
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    tipo_usuario: 'cliente',
                    nombre: datosCliente.nombre,
                    apellido: datosCliente.apellido,
                    telefono: datosCliente.telefono,
                    provincia: datosCliente.provincia,
                    municipio: datosCliente.municipio,
                    sector: datosCliente.sector,
                    calle: datosCliente.calle,
                    numero_casa: datosCliente.numeroCasa,
                    referencia: datosCliente.referencia,
                    first_name: datosCliente.nombre,
                    last_name: datosCliente.apellido,
                    phone: datosCliente.telefono,
                    full_name: nombreCompleto,
                    nombre_completo: nombreCompleto
                }
            }
        });

        if (error) throw error;

        return data;
    }

    /** Inicia sesión con correo y contraseña. */
    static async iniciarSesion(email, password) {
        const supabase = await AuthService.obtenerCliente();
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        return data;
    }

    /** Cierra la sesión activa en Supabase. */
    static async cerrarSesion() {
        const supabase = await AuthService.obtenerCliente();
        const { error } = await supabase.auth.signOut();

        if (error) throw error;

        return true;
    }

    /** Devuelve la sesión persistida en el navegador, o null si no hay una. */
    static async obtenerSesion() {
        const supabase = await AuthService.obtenerCliente();
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        return data.session;
    }

    /** Consulta la identidad autenticada; devuelve null cuando no hay sesión. */
    static async obtenerUsuarioActual() {
        const supabase = await AuthService.obtenerCliente();
        const { data, error } = await supabase.auth.getUser();

        if (error?.name === 'AuthSessionMissingError') return null;
        if (error) throw error;

        return data.user;
    }

    /** Envía un correo de recuperación con retorno al formulario para cambiar la contraseña. */
    static async recuperarPassword(email) {
        const supabase = await AuthService.obtenerCliente();
        const redirectTo = new URL(
            'Restablecer_Contrasena.html?recovery=1',
            window.location.href
        ).toString();
        const { data, error } = await supabase.auth.resetPasswordForEmail(
            email,
            { redirectTo }
        );

        if (error) throw error;

        return data;
    }

    /** Actualiza los metadatos del usuario autenticado. */
    static async actualizarPerfil(datos) {
        const supabase = await AuthService.obtenerCliente();
        const { data, error } = await supabase.auth.updateUser({
            data: datos
        });

        if (error) throw error;

        return data.user;
    }

    /** Cambia la contraseña del usuario autenticado. */
    static async actualizarPassword(password) {
        const supabase = await AuthService.obtenerCliente();
        const { data, error } = await supabase.auth.updateUser({ password });

        if (error) throw error;

        return data.user;
    }
}
