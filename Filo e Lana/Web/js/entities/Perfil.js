export class Perfil {
    constructor(datos = {}) {
        this.id = datos.id ?? null;
        this.nombreMostrar = datos.nombre_mostrar ?? "";
        this.rolId = datos.rol_id ?? null;

        // Información del rol relacionado.
        this.rol = datos.roles ?? null;
        this.rolNombre = this.rol?.nombre ?? "";
        this.rolEstado = this.rol?.estado ?? false;

        this.estado = datos.estado ?? true;

        this.creadoEn = datos.creado_en ?? null;
        this.actualizadoEn = datos.actualizado_en ?? null;
    }
}
