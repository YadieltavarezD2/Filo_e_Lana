
export class Producto {
    constructor(datos = {}) {
        this.id = datos.id ?? null;
        this.categoriaId = datos.categoria_id ?? null;

        this.nombre = datos.nombre ?? "";
        this.slug = datos.slug ?? "";
        this.descripcion = datos.descripcion ?? null;
        this.imagenUrl = datos.imagen_url ?? null;

        this.estado = datos.estado ?? true;

        this.creadoEn = datos.creado_en ?? null;
        this.actualizadoEn = datos.actualizado_en ?? null;
    }
}
