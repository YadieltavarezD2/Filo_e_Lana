
'use strict';

/* =========================================================
   FILO E LANA - COPIAS DE SEGURIDAD
   Almacenamiento: filoconnect_admin_v2
   ========================================================= */

const BACKUP_STORAGE_KEY = 'filoconnect_admin_v2';
const BACKUP_APP_NAME = 'FiloConnect';
const BACKUP_VERSION = 1;

/* =========================================================
   RENDERIZAR PÁGINA
   Esta función debe ser global porque core.js la utiliza.
   ========================================================= */

function renderBackups() {
    const datos = obtenerDatosBackup();
    const stats = calcularEstadisticasBackup(datos);

    return `
        <section class="backups-page">

            <header class="backups-header">
                <div class="eyebrow">Administración del sistema</div>
                <h1>Copias de seguridad</h1>
                <p>
                    Protege la información de Filo e Lana creando
                    copias de seguridad y restaurándolas cuando
                    sea necesario.
                </p>
            </header>

            <section class="backups-summary">

                <article class="backup-stat">
                    <span>Categorías</span>
                    <strong>${stats.categorias}</strong>
                </article>

                <article class="backup-stat">
                    <span>Productos</span>
                    <strong>${stats.productos}</strong>
                </article>

                <article class="backup-stat">
                    <span>Variantes</span>
                    <strong>${stats.variantes}</strong>
                </article>

                <article class="backup-stat">
                    <span>Usuarios</span>
                    <strong>${stats.usuarios}</strong>
                </article>

            </section>

            <section class="backups-grid">

                <article class="backup-card">
                    <div class="backup-card-icon">↓</div>

                    <h2>Crear copia de seguridad</h2>

                    <p>
                        Descarga un archivo JSON con los datos
                        actuales del panel: productos, variantes,
                        categorías, usuarios, roles, pedidos,
                        movimientos y configuración.
                    </p>

                    <button
                        class="backup-button"
                        id="btnCrearBackup"
                        type="button">
                        Descargar copia de seguridad
                    </button>
                </article>

                <article class="backup-card">
                    <div class="backup-card-icon">↑</div>

                    <h2>Restaurar copia de seguridad</h2>

                    <p>
                        Selecciona un archivo JSON creado desde
                        FiloConnect para recuperar los datos
                        guardados anteriormente.
                    </p>

                    <label
                        class="backup-file-label"
                        for="backupRestoreFile">
                        Seleccionar archivo de respaldo
                    </label>

                    <input
                        class="backup-file"
                        id="backupRestoreFile"
                        type="file"
                        accept=".json,application/json">

                    <button
                        class="backup-button secondary"
                        id="btnRestaurarBackup"
                        type="button">
                        Restaurar copia
                    </button>
                </article>

            </section>

            <div class="backup-warning">
                <strong>Importante:</strong>
                al restaurar una copia, los datos actuales del
                almacenamiento local serán reemplazados.
                Descarga una copia reciente antes de restaurar.
            </div>

            <div
                class="backup-status"
                id="backupStatus"
                role="status"
                aria-live="polite">
            </div>

        </section>
    `;
}

/* =========================================================
   OBTENER DATOS
   ========================================================= */

function obtenerDatosBackup() {
    if (typeof state !== 'undefined' && state) {
        return JSON.parse(JSON.stringify(state));
    }

    const contenido = localStorage.getItem(BACKUP_STORAGE_KEY);

    if (!contenido) {
        throw new Error('No se encontraron datos guardados.');
    }

    return JSON.parse(contenido);
}

/* =========================================================
   ESTADÍSTICAS
   ========================================================= */

function calcularEstadisticasBackup(datos) {
    const variantes = datos.products.reduce((total, producto) => {
        return total + (
            Array.isArray(producto.variants)
                ? producto.variants.length
                : 0
        );
    }, 0);

    return {
        categorias: datos.categories.length,
        productos: datos.products.length,
        variantes,
        usuarios: datos.users.length
    };
}

/* =========================================================
   VALIDAR COPIA
   ========================================================= */

function validarDatosBackup(datos) {
    if (!datos || typeof datos !== 'object') {
        return false;
    }

    const listas = [
        'categories',
        'products',
        'roles',
        'users',
        'movements',
        'orders'
    ];

    for (const propiedad of listas) {
        if (!Array.isArray(datos[propiedad])) {
            return false;
        }
    }

    return Boolean(
        datos.settings &&
        typeof datos.settings === 'object' &&
        datos.session &&
        typeof datos.session === 'object'
    );
}

/* =========================================================
   MENSAJES
   ========================================================= */

function mostrarEstadoBackup(mensaje, tipo = 'success') {
    const elemento = document.getElementById('backupStatus');

    if (!elemento) return;

    elemento.textContent = mensaje;
    elemento.className = `backup-status visible ${tipo}`;
}

/* =========================================================
   DESCARGAR JSON
   ========================================================= */

function descargarBackupJSON(datos) {
    const copia = {
        app: BACKUP_APP_NAME,
        proyecto: 'Filo e Lana',
        version: BACKUP_VERSION,
        fecha: new Date().toISOString(),
        almacenamiento: BACKUP_STORAGE_KEY,
        datos
    };

    const blob = new Blob(
        [JSON.stringify(copia, null, 2)],
        { type: 'application/json;charset=utf-8' }
    );

    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');

    const fecha = new Date()
        .toISOString()
        .replace(/[:.]/g, '-');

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

function crearBackup() {
    const boton = document.getElementById('btnCrearBackup');

    try {
        if (boton) boton.disabled = true;

        const datos = obtenerDatosBackup();

        if (!validarDatosBackup(datos)) {
            throw new Error('Los datos del panel no tienen una estructura válida.');
        }

        descargarBackupJSON(datos);

        mostrarEstadoBackup(
            'La copia de seguridad se descargó correctamente.',
            'success'
        );

    } catch (error) {
        console.error(error);

        mostrarEstadoBackup(
            error.message || 'No se pudo crear la copia de seguridad.',
            'error'
        );

    } finally {
        if (boton) boton.disabled = false;
    }
}

/* =========================================================
   LEER ARCHIVO
   ========================================================= */

async function leerArchivoBackup(archivo) {
    if (!archivo) {
        throw new Error('Selecciona un archivo JSON.');
    }

    if (!archivo.name.toLowerCase().endsWith('.json')) {
        throw new Error('El archivo debe tener formato JSON.');
    }

    let copia;

    try {
        copia = JSON.parse(await archivo.text());
    } catch {
        throw new Error('El archivo seleccionado no contiene JSON válido.');
    }

    if (
        copia.app !== BACKUP_APP_NAME ||
        copia.proyecto !== 'Filo e Lana' ||
        !validarDatosBackup(copia.datos)
    ) {
        throw new Error('El archivo no es una copia válida de FiloConnect.');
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
        const archivo = input?.files?.[0];

        const copia = await leerArchivoBackup(archivo);

        const confirmar = window.confirm(
            '¿Deseas restaurar esta copia de seguridad?\n\n' +
            'Los datos actuales del panel serán reemplazados.'
        );

        if (!confirmar) return;

        boton.disabled = true;
        botonCrear.disabled = true;

        localStorage.setItem(
            BACKUP_STORAGE_KEY,
            JSON.stringify(copia.datos)
        );

        mostrarEstadoBackup(
            'Copia restaurada correctamente. Recargando el panel...',
            'success'
        );

        setTimeout(() => {
            window.location.reload();
        }, 900);

    } catch (error) {
        console.error(error);

        mostrarEstadoBackup(
            error.message || 'No se pudo restaurar la copia.',
            'error'
        );

        if (boton) boton.disabled = false;
        if (botonCrear) botonCrear.disabled = false;
    }
}

/* =========================================================
   EVENTOS
   Se utiliza delegación porque core.js vuelve a renderizar
   el contenido de #pageRoot al cambiar de página.
   ========================================================= */

if (!window._backupEventsRegistered) {
    window._backupEventsRegistered = true;

    document.addEventListener('click', event => {
        const crear = event.target.closest('#btnCrearBackup');
        const restaurar = event.target.closest('#btnRestaurarBackup');

        if (crear) {
            crearBackup();
        }

        if (restaurar) {
            restaurarBackup();
        }
    });
}
