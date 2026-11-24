
/** Representa una línea de compra, incluyendo los datos del producto al momento del pedido. */
export class DetallePedido {
    constructor(datos = {}) {
        this.id = datos.id ?? null;
        this.pedidoId = datos.pedido_id ?? null;
        this.varianteId = datos.variante_id ?? null;

        this.nombreProducto = datos.nombre_producto ?? "";

        this.color = datos.color ?? null;
        this.tamano = datos.tamano ?? null;
        this.presentacion = datos.presentacion ?? null;

        this.precioUnitario = Number(datos.precio_unitario ?? 0);
        this.cantidad = Number(datos.cantidad ?? 0);
        this.subtotal = Number(datos.subtotal ?? 0);
    }
}
