
'use strict';

/* =========================================================
   FILOCONNECT - COPIAS DE SEGURIDAD
   Ubicación: js/pages/backups.js
   ========================================================= */

function renderBackups() {
    const products = Array.isArray(state.products) ? state.products : [];
    const categories = Array.isArray(state.categories) ? state.categories : [];
    const users = Array.isArray(state.users) ? state.users : [];
    const roles = Array.isArray(state.roles) ? state.roles : [];
    const movements = Array.isArray(state.movements) ? state.movements : [];
    const orders = Array.isArray(state.orders) ? state.orders : [];

    const variants = products.reduce((total, product) => {
        return total + (
            Array.isArray(product.variants)
                ? product.variants.length
                : 0
        );
    }, 0);

    return `
        ${pageHead(
            'Administración',
            'Copias de seguridad',
            'Protege y recupera la información de tu panel FiloConnect.'
        )}

        <div class="notice">
            <strong>Almacenamiento local</strong>
            Los datos de esta demostración se guardan en el navegador.
            Las copias descargadas te permiten conservarlos y restaurarlos.
        </div>

        <div class="stats">

            <div class="stat-card">
                <div class="stat-top">
                    Productos
                    <span class="stat-icon">▦</span>
                </div>
                <div class="stat-value">${products.length}</div>
                <div class="stat-note">Registros de productos</div>
            </div>

            <div class="stat-card">
                <div class="stat-top">
                    Variantes
                    <span class="stat-icon">🧶</span>
                </div>
                <div class="stat-value">${variants}</div>
                <div class="stat-note">Variantes registradas</div>
            </div>

            <div class="stat-card">
                <div class="stat-top">
                    Usuarios
                    <span class="stat-icon">♙</span>
                </div>
                <div class="stat-value">${users.length}</div>
                <div class="stat-note">Cuentas registradas</div>
            </div>

            <div class="stat-card">
                <div class="stat-top">
                    Pedidos
                    <span class="stat-icon">▣</span>
                </div>
                <div class="stat-value">${orders.length}</div>
                <div class="stat-note">Pedidos registrados</div>
            </div>

        </div>

        <div class="section-grid">

            <!-- Crear copia -->
            <div class="panel info-card">

                <div class="stat-icon" style="margin-bottom:15px;">
                    ↓
                </div>

                <h3>Crear copia de seguridad</h3>

                <p>
                    Descarga una copia completa de los datos actuales
                    de FiloConnect en formato JSON.
                </p>

                <div class="hint">
                    La copia incluye productos, variantes, categorías,
                    usuarios, roles, movimientos, pedidos, configuración
                    y sesión del panel.
                </div>

                <div class="detail-grid" style="margin:18px 0;">
                    <div class="detail-item">
                        <small>Formato</small>
                        <strong>JSON</strong>
                    </div>

                    <div class="detail-item">
                        <small>Fecha de creación</small>
                        <strong>${escapeHtml(new Date().toLocaleDateString('es-DO'))}</strong>
                    </div>
                </div>

                <button
                    class="btn btn-primary"
                    type="button"
                    data-action="backup">
                    Descargar copia de seguridad ↓
                </button>

            </div>

            <!-- Restaurar copia -->
            <div class="panel info-card">

                <div class="stat-icon" style="margin-bottom:15px;">
                    ↥
                </div>

                <h3>Restaurar copia de seguridad</h3>

                <p>
                    Recupera la información del panel utilizando
                    un archivo JSON generado anteriormente.
                </p>

                <div class="field" style="margin:18px 0;">
                    <label for="backupFile">
                        Seleccionar archivo de respaldo
                    </label>

                    <input
                        type="file"
                        id="backupFile"
                        accept=".json,application/json">
                </div>

                <div class="hint">
                    Atención: restaurar una copia reemplazará
                    los datos locales actuales por los del archivo.
                </div>

            </div>

        </div>

        <!-- Información de la copia -->
        <div class="panel" style="margin-top:19px;">

            <div class="panel-head">
                <div>
                    <div class="panel-title">
                        Información del respaldo
                    </div>

                    <div class="panel-sub">
                        Datos que se encuentran actualmente en el panel.
                    </div>
                </div>
            </div>

            <div class="detail-grid">

                <div class="detail-item">
                    <small>Categorías</small>
                    <strong>${categories.length}</strong>
                </div>

                <div class="detail-item">
                    <small>Roles</small>
                    <strong>${roles.length}</strong>
                </div>

                <div class="detail-item">
                    <small>Movimientos</small>
                    <strong>${movements.length}</strong>
                </div>

                <div class="detail-item">
                    <small>Pedidos</small>
                    <strong>${orders.length}</strong>
                </div>

            </div>

            <div class="hint" style="margin-top:18px;">
                <strong>Recomendación:</strong>
                Guarda los archivos JSON en un lugar seguro.
                Pueden contener información de usuarios y pedidos,
                por lo que no debes compartirlos públicamente.
            </div>

        </div>
    `;
}
