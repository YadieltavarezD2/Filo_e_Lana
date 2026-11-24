
import { createClient } from '@supabase/supabase-js';

// Cliente único de Supabase para los servicios que se ejecutan dentro de Vite.
// Las credenciales se leen del entorno local y no deben incluirse en el código.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Falla de forma explícita si el entorno de desarrollo no está configurado.
if (!supabaseUrl || !supabaseKey) {
    throw new Error(
        'Configura VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY en Web/.env.local.'
    );
}

// Comparte el cliente configurado con los servicios de autenticación y datos.
export const supabase = createClient(
    supabaseUrl,
    supabaseKey
);
