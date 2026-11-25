
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req: Request) => {

    // 1. Permitir solicitudes desde el frontend.
    if (req.method === 'OPTIONS') {
        return new Response('ok', {
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers':
                    'authorization, x-client-info, apikey, content-type',
                'Access-Control-Allow-Methods': 'POST, OPTIONS'
            }
        });
    }

    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json'
    };

    try {

        // 2. Aceptar únicamente POST.
        if (req.method !== 'POST') {
            return new Response(
                JSON.stringify({
                    error: 'Método no permitido.'
                }),
                {
                    status: 405,
                    headers: corsHeaders
                }
            );
        }

        // 3. Obtener las variables de entorno.
        const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
        const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

        // 4. Obtener el token de autenticación.
        const authorization = req.headers.get('Authorization');

        if (!authorization) {
            return new Response(
                JSON.stringify({
                    error: 'Debes iniciar sesión.'
                }),
                {
                    status: 401,
                    headers: corsHeaders
                }
            );
        }

        // 5. Crear cliente Supabase con la sesión del usuario.
        const supabase = createClient(
            supabaseUrl,
            supabaseAnonKey,
            {
                global: {
                    headers: {
                        Authorization: authorization
                    }
                },
                auth: {
                    persistSession: false,
                    autoRefreshToken: false
                }
            }
        );

        // 6. Verificar la identidad del usuario.
        const {
            data: { user },
            error: authError
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return new Response(
                JSON.stringify({
                    error: 'Sesión inválida o expirada.'
                }),
                {
                    status: 401,
                    headers: corsHeaders
                }
            );
        }

        // 7. Leer los datos del checkout.
        const datos = await req.json();

        // 8. Llamar a la función SQL.
        const { data, error } = await supabase.rpc(
            'crear_pedido_desde_carrito',
            {
                p_metodo_entrega: datos.metodo_entrega,
                p_nombre_destinatario: datos.nombre_destinatario,
                p_telefono_contacto: datos.telefono_contacto,
                p_provincia: datos.provincia ?? null,
                p_municipio: datos.municipio ?? null,
                p_sector: datos.sector ?? null,
                p_calle: datos.calle ?? null,
                p_numero_casa: datos.numero_casa ?? null,
                p_referencia: datos.referencia ?? null
            }
        );

        if (error) {
            console.error('Error creando pedido:', error);

            return new Response(
                JSON.stringify({
                    error: error.message
                }),
                {
                    status: 400,
                    headers: corsHeaders
                }
            );
        }

        // 9. Devolver el resultado.
        return new Response(
            JSON.stringify(data),
            {
                status: 200,
                headers: corsHeaders
            }
        );

    } catch (error) {

        console.error('Error inesperado:', error);

        return new Response(
            JSON.stringify({
                error: 'Ocurrió un error al procesar el pedido.'
            }),
            {
                status: 500,
                headers: corsHeaders
            }
        );
    }

});
