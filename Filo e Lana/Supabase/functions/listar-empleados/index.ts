import {
  handleError,
  jsonResponse,
  preflightResponse,
  requireAdministrator,
  requirePost,
} from "../_shared/profile-admin.ts";

Deno.serve(async (request) => {
  try {
    if (!requirePost(request)) return preflightResponse();

    const { serviceClient } = await requireAdministrator(request);
    const [{ data: perfiles, error: perfilesError }, { data: roles, error: rolesError }] =
      await Promise.all([
        serviceClient
          .from("perfiles")
          .select("id, nombre_mostrar, rol_id, estado, creado_en, roles(id, nombre)")
          .order("nombre_mostrar"),
        serviceClient
          .from("roles")
          .select("id, nombre, descripcion, estado")
          .eq("estado", true)
          .order("nombre"),
      ]);

    if (perfilesError || rolesError) {
      console.error("No se pudieron consultar perfiles y roles.", { perfilesError, rolesError });
      throw new Error("No se pudieron consultar perfiles y roles.");
    }

    return jsonResponse({ perfiles, roles });
  } catch (error) {
    return handleError(error);
  }
});
