import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export class RequestError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function preflightResponse() {
  return new Response("ok", { headers: corsHeaders });
}

export function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

export function handleError(error: unknown) {
  if (error instanceof RequestError) {
    return jsonResponse({ error: error.message }, error.status);
  }

  console.error("Error en la administración de perfiles:", error);
  return jsonResponse({ error: "No se pudo completar la operación." }, 500);
}

export async function requireAdministrator(request: Request) {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const authorization = request.headers.get("Authorization");

  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    throw new Error("Falta la configuración de Supabase para la función.");
  }
  if (!authorization?.startsWith("Bearer ")) {
    throw new RequestError(401, "Debes iniciar sesión para realizar esta acción.");
  }

  const accessToken = authorization.slice("Bearer ".length);
  const userClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser(accessToken);
  if (userError || !userData.user) {
    throw new RequestError(401, "La sesión no es válida.");
  }

  const serviceClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: profile, error: profileError } = await serviceClient
    .from("perfiles")
    .select("id, estado, roles!inner(nombre, estado)")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (profileError) {
    console.error("No se pudo consultar el perfil del administrador.", profileError);
    throw new Error("No se pudo verificar el perfil administrativo.");
  }

  const role = Array.isArray(profile?.roles) ? profile.roles[0] : profile?.roles;
  if (
    !profile?.estado ||
    !role?.estado ||
    String(role.nombre || "").trim().toLocaleLowerCase("es") !== "administrador"
  ) {
    throw new RequestError(403, "Solo un perfil administrador activo puede gestionar perfiles.");
  }

  return { user: userData.user, serviceClient };
}

export function requirePost(request: Request) {
  if (request.method === "OPTIONS") return false;
  if (request.method !== "POST") {
    throw new RequestError(405, "Método no permitido.");
  }
  return true;
}

export async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new RequestError(400, "El contenido de la solicitud no es JSON válido.");
  }
}
