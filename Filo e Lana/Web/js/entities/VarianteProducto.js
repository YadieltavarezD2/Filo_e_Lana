
export class VarianteProducto {
    constructor(datos = {}) {
        this.id = datos.id ?? null;
        this.productoId = datos.producto_id ?? null;

        this.color = datos.color ?? null;
        this.tamano = datos.tamano ?? null;
        this.presentacion = datos.presentacion ?? null;

        this.precio = Number(datos.precio ?? 0);
        this.stock = Number(datos.stock ?? 0);

        this.imagenUrl = datos.imagen_url ?? null;
        this.estado = datos.estado ?? true;

        // Información del producto relacionado.
        this.producto = datos.productos
            ? {
                id: datos.productos.id,
                nombre: datos.productos.nombre,
                descripcion: datos.productos.descripcion ?? null,
                imagenUrl: datos.productos.imagen_url ?? null,
                fichaTecnica: datos.productos.ficha_tecnica ?? null,
                estado: datos.productos.estado ?? true
            }
            : null;

        this.creadoEn = datos.creado_en ?? null;
        this.actualizadoEn = datos.actualizado_en ?? null;
    }
}



