import {
  handleError,
  jsonResponse,
  preflightResponse,
  RequestError,
  requireAdministrator,
  requirePost,
  readJson,
} from "../_shared/profile-admin.ts";

Deno.serve(async (request) => {
  let createdUserId: string | null = null;
  let serviceClient: Awaited<ReturnType<typeof requireAdministrator>>["serviceClient"] | null = null;

  try {
    if (!requirePost(request)) return preflightResponse();

    const access = await requireAdministrator(request);
    serviceClient = access.serviceClient;
    const body = await readJson(request);
    const nombreMostrar = String(body?.nombreMostrar || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");
    const rolId = Number(body?.rolId);

    if (!nombreMostrar || nombreMostrar.length > 100) {
      throw new RequestError(400, "Escribe un nombre para mostrar de hasta 100 caracteres.");
    }
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new RequestError(400, "Escribe un correo electrónico válido.");
    }
    if (password.length < 8 || password.length > 128) {
      throw new RequestError(400, "La contraseña inicial debe tener entre 8 y 128 caracteres.");
    }
    if (!Number.isSafeInteger(rolId) || rolId <= 0) {
      throw new RequestError(400, "Selecciona un rol válido.");
    }

    const { data: role, error: roleError } = await serviceClient
      .from("roles")
      .select("id")
      .eq("id", rolId)
      .eq("estado", true)
      .maybeSingle();
    if (roleError) {
      console.error("No se pudo verificar el rol seleccionado.", roleError);
      throw new Error("No se pudo verificar el rol seleccionado.");
    }
    if (!role) throw new RequestError(400, "El rol seleccionado no existe o está inactivo.");

    const { data: authData, error: authError } = await serviceClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        tipo_usuario: "administrador",
        nombre_mostrar: nombreMostrar,
      },
    });

    if (authError) {
      console.error("Supabase Auth no pudo crear la cuenta de personal.", authError);
      if (authError.code === "email_exists") {
        throw new RequestError(409, "Ese correo ya tiene una cuenta en Supabase Auth.");
      }
      throw new RequestError(400, "Supabase Auth no pudo crear la cuenta. Verifica el correo.");
    }
    createdUserId = authData.user.id;

    const { data: perfil, error: profileError } = await serviceClient
      .from("perfiles")
      .insert({
        id: createdUserId,
        nombre_mostrar: nombreMostrar,
        rol_id: rolId,
        estado: true,
      })
      .select("id, nombre_mostrar, rol_id, estado, creado_en")
      .single();

    if (profileError) {
      console.error("No se pudo insertar el perfil administrativo.", profileError);
      const { error: cleanupError } = await serviceClient.auth.admin.deleteUser(createdUserId);
      if (cleanupError) {
        console.error("No se pudo limpiar la cuenta Auth tras fallar la creación del perfil.", cleanupError);
      }
      createdUserId = null;
      throw new RequestError(500, "No se pudo guardar el perfil en public.perfiles.");
    }

    return jsonResponse({ perfil }, 201);
  } catch (error) {
    if (createdUserId && serviceClient) {
      const { error: cleanupError } = await serviceClient.auth.admin.deleteUser(createdUserId);
      if (cleanupError) {
        console.error("No se pudo limpiar la cuenta Auth tras fallar la operación.", cleanupError);
      }
    }
    return handleError(error);
  }
});
