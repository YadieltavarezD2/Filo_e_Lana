
/** Representa un pago asociado a un pedido, con estado y referencia de transacción. */
export class Pago {
    constructor(datos = {}) {
        this.id = datos.id ?? null;
        this.pedidoId = datos.pedido_id ?? null;

        this.metodoPago = datos.metodo_pago ?? "TARJETA";
        this.estado = datos.estado ?? "PENDIENTE";

        this.monto = Number(datos.monto ?? 0);

        this.referenciaTransaccion =
            datos.referencia_transaccion ?? null;

        this.proveedor = datos.proveedor ?? null;

        this.fechaPago = datos.fecha_pago ?? null;
        this.creadoEn = datos.creado_en ?? null;
    }
}
