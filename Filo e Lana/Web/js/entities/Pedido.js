
/** Representa un pedido de cliente con entrega, dirección, importes y estado. */
export class Pedido {
    constructor(datos = {}) {
        this.id = datos.id ?? null;
        this.codigoPedido = datos.codigo_pedido ?? "";

        this.usuarioId = datos.usuario_id ?? null;

        this.metodoEntrega = datos.metodo_entrega ?? "";
        this.estado = datos.estado ?? "PENDIENTE";

        this.subtotal = Number(datos.subtotal ?? 0);
        this.costoEnvio = Number(datos.costo_envio ?? 0);
        this.total = Number(datos.total ?? 0);

        this.nombreDestinatario = datos.nombre_destinatario ?? "";
        this.telefonoContacto = datos.telefono_contacto ?? "";

        this.provincia = datos.provincia ?? null;
        this.municipio = datos.municipio ?? null;
        this.sector = datos.sector ?? null;
        this.calle = datos.calle ?? null;
        this.numeroCasa = datos.numero_casa ?? null;
        this.referencia = datos.referencia ?? null;

        this.fechaPedido = datos.fecha_pedido ?? null;
        this.actualizadoEn = datos.actualizado_en ?? null;
    }
}
