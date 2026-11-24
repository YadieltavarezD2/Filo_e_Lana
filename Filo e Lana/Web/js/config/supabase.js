
import { createClient } from '@supabase/supabase-js';

// Obtener las variables de entorno
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Verificar que existan las credenciales
if (!supabaseUrl || !supabaseKey) {
    throw new Error(
        'Configura VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY en Web/.env.local.'
    );
}

// Crear el cliente de Supabase
export const supabase = createClient(
    supabaseUrl,
    supabaseKey
);
