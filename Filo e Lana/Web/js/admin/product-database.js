import { CategoriaService } from '../services/categoria-service.js';
import { InventarioService } from '../services/inventario-service.js';
import { ProductoService } from '../services/producto-service.js';
import { VarianteService } from '../services/variante-service.js';

function mapProduct(product, minimumStock) {
    return {
        id: product.id,
        name: product.nombre,
        categoryId: product.categoriaId,
        description: product.descripcion || '',
        fichaTecnica: product.fichaTecnica || '',
        image: product.imagenUrl || '',
        active: product.estado,
        variants: product.variantes.map(variant => ({
            id: variant.id,
            productId: variant.productoId,
            color: variant.color || '',
            size: variant.tamaño || '',
            presentation: variant.presentacion || '',
            price: variant.precio,
            stock: variant.stock,
            minStock: minimumStock,
            active: variant.estado
        }))
    };
}

function mapCategory(category) {
    return {
        id: category.id,
        name: category.nombre,
        description: category.descripcion || '',
        active: category.estado
    };
}

function productPayload(data) {
    const name = data.name.trim();
    const categoryId = data.categoryId;
    if (!name) throw new Error('El nombre del producto es obligatorio.');
    if (!categoryId) throw new Error('Selecciona una categoría.');

    return {
        nombre: name,
        categoria_id: categoryId,
        descripcion: data.description.trim(),
        ficha_tecnica: data.fichaTecnica.trim(),
        imagen_url: data.imageUrl.trim() || null,
        estado: data.active === 'true'
    };
}

function variantPayload(data, productId, active = true) {
    const price = Number(data.price);
    const stock = Number(data.stock);
    if (!Number.isFinite(price) || price < 0) {
        throw new Error('El precio debe ser un número válido mayor o igual a cero.');
    }
    if (!Number.isInteger(stock) || stock < 0) {
        throw new Error('El stock debe ser un número entero mayor o igual a cero.');
    }

    const payload = {
        color: data.color.trim() || null,
        tamaño: data.size.trim() || null,
        presentacion: data.presentation.trim() || null,
        precio: price,
        stock,
        estado: active
    };
    if (productId) payload.producto_id = productId;
    return payload;
}

export const panelProductDatabase = {
    async load(minimumStock = 0) {
        const [products, categories] = await Promise.all([
            ProductoService.obtenerProductosAdmin(),
            CategoriaService.obtenerTodasLasCategorias()
        ]);

        return {
            products: products.map(product => mapProduct(product, minimumStock)),
            categories: categories.map(mapCategory)
        };
    },

    async saveProduct(data, currentProducts) {
        const product = productPayload(data);
        const variant = variantPayload(data, data.id || null);

        if (!data.id) {
            const { stock, ...variantDetails } = variant;
            const createdProduct = await ProductoService.crearProductoConVariante(
                product,
                { ...variantDetails, stock: 0 }
            );
            if (stock > 0) {
                const createdVariant = createdProduct.variantes[0];
                if (!createdVariant) {
                    throw new Error('El producto se creó, pero no se pudo identificar su variante inicial para registrar el stock.');
                }
                try {
                    await InventarioService.registrarEntrada(
                        createdVariant.id,
                        stock,
                        'Stock inicial del producto'
                    );
                } catch (error) {
                    throw new Error(`El producto y la variante se guardaron, pero no se pudo registrar el stock inicial: ${error.message}`);
                }
            }
            return;
        }

        const existing = currentProducts.find(
            item => String(item.id) === String(data.id)
        );
        if (!existing) throw new Error('No se encontró el producto que intentas editar.');

        await ProductoService.actualizarProducto(data.id, product);

        const existingVariant = existing.variants.find(
            item => String(item.id) === String(data.variantId)
        );

        variant.estado = existingVariant?.active ?? true;

        if (!data.variantId || !existingVariant) {
            const { stock, ...variantDetails } = variant;
            let createdVariant;
            try {
                createdVariant = await VarianteService.crearVariante({
                    ...variantDetails,
                    stock: 0
                });
            } catch (error) {
                throw new Error(`El producto se actualizó, pero no se pudo crear su variante: ${error.message}`);
            }
            if (stock > 0) {
                try {
                    await InventarioService.registrarEntrada(
                        createdVariant.id,
                        stock,
                        'Stock inicial de variante'
                    );
                } catch (error) {
                    throw new Error(`El producto y la variante se guardaron, pero no se pudo registrar el stock inicial: ${error.message}`);
                }
            }
            return;
        }

        const { stock, ...variantDetails } = variant;
        try {
            await VarianteService.actualizarVariante(data.variantId, variantDetails);
        } catch (error) {
            throw new Error(`El producto se actualizó, pero no se pudo guardar su variante: ${error.message}`);
        }

        if (stock !== existingVariant.stock) {
            try {
                await InventarioService.ajustarStock(
                    data.variantId,
                    stock,
                    'Ajuste desde la gestión de productos'
                );
            } catch (error) {
                throw new Error(`El producto y la variante se guardaron, pero no se pudo actualizar el stock: ${error.message}`);
            }
        }
    },

    async saveVariant(data, currentProducts) {
        const product = currentProducts.find(
            item => String(item.id) === String(data.productId)
        );
        if (!product) throw new Error('Selecciona un producto válido.');

        const existingVariant = data.id
            ? currentProducts
                .flatMap(item => item.variants)
                .find(item => String(item.id) === String(data.id))
            : null;
        const variant = variantPayload(
            data,
            data.productId,
            data.active === 'true'
        );

        if (data.id && !existingVariant) {
            throw new Error('No se encontró la variante que intentas editar.');
        }

        if (data.id) {
            const { stock, ...variantDetails } = variant;
            try {
                await VarianteService.actualizarVariante(data.id, variantDetails);
            } catch (error) {
                throw new Error(`No se pudieron guardar los datos de la variante: ${error.message}`);
            }

            if (stock !== existingVariant.stock) {
                try {
                    await InventarioService.ajustarStock(
                        data.id,
                        stock,
                        'Ajuste desde la gestión de productos'
                    );
                } catch (error) {
                    throw new Error(`La variante se guardó, pero no se pudo actualizar el stock: ${error.message}`);
                }
            }
            return;
        }

        const { stock, ...variantDetails } = variant;
        const createdVariant = await VarianteService.crearVariante({
            ...variantDetails,
            stock: 0
        });

        if (stock > 0) {
            try {
                await InventarioService.registrarEntrada(
                    createdVariant.id,
                    stock,
                    'Stock inicial de variante'
                );
            } catch (error) {
                throw new Error(`La variante se creó, pero no se pudo registrar el stock inicial: ${error.message}`);
            }
        }
    },

    async setProductActive(id, active) {
        await ProductoService.actualizarProducto(id, { estado: active });
    }
};

window.panelProductDatabase = panelProductDatabase;

window.resolvePanelProductDatabase(panelProductDatabase);
