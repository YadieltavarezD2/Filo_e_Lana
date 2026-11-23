
export class Carrito {
    constructor(datos = {}) {
        this.id = datos.id ?? null;
        this.usuarioId = datos.usuario_id ?? null;

        this.completado = datos.completado ?? false;

        this.creadoEn = datos.creado_en ?? null;
        this.actualizadoEn = datos.actualizado_en ?? null;
    }
}
