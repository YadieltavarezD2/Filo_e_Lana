
// Layout reutilizable: estructura compartida por todos los módulos de FiloConnect.
// Cada página HTML solo necesita un <div id="app"></div> y su atributo data-page.

function mountAdminLayout() {
    const app = document.getElementById('app');

    if (!app) {
        throw new Error('No se encontró #app para montar el panel administrativo.');
    }

    app.innerHTML = `
        <div class="app">
            <aside class="sidebar" id="sidebar">

                <div class="brand">
                    <button class="brand-wordmark" data-page="dashboard" type="button" aria-label="Ir al resumen de Filo e Lana">
                        <img src="../../assets/img/logo.jpeg" alt="Logo Filo e Lana">
                        <span>Filo e Lana</span>
                    </button>

                    <div class="brand-sub">FILOCONNECT · ADMINISTRACIÓN</div>
                </div>

                <div class="side-label">General</div>

                <nav class="nav" id="navGeneral">
                    <button data-page="dashboard">
                        <span class="ico">⌂</span>Resumen general
                    </button>

                    <button data-page="productos">
                        <span class="ico">▦</span>Productos
                    </button>

                    <button data-page="categorias">
                        <span class="ico">▤</span>Categorías
                    </button>

                    <button data-page="inventario">
                        <span class="ico">▧</span>Inventario
                        <span class="count" id="lowCount">0</span>
                    </button>

                    <button data-page="movimientos">
                        <span class="ico">⇄</span>Movimientos
                    </button>

                    <button data-page="pedidos">
                        <span class="ico">▣</span>Pedidos
                    </button>

                    <button data-page="reportes">
                        <span class="ico">▥</span>Reportes
                    </button>

                    <!-- NUEVO ACCESO A COPIAS DE SEGURIDAD -->
                    <button data-page="backups">
                        <span class="ico">🛡</span>Copias de seguridad
                    </button>
                </nav>

                <div class="side-label">Administración</div>

                <nav class="nav" id="navAdmin">
                    <button data-page="usuarios">
                        <span class="ico">♙</span>Usuarios
                    </button>

                    <button data-page="roles">
                        <span class="ico">♧</span>Roles y permisos
                    </button>

                    <button data-page="configuracion">
                        <span class="ico">⚙</span>Configuración del panel
                    </button>
                </nav>

                <div class="sidebar-bottom">
                    <div class="profile-mini">
                        <div class="avatar" id="sideAvatar">AM</div>
                        <div>
                            <strong id="sideName">Andrea Martínez</strong>
                            <small id="sideRole">Administradora</small>
                        </div>
                    </div>
                </div>

            </aside>

            <button class="sidebar-backdrop" id="sidebarBackdrop" type="button" aria-label="Cerrar menú" hidden></button>

            <main class="main">

                <header class="topbar">

                    <div style="display:flex;align-items:center;gap:13px">

                        <button class="icon-btn mobile-menu" id="menuBtn" type="button" aria-label="Abrir menú" aria-controls="sidebar" aria-expanded="false">
                            <span class="menu-icon" aria-hidden="true">
                                <span></span>
                                <span></span>
                                <span></span>
                            </span>
                        </button>

                        <div class="crumb">
                            FiloConnect
                            <span style="padding:0 6px;color:#aab7c2">/</span>
                            <b id="crumb">Resumen general</b>
                        </div>

                    </div>

                    <div class="top-actions">

                        <label class="role-sim">
                            <span>Simular rol</span>
                            <select id="roleSimulator" title="Vista de demostración por rol">
                                <option value="1">Administrador</option>
                                <option value="2">Inventario</option>
                                <option value="3">Ventas</option>
                            </select>
                        </label>

                        <div class="top-user">
                            <div class="avatar" id="topAvatar">AM</div>
                            <div class="user-text">
                                <strong id="topName">Andrea Martínez</strong>
                                <small id="topRole">Administradora</small>
                            </div>
                        </div>

                    </div>

                </header>

                <div class="content">
                    <div id="pageRoot" aria-live="polite"></div>
                </div>

            </main>
        </div>
<<<<<<< HEAD
<<<<<<< HEAD

        <div class="modal-backdrop" id="modalBackdrop" role="presentation">
            <div class="modal" id="modalBox" role="dialog" aria-modal="true" aria-labelledby="modalTitle">

                <div class="modal-head">
                    <h2 id="modalTitle">Formulario</h2>
                    <button class="close" data-action="close-modal" aria-label="Cerrar">×</button>
                </div>

                <div id="modalContent"></div>

=======
=======
>>>>>>> df1e2558f25b79c2a0acb4f517157cf51271f404
        <div class="side-label" data-nav-label="navGeneral" style="display:none">General</div>
        <nav class="nav" id="navGeneral" style="display:none">
          <button data-page="dashboard"><span class="ico">⌂</span>Resumen general</button>
          <button data-page="productos"><span class="ico">▦</span>Productos</button>
          <button data-page="categorias"><span class="ico">▤</span>Categorías</button>
          <button data-page="inventario"><span class="ico">▧</span>Inventario <span class="count" id="lowCount">0</span></button>
          <button data-page="movimientos"><span class="ico">⇄</span>Movimientos</button>
          <button data-page="pedidos"><span class="ico">▣</span>Pedidos</button>
          <button data-page="reportes"><span class="ico">▥</span>Reportes</button>
        </nav>
        <div class="side-label" data-nav-label="navAdmin" style="display:none">Administración</div>
        <nav class="nav" id="navAdmin" style="display:none">
          <button data-page="usuarios"><span class="ico">♙</span>Usuarios</button>
          <button data-page="perfiles"><span class="ico">♔</span>Perfiles</button>
          <button data-page="respaldos"><span class="ico">⛁</span>Copias de seguridad</button>
        </nav>
        <div class="sidebar-bottom">
          <div class="profile-mini">
            <div class="avatar" id="sideAvatar">FL</div>
            <div><strong id="sideName">—</strong><small id="sideRole">—</small></div>
          </div>
        </div>
      </aside>
      <button class="sidebar-backdrop" id="sidebarBackdrop" type="button" aria-label="Cerrar menú" hidden></button>
      <main class="main">
        <header class="topbar">
          <div style="display:flex;align-items:center;gap:13px">
            <button class="icon-btn mobile-menu" id="menuBtn" type="button" aria-label="Abrir menú" aria-controls="sidebar" aria-expanded="false">
              <span class="menu-icon" aria-hidden="true"><span></span><span></span><span></span></span>
            </button>
            <div class="crumb">FiloConnect <span style="padding:0 6px;color:#aab7c2">/</span> <b id="crumb">Resumen general</b></div>
          </div>
          <div class="top-actions">
            <button class="btn btn-light btn-sm" data-action="logout" type="button">Cerrar sesión</button>
            <div class="top-user"><div class="avatar" id="topAvatar">FL</div>
              <div class="user-text"><strong id="topName">—</strong><small id="topRole">—</small></div>
<<<<<<< HEAD
>>>>>>> 7fd71c14c2beca44b6beddf1f0546404d9a32c59
=======
>>>>>>> df1e2558f25b79c2a0acb4f517157cf51271f404
            </div>
        </div>

        <div class="toast" id="toastBox" role="status"></div>
    `;
}
