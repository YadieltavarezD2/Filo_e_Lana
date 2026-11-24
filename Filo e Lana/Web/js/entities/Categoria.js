
/** Representa una categoría del catálogo con los nombres de propiedad usados en JavaScript. */
export class Categoria {
    constructor(datos = {}) {
        this.id = datos.id ?? null;

        this.nombre = datos.nombre ?? "";
        this.descripcion = datos.descripcion ?? null;

        this.estado = datos.estado ?? true;

        this.creadoEn = datos.creado_en ?? null;
        this.actualizadoEn = datos.actualizado_en ?? null;
    }
}
