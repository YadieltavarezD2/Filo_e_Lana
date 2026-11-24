
/** Representa el perfil de acceso del personal y su rol dentro del panel. */
export class Perfil {
    constructor(datos = {}) {
        this.id = datos.id ?? null;
        this.nombreMostrar = datos.nombre_mostrar ?? "";
        this.rolId = datos.rol_id ?? null;

        this.estado = datos.estado ?? true;

        this.creadoEn = datos.creado_en ?? null;
        this.actualizadoEn = datos.actualizado_en ?? null;
    }
}
