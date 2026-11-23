
import { supabase } from '../config/supabase.js';

export class AuthService {

    // Registrar una cuenta de cliente
    static async registrarCliente(email, password) {
        const { data, error } = await supabase.auth.signUp({
            email,
            password
        });

        if (error) throw error;

        return data;
    }

    // Iniciar sesión
    static async iniciarSesion(email, password) {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        return data;
    }

    // Cerrar sesión
    static async cerrarSesion() {
        const { error } = await supabase.auth.signOut();

        if (error) throw error;

        return true;
    }

    // Obtener sesión actual
    static async obtenerSesion() {
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        return data.session;
    }

    // Obtener usuario autenticado
    static async obtenerUsuarioActual() {
        const { data, error } = await supabase.auth.getUser();

        if (error) throw error;

        return data.user;
    }

    // Recuperar contraseña
    static async recuperarPassword(email) {
        const { data, error } = await supabase.auth.resetPasswordForEmail(
            email
        );

        if (error) throw error;

        return data;
    }
}
