
import { supabase } from '../config/supabase.js';

async function probarConexion() {
    try {
        const { data, error } = await supabase
            .from('categorias')
            .select('id, nombre')
            .limit(5);

        if (error) {
            throw error;
        }

        console.log('¡Conexión con Supabase exitosa!');
        console.log('Categorías:', data);

    } catch (error) {
        console.error('Error de conexión:', error.message);
    }
}

probarConexion();
