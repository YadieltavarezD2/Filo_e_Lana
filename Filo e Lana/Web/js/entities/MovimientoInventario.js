
/** Describe una entrada, salida o ajuste de stock y su saldo antes y después. */
export class MovimientoInventario {
    constructor(datos = {}) {
        this.id = datos.id ?? null;
        this.varianteId = datos.variante_id ?? null;

        this.tipoMovimiento = datos.tipo_movimiento ?? "";

        this.cantidad = Number(datos.cantidad ?? 0);
        this.stockAnterior = Number(datos.stock_anterior ?? 0);
        this.stockNuevo = Number(datos.stock_nuevo ?? 0);

        this.motivo = datos.motivo ?? null;
        this.referencia = datos.referencia ?? null;

        this.perfilId = datos.perfil_id ?? null;
        this.fecha = datos.fecha ?? null;
    }
}
