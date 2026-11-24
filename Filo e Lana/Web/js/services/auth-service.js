
export class AuthService {

    static async obtenerCliente() {
        const { supabase } = await import('../config/supabase.js');
        return supabase;
    }

    // Registrar una cuenta de cliente
    static async registrarCliente(email, password, nombreCompleto) {
        const supabase = await AuthService.obtenerCliente();
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: nombreCompleto,
                    nombre_completo: nombreCompleto
                }
            }
        });

        if (error) throw error;

        return data;
    }

    // Iniciar sesión
    static async iniciarSesion(email, password) {
        const supabase = await AuthService.obtenerCliente();
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        return data;
    }

    // Cerrar sesión
    static async cerrarSesion() {
        const supabase = await AuthService.obtenerCliente();
        const { error } = await supabase.auth.signOut();

        if (error) throw error;

        return true;
    }

    // Obtener sesión actual
    static async obtenerSesion() {
        const supabase = await AuthService.obtenerCliente();
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        return data.session;
    }

    // Obtener usuario autenticado
    static async obtenerUsuarioActual() {
        const supabase = await AuthService.obtenerCliente();
        const { data, error } = await supabase.auth.getUser();

        if (error?.name === 'AuthSessionMissingError') return null;
        if (error) throw error;

        return data.user;
    }

    // Recuperar contraseña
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

    static async actualizarPerfil(datos) {
        const supabase = await AuthService.obtenerCliente();
        const { data, error } = await supabase.auth.updateUser({
            data: datos
        });

        if (error) throw error;

        return data.user;
    }

    static async actualizarPassword(password) {
        const supabase = await AuthService.obtenerCliente();
        const { data, error } = await supabase.auth.updateUser({ password });

        if (error) throw error;

        return data.user;
    }
}
