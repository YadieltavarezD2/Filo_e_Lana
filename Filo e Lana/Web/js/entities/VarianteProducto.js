
export class VarianteProducto {
    constructor(datos = {}) {
        this.id = datos.id ?? null;
        this.productoId = datos.producto_id ?? null;

        this.color = datos.color ?? null;
        this.tamano = datos.tamano ?? null;
        this.presentacion = datos.presentacion ?? null;

        this.precio = Number(datos.precio ?? 0);
        this.stock = Number(datos.stock ?? 0);

        this.estado = datos.estado ?? true;

        this.creadoEn = datos.creado_en ?? null;
        this.actualizadoEn = datos.actualizado_en ?? null;
    }
}
