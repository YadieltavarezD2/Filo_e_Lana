
import { Categoria } from "./Categoria.js";
import { VarianteProducto } from "./VarianteProducto.js";

export class Producto {
    constructor(datos = {}) {
        this.id = datos.id ?? null;
        this.categoriaId = datos.categoria_id ?? null;

        this.nombre = datos.nombre ?? "";
        this.descripcion = datos.descripcion ?? null;

        this.imagenUrl = datos.imagen_url ?? null;
        this.fichaTecnica = datos.ficha_tecnica ?? "";

        this.estado = datos.estado ?? true;

        this.creadoEn = datos.creado_en ?? null;
        this.actualizadoEn = datos.actualizado_en ?? null;

        // Categoría relacionada.
        this.categoria = datos.categorias
            ? new Categoria(datos.categorias)
            : null;

        // Variantes relacionadas.
        this.variantes = (datos.variantes_producto ?? [])
            .map(v => new VarianteProducto(v));

        // Valores calculados a partir de las variantes.
        const precios = this.variantes.map(v => v.precio);

        this.precioMinimo = precios.length
            ? Math.min(...precios)
            : null;

        this.precioMaximo = precios.length
            ? Math.max(...precios)
            : null;

        this.stockTotal = this.variantes.reduce(
            (total, variante) => total + variante.stock,
            0
        );

        this.disponible = this.variantes.some(
            variante => variante.estado && variante.stock > 0
        );
    }
}
