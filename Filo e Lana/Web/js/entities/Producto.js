
/** Representa la información general del producto; las opciones de venta son variantes separadas. */
export class Producto {
  constructor(datos = {}) {
    this.id = datos.id ?? null;
    this.categoriaId = datos.categoria_id ?? null;
    this.nombre = datos.nombre ?? "";
    this.descripcion = datos.descripcion ?? null;

    // Imagen principal del producto
    this.imagenUrl = datos.imagen_url ?? null;

    // Características técnicas dinámicas
 this.fichaTecnica = datos.ficha_tecnica ?? "";;

    this.estado = datos.estado ?? true;
    this.creadoEn = datos.creado_en ?? null;
    this.actualizadoEn = datos.actualizado_en ?? null;
  }
}

