// Capa de datos del panel: TODO se lee y se guarda en Supabase.
import { supabase } from '../config/supabase.js';

const BUCKET = 'productos';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const FIXED_ROLES = ['Administrador', 'Inventario', 'Ventas'];
const ALL = ['dashboard', 'productos', 'categorias', 'inventario', 'movimientos', 'pedidos', 'reportes', 'usuarios', 'perfiles', 'respaldos'];
const ROLE_DEFAULTS = {
    Administrador: ALL,
    Inventario: ['dashboard', 'productos', 'categorias', 'inventario', 'movimientos', 'reportes'],
    Ventas: ['dashboard', 'pedidos', 'reportes', 'productos']
};

function ok({ data, error }) {
    if (error) throw new Error(error.message || 'Error en la base de datos.');
    return data;
}

async function fnError(error) {
    let msg = error.message;
    try { const body = await error.context.json(); msg = body.error || msg; } catch { /* sin cuerpo */ }
    return new Error(msg);
}

// ---------- Mapeos BD -> panel ----------
const mapCategory = c => ({ id: c.id, name: c.nombre, description: c.descripcion || '', active: c.estado !== false });

const mapVariant = v => ({
    id: v.id, productId: v.producto_id, color: v.color || '', size: v.tamano ?? v['tamaño'] ?? '',
    presentation: v.presentacion || '', price: Number(v.precio || 0), stock: Number(v.stock || 0),
    active: v.estado !== false
});

const mapProduct = p => ({
    id: p.id, name: p.nombre, categoryId: p.categoria_id, description: p.descripcion || '',
    fichaTecnica: p.ficha_tecnica || '', image: p.imagen_url || '', active: p.estado !== false,
    variants: (p.variantes_producto || []).map(mapVariant).sort((a, b) => a.id - b.id)
});

const mapMovement = m => ({
    id: m.id, variantId: m.variante_id, type: m.tipo_movimiento, quantity: m.cantidad,
    previous: m.stock_anterior, next: m.stock_nuevo, reason: m.motivo || '', reference: m.referencia || '',
    user: m.perfiles?.nombre_mostrar || '—', date: m.fecha
});

const mapOrder = o => ({
    id: o.id, code: o.codigo_pedido, userId: o.usuario_id, method: o.metodo_entrega, status: o.estado,
    subtotal: Number(o.subtotal), shipping: Number(o.costo_envio), total: Number(o.total),
    recipient: o.nombre_destinatario, phone: o.telefono_contacto, province: o.provincia, municipality: o.municipio,
    sector: o.sector, street: o.calle, house: o.numero_casa, reference: o.referencia, date: o.fecha_pedido,
    items: (o.detalle_pedidos || []).map(d => ({
        variantId: d.variante_id, name: d.nombre_producto, color: d.color, size: d.tamano,
        presentation: d.presentacion, price: Number(d.precio_unitario), qty: d.cantidad, subtotal: Number(d.subtotal)
    }))
});

export function mapRole(r) {
    if (!r) return null;
    return {
        id: r.id, name: r.nombre, description: r.descripcion || '', active: r.estado !== false,
        permissions: ROLE_DEFAULTS[r.nombre] || ['dashboard'],
        fixed: FIXED_ROLES.includes(r.nombre)
    };
}

const mapProfile = p => ({ id: p.id, name: p.nombre_mostrar, roleId: p.rol_id, active: p.estado !== false, createdAt: p.creado_en });

const mapClient = u => ({
    id: u.id, name: u.nombre || '', surname: u.apellido || '', phone: u.telefono || '', province: u.provincia || '',
    municipality: u.municipio || '', sector: u.sector || '', street: u.calle || '', house: u.numero_casa || '',
    reference: u.referencia || '', active: u.estado !== false, createdAt: u.creado_en
});

// ---------- Imágenes (Storage) ----------
async function uploadImage(file) {
    if (!file || !file.size) return null;
    if (!file.type.startsWith('image/')) throw new Error('El archivo seleccionado no es una imagen.');
    if (file.size > MAX_IMAGE_BYTES) throw new Error('La imagen no puede pesar más de 5 MB.');
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `productos/${Date.now()}-${crypto.randomUUID()}.${ext}`;
    ok(await supabase.storage.from(BUCKET).upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type }));
    return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

async function removeImage(url) {
    const marker = `/storage/v1/object/public/${BUCKET}/`;
    const i = String(url || '').indexOf(marker);
    if (i < 0) return;
    const { error } = await supabase.storage.from(BUCKET).remove([decodeURIComponent(url.slice(i + marker.length))]);
    if (error) console.warn('No se pudo borrar la imagen anterior:', error.message);
}

// ---------- Validaciones ----------
function variantPayload(d) {
    const price = Number(d.price), stock = Number(d.stock);
    if (!Number.isFinite(price) || price < 0) throw new Error('El precio debe ser un número mayor o igual a cero.');
    if (!Number.isInteger(stock) || stock < 0) throw new Error('El stock debe ser un número entero mayor o igual a cero.');
    return {
        payload: { color: d.color?.trim() || null, tamano: d.size?.trim() || null, presentacion: d.presentation?.trim() || null, precio: price },
        stock
    };
}

async function movement(variantId, type, qty, reason, reference = null) {
    return ok(await supabase.rpc('registrar_movimiento_inventario', {
        p_variante_id: Number(variantId), p_tipo_movimiento: type, p_cantidad: qty, p_motivo: reason, p_referencia: reference
    }));
}

// ---------- API pública ----------
export const panelDB = {
    mapRole,

    async session() {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return null;
        const perfil = ok(await supabase.from('perfiles').select('*, roles(*)').eq('id', user.id).maybeSingle());
        return { user, perfil };
    },

    async signOut() { ok(await supabase.auth.signOut()); },

    // Carga todo. Si una tabla no es accesible para el rol, se devuelve vacía y se reporta en warnings.
    async loadAll() {
        const warnings = [];
        const safe = async (label, query) => {
            const { data, error } = await query;
            if (error) { warnings.push(`${label}: ${error.message}`); return []; }
            return data || [];
        };
        const [cats, prods, movs, orders, roles, perfiles, clientes] = await Promise.all([
            safe('Categorías', supabase.from('categorias').select('*').order('nombre')),
            safe('Productos', supabase.from('productos').select('*, variantes_producto(*)').order('nombre')),
            safe('Movimientos', supabase.from('movimientos_inventario').select('*, perfiles(nombre_mostrar)').order('fecha', { ascending: false }).limit(2000)),
            safe('Pedidos', supabase.from('pedidos').select('*, detalle_pedidos(*)').order('fecha_pedido', { ascending: false })),
            safe('Roles', supabase.from('roles').select('*').order('id')),
            safe('Perfiles', supabase.from('perfiles').select('*').order('nombre_mostrar')),
            safe('Usuarios', supabase.from('usuarios').select('*').order('creado_en', { ascending: false }))
        ]);
        return {
            categories: cats.map(mapCategory),
            products: prods.map(mapProduct),
            movements: movs.map(mapMovement),
            orders: orders.map(mapOrder),
            roles: roles.map(mapRole),
            profiles: perfiles.map(mapProfile),
            clients: clientes.map(mapClient),
            warnings
        };
    },

    // ----- Respaldos -----
    // Lee las tablas completas (filas tal cual están en la BD).
    async exportBackup() {
        const tables = ['categorias', 'productos', 'variantes_producto', 'roles', 'perfiles', 'usuarios',
            'pedidos', 'detalle_pedidos', 'movimientos_inventario'];
        const datos = {};
        for (const t of tables) {
            const rows = [];
            for (let from = 0; ; from += 1000) {
                const chunk = ok(await supabase.from(t).select('*').order('id').range(from, from + 999));
                rows.push(...chunk);
                if (chunk.length < 1000) break;
            }
            datos[t] = rows;
        }
        return datos;
    },

    // Restaura catálogo y roles: actualiza lo existente y crea lo que falte.
    // No borra registros creados después del respaldo. El stock se corrige con movimientos (AJUSTE/ENTRADA).
    async restoreBackup(datos, onStep = () => {}) {
        const res = { categorias: 0, productos: 0, variantes: 0, roles: 0, ajustes: 0 };
        const pick = (row, keys) => Object.fromEntries(keys.filter(k => k in row).map(k => [k, row[k]]));

        onStep('Restaurando categorías…');
        const catNow = ok(await supabase.from('categorias').select('id, nombre'));
        const catMap = new Map();
        for (const c of datos.categorias || []) {
            const row = pick(c, ['nombre', 'descripcion', 'estado']);
            const target = catNow.find(x => x.id === c.id) || catNow.find(x => x.nombre.toLowerCase() === String(c.nombre).toLowerCase());
            if (target) { ok(await supabase.from('categorias').update(row).eq('id', target.id)); catMap.set(c.id, target.id); }
            else { const n = ok(await supabase.from('categorias').insert(row).select('id').single()); catMap.set(c.id, n.id); catNow.push({ id: n.id, nombre: c.nombre }); }
            res.categorias++;
        }

        onStep('Restaurando productos…');
        const prodNow = new Set(ok(await supabase.from('productos').select('id')).map(x => x.id));
        const prodMap = new Map();
        for (const p of datos.productos || []) {
            const row = pick(p, ['nombre', 'descripcion', 'ficha_tecnica', 'imagen_url', 'estado']);
            row.categoria_id = catMap.get(p.categoria_id) ?? p.categoria_id;
            if (prodNow.has(p.id)) { ok(await supabase.from('productos').update(row).eq('id', p.id)); prodMap.set(p.id, p.id); }
            else { const n = ok(await supabase.from('productos').insert(row).select('id').single()); prodMap.set(p.id, n.id); }
            res.productos++;
        }

        onStep('Restaurando variantes y stock…');
        const varNow = new Map(ok(await supabase.from('variantes_producto').select('id, stock')).map(x => [x.id, x.stock]));
        for (const v of datos.variantes_producto || []) {
            const productoId = prodMap.get(v.producto_id);
            if (!productoId) continue;
            const row = pick(v, ['color', 'tamano', 'tamaño', 'presentacion', 'precio', 'estado']);
            row.producto_id = productoId;
            const stock = Math.max(0, Number(v.stock) || 0);
            if (varNow.has(v.id)) {
                ok(await supabase.from('variantes_producto').update(row).eq('id', v.id));
                if (Number(varNow.get(v.id)) !== stock) { await movement(v.id, 'AJUSTE', stock, 'Restauración de respaldo'); res.ajustes++; }
            } else {
                const n = ok(await supabase.from('variantes_producto').insert({ ...row, stock: 0 }).select('id').single());
                if (stock > 0) { await movement(n.id, 'ENTRADA', stock, 'Restauración de respaldo'); res.ajustes++; }
            }
            res.variantes++;
        }

        onStep('Restaurando roles…');
        const rolNow = ok(await supabase.from('roles').select('id, nombre'));
        for (const r of datos.roles || []) {
            const row = pick(r, ['nombre', 'descripcion', 'estado']);
            const target = rolNow.find(x => x.nombre.toLowerCase() === String(r.nombre).toLowerCase());
            if (target) ok(await supabase.from('roles').update(row).eq('id', target.id));
            else ok(await supabase.from('roles').insert(row));
            res.roles++;
        }
        return res;
    },

    // ----- Categorías -----
    async saveCategory(d) {
        const row = { nombre: d.name.trim(), descripcion: d.description.trim() || null, estado: d.active === 'true' };
        if (!row.nombre) throw new Error('Escribe el nombre de la categoría.');
        if (d.id) ok(await supabase.from('categorias').update(row).eq('id', d.id));
        else ok(await supabase.from('categorias').insert(row));
    },
    async setCategoryActive(id, active) { ok(await supabase.from('categorias').update({ estado: active }).eq('id', id)); },

    // ----- Productos -----
    async saveProduct(d, file, currentProducts) {
        const name = d.name.trim();
        if (!name) throw new Error('El nombre del producto es obligatorio.');
        if (!d.categoryId) throw new Error('Selecciona una categoría.');
        const { payload: variant, stock } = variantPayload(d);

        const existing = d.id ? currentProducts.find(p => String(p.id) === String(d.id)) : null;
        if (d.id && !existing) throw new Error('No se encontró el producto que intentas editar.');
        const oldImage = existing?.image || '';

        const uploaded = await uploadImage(file);
        let imageUrl = uploaded || (d.removeImage === 'on' ? null : (oldImage || null));

        const row = {
            nombre: name, categoria_id: Number(d.categoryId), descripcion: d.description.trim() || null,
            ficha_tecnica: d.fichaTecnica.trim() || null, imagen_url: imageUrl, estado: d.active === 'true'
        };

        try {
            if (!existing) {
                const created = ok(await supabase.from('productos').insert(row).select('id').single());
                const { data: v, error } = await supabase.from('variantes_producto')
                    .insert({ ...variant, producto_id: created.id, stock: 0, estado: true }).select('id').single();
                if (error) {
                    await supabase.from('productos').delete().eq('id', created.id);
                    throw new Error(`No se pudo crear la variante inicial: ${error.message}`);
                }
                if (stock > 0) await movement(v.id, 'ENTRADA', stock, 'Stock inicial del producto');
                return;
            }

            ok(await supabase.from('productos').update({ ...row, actualizado_en: new Date().toISOString() }).eq('id', existing.id));
            const ev = existing.variants.find(x => String(x.id) === String(d.variantId));
            if (ev) {
                ok(await supabase.from('variantes_producto').update(variant).eq('id', ev.id));
                if (stock !== ev.stock) await movement(ev.id, 'AJUSTE', stock, 'Ajuste desde la gestión de productos');
            } else {
                const v = ok(await supabase.from('variantes_producto').insert({ ...variant, producto_id: existing.id, stock: 0, estado: true }).select('id').single());
                if (stock > 0) await movement(v.id, 'ENTRADA', stock, 'Stock inicial de variante');
            }
            if (oldImage && oldImage !== imageUrl) await removeImage(oldImage);
        } catch (e) {
            if (uploaded && !existing) await removeImage(uploaded);
            throw e;
        }
    },

    async setProductActive(id, active) {
        ok(await supabase.from('productos').update({ estado: active, actualizado_en: new Date().toISOString() }).eq('id', id));
    },

    // ----- Variantes -----
    async saveVariant(d, currentProducts) {
        const product = currentProducts.find(p => String(p.id) === String(d.productId));
        if (!product) throw new Error('Selecciona un producto válido.');
        const { payload, stock } = variantPayload(d);
        payload.estado = d.active === 'true';
        payload.producto_id = product.id;

        if (d.id) {
            const ev = currentProducts.flatMap(p => p.variants).find(v => String(v.id) === String(d.id));
            if (!ev) throw new Error('No se encontró la variante que intentas editar.');
            ok(await supabase.from('variantes_producto').update(payload).eq('id', ev.id));
            if (stock !== ev.stock) await movement(ev.id, 'AJUSTE', stock, 'Ajuste desde la gestión de productos');
            return;
        }
        const v = ok(await supabase.from('variantes_producto').insert({ ...payload, stock: 0 }).select('id').single());
        if (stock > 0) await movement(v.id, 'ENTRADA', stock, 'Stock inicial de variante');
    },

    // ----- Pedidos -----
    // Cambia el estado del pedido. El stock lo mueve la BASE DE DATOS (trigger trg_pedido_mueve_stock):
    //  - a ENTREGADO: descuenta y registra SALIDA (una sola vez por pedido).
    //  - de ENTREGADO a otro estado: devuelve el stock con una ENTRADA.
    // Aquí solo se revisa el stock antes, para mostrar un mensaje claro.
    async setOrderStatus(order, status) {
        if (status === 'ENTREGADO' && order.status !== 'ENTREGADO') {
            const need = new Map(), names = new Map();
            order.items.forEach(i => {
                if (!i.variantId) return;
                need.set(i.variantId, (need.get(i.variantId) || 0) + Number(i.qty));
                names.set(i.variantId, [i.name, i.color, i.presentation || i.size].filter(Boolean).join(' · '));
            });
            if (need.size) {
                const stocks = ok(await supabase.from('variantes_producto').select('id, stock').in('id', [...need.keys()]));
                const faltan = [...need].filter(([id, q]) => (stocks.find(s => s.id === id)?.stock ?? 0) < q);
                if (faltan.length) {
                    throw new Error('Stock insuficiente para entregar: ' + faltan.map(([id, q]) =>
                        `${names.get(id)} (pide ${q}, hay ${stocks.find(s => s.id === id)?.stock ?? 0})`).join('; '));
                }
            }
        }
        ok(await supabase.from('pedidos').update({ estado: status, actualizado_en: new Date().toISOString() }).eq('id', order.id));
        return {
            descontado: status === 'ENTREGADO' && order.status !== 'ENTREGADO',
            devuelto: order.status === 'ENTREGADO' && status !== 'ENTREGADO'
        };
    },

    // ----- Clientes (tabla usuarios) -----
    async saveClient(d) {
        if (!d.name?.trim()) throw new Error('El nombre es obligatorio.');
        ok(await supabase.from('usuarios').update({
            nombre: d.name.trim(), apellido: d.surname?.trim() || null, telefono: d.phone?.trim() || null,
            provincia: d.province?.trim() || null, municipio: d.municipality?.trim() || null, sector: d.sector?.trim() || null,
            calle: d.street?.trim() || null, numero_casa: d.house?.trim() || null, referencia: d.reference?.trim() || null,
            estado: d.active === 'true', actualizado_en: new Date().toISOString()
        }).eq('id', d.id));
    },
    async setClientActive(id, active) {
        ok(await supabase.from('usuarios').update({ estado: active, actualizado_en: new Date().toISOString() }).eq('id', id));
    },

    // ----- Perfiles administrativos -----
    async createEmployee(d) {
        const nombre = d.name.trim();
        const rolId = Number(d.roleId);
        const { data, error } = await supabase.functions.invoke('crear-empleado', {
            body: {
                email: d.email.trim(), correo: d.email.trim(),
                password: d.password, contrasena: d.password,
                nombre, nombre_mostrar: nombre, nombreMostrar: nombre,
                rol_id: rolId, rolId
            }
        });
        if (error) throw await fnError(error);
        if (data?.error) throw new Error(data.error);
    },
    async saveProfile(d) {
        ok(await supabase.from('perfiles').update({
            nombre_mostrar: d.name.trim(), rol_id: Number(d.roleId), estado: d.active === 'true',
            actualizado_en: new Date().toISOString()
        }).eq('id', d.id));
    },
    async setProfileActive(id, active) {
        ok(await supabase.from('perfiles').update({ estado: active, actualizado_en: new Date().toISOString() }).eq('id', id));
    }
};

window.panelDB = panelDB;
window.resolvePanelDB(panelDB);
