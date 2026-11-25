'use strict';

/* =========================================================
   FILO E LANA - COPIAS DE SEGURIDAD
   Origen y destino de los datos: base de datos (Supabase)
   ========================================================= */

const BACKUP_APP_NAME = 'FiloConnect';
const BACKUP_PROJECT = 'Filo e Lana';
const BACKUP_VERSION = 2;
const BACKUP_REQUIRED = ['categorias', 'productos', 'variantes_producto', 'roles'];

/* =========================================================
   RENDERIZAR PÁGINA
   Esta función debe ser global porque dashboard.js la utiliza.
   ========================================================= */

function renderBackups() {
    const stats = calcularEstadisticasBackup();

    return `
        ${pageHead('Administración del sistema', 'Copias de seguridad',
            'Protege la información de Filo e Lana descargando una copia de la base de datos y restaurándola cuando sea necesario.')}

        <div class="stats">
            <div class="stat-card"><div class="stat-top">Categorías</div><div class="stat-value">${stats.categorias}</div></div>
            <div class="stat-card"><div class="stat-top">Productos</div><div class="stat-value">${stats.productos}</div></div>
            <div class="stat-card"><div class="stat-top">Variantes</div><div class="stat-value">${stats.variantes}</div></div>
            <div class="stat-card"><div class="stat-top">Pedidos</div><div class="stat-value">${stats.pedidos}</div></div>
        </div>

        <div class="section-grid" style="margin-top:16px">

            <div class="panel info-card">
                <h3>↓ Crear copia de seguridad</h3>
                <p>
                    Descarga un archivo JSON con los datos actuales de la base de datos:
                    categorías, productos, variantes, roles, perfiles, clientes,
                    pedidos con su detalle y movimientos de inventario.
                </p>
                <button class="btn btn-primary" id="btnCrearBackup" type="button" style="margin-top:12px">
                    Descargar copia de seguridad
                </button>
            </div>

            <div class="panel info-card">
                <h3>↑ Restaurar copia de seguridad</h3>
                <p>
                    Selecciona un archivo JSON creado desde FiloConnect para recuperar
                    categorías, productos, variantes (con su stock) y roles.
                </p>
                <div class="field" style="margin-top:12px">
                    <label for="backupRestoreFile">Archivo de respaldo</label>
                    <input id="backupRestoreFile" type="file" accept=".json,application/json">
                </div>
                <button class="btn btn-light" id="btnRestaurarBackup" type="button" style="margin-top:12px">
                    Restaurar copia
                </button>
            </div>

        </div>

        <div class="notice" style="margin-top:16px">
            <strong>Importante</strong>
            La restauración actualiza los registros que existen y vuelve a crear los que falten.
            No borra lo creado después del respaldo. Las diferencias de stock se corrigen con
            movimientos de "Restauración de respaldo". Pedidos, clientes, perfiles y movimientos
            se guardan en la copia como historial, pero no se restauran.
            Descarga una copia reciente antes de restaurar.
        </div>

        <div class="status-note" id="backupStatus" role="status" aria-live="polite" style="margin-top:12px;font-weight:700"></div>
    `;
}

/* =========================================================
   ESTADÍSTICAS (datos ya cargados desde la BD)
   ========================================================= */

function calcularEstadisticasBackup() {
    return {
        categorias: state.categories.length,
        productos: state.products.length,
        variantes: state.products.reduce((t, p) => t + (Array.isArray(p.variants) ? p.variants.length : 0), 0),
        pedidos: state.orders.length
    };
}

/* =========================================================
   VALIDAR COPIA
   ========================================================= */

function validarDatosBackup(datos) {
    if (!datos || typeof datos !== 'object') return false;
    return BACKUP_REQUIRED.every(t => Array.isArray(datos[t]));
}

/* =========================================================
   MENSAJES
   ========================================================= */

function mostrarEstadoBackup(mensaje, tipo = 'success') {
    const elemento = document.getElementById('backupStatus');
    if (!elemento) return;
    elemento.textContent = mensaje;
    elemento.style.color = tipo === 'error' ? '#C23B3B' : tipo === 'info' ? '#5B83A8' : '#2E7D4F';
}

/* =========================================================
   DESCARGAR JSON
   ========================================================= */

function descargarBackupJSON(datos) {
    const copia = {
        app: BACKUP_APP_NAME,
        proyecto: BACKUP_PROJECT,
        version: BACKUP_VERSION,
        fecha: new Date().toISOString(),
        origen: 'supabase',
        generado_por: currentUser()?.name || state.session.email || '',
        datos
    };

    const blob = new Blob([JSON.stringify(copia, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    const fecha = new Date().toISOString().replace(/[:.]/g, '-');

    enlace.href = url;
    enlace.download = `filoconnect-backup-${fecha}.json`;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* =========================================================
   CREAR COPIA
   ========================================================= */

async function crearBackup() {
    const boton = document.getElementById('btnCrearBackup');
    try {
        if (boton) boton.disabled = true;
        mostrarEstadoBackup('Leyendo datos de la base de datos…', 'info');

        const datos = await window.panelDB.exportBackup();
        if (!validarDatosBackup(datos)) throw new Error('Los datos de la base de datos no tienen una estructura válida.');

        descargarBackupJSON(datos);
        const total = Object.values(datos).reduce((a, t) => a + t.length, 0);
        mostrarEstadoBackup(`Copia descargada correctamente (${total} registros).`, 'success');
    } catch (error) {
        console.error(error);
        mostrarEstadoBackup(error.message || 'No se pudo crear la copia de seguridad.', 'error');
    } finally {
        if (boton) boton.disabled = false;
    }
}

/* =========================================================
   LEER ARCHIVO
   ========================================================= */

async function leerArchivoBackup(archivo) {
    if (!archivo) throw new Error('Selecciona un archivo JSON.');
    if (!archivo.name.toLowerCase().endsWith('.json')) throw new Error('El archivo debe tener formato JSON.');

    let copia;
    try {
        copia = JSON.parse(await archivo.text());
    } catch {
        throw new Error('El archivo seleccionado no contiene JSON válido.');
    }

    if (copia.app !== BACKUP_APP_NAME || copia.proyecto !== BACKUP_PROJECT) {
        throw new Error('El archivo no es una copia válida de FiloConnect.');
    }
    if (copia.version !== BACKUP_VERSION || !validarDatosBackup(copia.datos)) {
        throw new Error('Esta copia es de una versión anterior del panel (local) y no se puede restaurar en la base de datos.');
    }
    return copia;
}

/* =========================================================
   RESTAURAR COPIA
   ========================================================= */

async function restaurarBackup() {
    const boton = document.getElementById('btnRestaurarBackup');
    const botonCrear = document.getElementById('btnCrearBackup');
    const input = document.getElementById('backupRestoreFile');

    try {
        const copia = await leerArchivoBackup(input?.files?.[0]);
        const d = copia.datos;

        const confirmar = window.confirm(
            '¿Deseas restaurar esta copia de seguridad?\n\n' +
            `Fecha de la copia: ${fmtDate(copia.fecha)}\n` +
            `Categorías: ${d.categorias.length} · Productos: ${d.productos.length} · Variantes: ${d.variantes_producto.length} · Roles: ${d.roles.length}\n\n` +
            'Los registros existentes se actualizarán con los datos de la copia.'
        );
        if (!confirmar) return;

        if (boton) boton.disabled = true;
        if (botonCrear) botonCrear.disabled = true;

        const r = await window.panelDB.restoreBackup(d, paso => mostrarEstadoBackup(paso, 'info'));
        await refreshAll();
        renderPage();
        mostrarEstadoBackup(
            `Copia restaurada: ${r.categorias} categorías, ${r.productos} productos, ${r.variantes} variantes, ${r.roles} roles. ` +
            `${r.ajustes} movimiento(s) de stock registrados.`, 'success');
        toast('Copia restaurada correctamente.');
    } catch (error) {
        console.error(error);
        mostrarEstadoBackup(error.message || 'No se pudo restaurar la copia.', 'error');
        if (boton) boton.disabled = false;
        if (botonCrear) botonCrear.disabled = false;
    }
}

/* =========================================================
   EVENTOS
   Delegación porque el contenido de #pageRoot se vuelve a renderizar.
   ========================================================= */

if (!window._backupEventsRegistered) {
    window._backupEventsRegistered = true;
    document.addEventListener('click', event => {
        if (!can('respaldos')) return;
        if (event.target.closest('#btnCrearBackup')) crearBackup();
        if (event.target.closest('#btnRestaurarBackup')) restaurarBackup();
    });
}
