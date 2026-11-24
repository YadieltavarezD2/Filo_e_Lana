
import { Producto } from "./Producto.js";

/** Representa una opción vendible de un producto, con precio, stock y atributos propios. */
export class VarianteProducto {
    constructor(datos = {}) {
        this.id = datos.id ?? null;
        this.productoId = datos.producto_id ?? null;

        this.color = datos.color ?? null;
        this.tamaño = datos.tamaño ?? null;
        this.presentacion = datos.presentacion ?? null;

        this.precio = Number(datos.precio ?? 0);
        this.stock = Number(datos.stock ?? 0);

        this.imagenUrl = datos.imagen_url ?? null;
        this.estado = datos.estado ?? true;

        // Información básica del producto, si viene relacionada.
        this.producto = datos.productos
            ? {
                id: datos.productos.id,
                nombre: datos.productos.nombre
            }
            : null;

        this.creadoEn = datos.creado_en ?? null;
        this.actualizadoEn = datos.actualizado_en ?? null;
    }
}



