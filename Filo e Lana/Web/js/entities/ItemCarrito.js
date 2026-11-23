
export class ItemCarrito {
    constructor(datos = {}) {
        this.id = datos.id ?? null;
        this.carritoId = datos.carrito_id ?? null;
        this.varianteId = datos.variante_id ?? null;

        this.cantidad = Number(datos.cantidad ?? 1);

        this.creadoEn = datos.creado_en ?? null;
        this.actualizadoEn = datos.actualizado_en ?? null;
    }
}
