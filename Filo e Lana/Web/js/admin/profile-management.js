let perfilService = null;
let profilesRequest = 0;
let activeRoles = [];
let toastTimer;

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function notify(message) {
  const toast = document.getElementById('toastBox');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}

function statusLabel(active) {
  return active
    ? '<span class="pill pill-green">Activo</span>'
    : '<span class="pill pill-amber">Inactivo</span>';
}

function openModal(title, content) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalContent').innerHTML = content;
  document.getElementById('modalBox').classList.add('wide');
  document.getElementById('modalBackdrop').classList.add('open');
}

function closeModal() {
  document.getElementById('modalBackdrop').classList.remove('open');
  document.getElementById('modalBox').classList.remove('wide');
  document.getElementById('modalContent').innerHTML = '';
}

export function initializeProfileManagement(service) {
  perfilService = service;

  document.addEventListener('click', event => {
    const action = event.target.closest('[data-profile-action]');
    if (!action) return;

    if (action.dataset.profileAction === 'create') {
      showCreateForm().catch(error => notify(error.message || 'No se pudieron cargar los roles.'));
    } else if (action.dataset.profileAction === 'refresh') {
      document.getElementById('pageRoot').innerHTML = renderProfilesPage();
    }
  });

  document.addEventListener('submit', event => {
    if (event.target.id !== 'profile-create-form') return;
    event.preventDefault();
    createProfile(event.target);
  });
}

export function renderProfilesPage() {
  const requestId = ++profilesRequest;
  queueMicrotask(() => loadProfiles(requestId));

  return `
    <div class="page-head">
      <div>
        <div class="eyebrow">Administración de acceso</div>
        <h1>Perfiles</h1>
        <p class="subheading">Crea cuentas de personal y asígnales un rol administrativo.</p>
      </div>
      <button class="btn btn-primary" type="button" data-profile-action="create">＋ Crear perfil</button>
    </div>
    <div class="notice">
      <strong>Personal, no clientes</strong>
      Cada perfil crea una identidad en Supabase Auth y un registro en <code>public.perfiles</code>.
      No se crea un cliente en <code>public.usuarios</code>.
    </div>
    <div class="toolbar">
      <div class="toolbar-actions">
        <button class="btn btn-light" type="button" data-profile-action="refresh">Actualizar lista</button>
      </div>
    </div>
    <div class="panel table-panel">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Nombre</th><th>Rol</th><th>Estado</th><th>Creado</th></tr></thead>
          <tbody id="profiles-table-body"><tr><td colspan="4"><div class="empty">Cargando perfiles…</div></td></tr></tbody>
        </table>
      </div>
    </div>`;
}

async function loadProfiles(requestId) {
  const body = document.getElementById('profiles-table-body');
  if (!body || !perfilService) return;

  try {
    const result = await perfilService.listarEmpleados();
    if (requestId !== profilesRequest || !body.isConnected) return;

    activeRoles = Array.isArray(result.roles)
      ? result.roles.filter(role => role.estado)
      : [];
    const profiles = Array.isArray(result.perfiles) ? result.perfiles : [];
    body.innerHTML = profiles.length
      ? profiles.map(profile => {
        const role = Array.isArray(profile.roles) ? profile.roles[0] : profile.roles;
        const createdAt = profile.creado_en
          ? new Date(profile.creado_en).toLocaleDateString('es-DO')
          : '—';
        return `<tr>
          <td>${escapeHtml(profile.nombre_mostrar || 'Sin nombre')}</td>
          <td>${escapeHtml(role?.nombre || 'Sin rol')}</td>
          <td>${statusLabel(profile.estado)}</td>
          <td>${escapeHtml(createdAt)}</td>
        </tr>`;
      }).join('')
      : '<tr><td colspan="4"><div class="empty">Aún no hay perfiles registrados.</div></td></tr>';
  } catch (error) {
    if (requestId !== profilesRequest || !body.isConnected) return;
    body.innerHTML = `<tr><td colspan="4">
      <div class="empty">
        No se pudieron cargar los perfiles: ${escapeHtml(error.message || 'Error de conexión.')}
        <br><button class="btn btn-light btn-sm" type="button" data-profile-action="refresh">Reintentar</button>
      </div>
    </td></tr>`;
  }
}

async function showCreateForm() {
  if (!perfilService) throw new Error('El servicio de perfiles no está disponible.');

  const result = await perfilService.listarEmpleados();
  activeRoles = Array.isArray(result.roles)
    ? result.roles.filter(role => role.estado)
    : [];
  if (!activeRoles.length) {
    throw new Error('No hay roles activos en public.roles para asignar.');
  }

  const roleOptions = activeRoles.map(role =>
    `<option value="${escapeHtml(role.id)}">${escapeHtml(role.nombre)}</option>`
  ).join('');

  openModal('Crear perfil de personal', `
    <form id="profile-create-form">
      <div class="form-grid">
        <div class="field">
          <label for="profile-name">Nombre para mostrar</label>
          <input id="profile-name" name="nombreMostrar" autocomplete="name" required>
        </div>
        <div class="field">
          <label for="profile-email">Correo de acceso</label>
          <input id="profile-email" name="email" type="email" autocomplete="email" required>
        </div>
        <div class="field">
          <label for="profile-role">Rol</label>
          <select id="profile-role" name="rolId" required>${roleOptions}</select>
        </div>
        <div class="field">
          <label for="profile-password">Contraseña inicial</label>
          <input id="profile-password" name="password" type="password" autocomplete="new-password" minlength="8" required>
        </div>
      </div>
      <div class="hint">La contraseña se guarda únicamente en Supabase Auth. Entrégasela al empleado de forma segura; nunca se almacena en public.perfiles.</div>
      <p id="profile-form-error" role="alert" style="color:var(--red);font-size:11px;margin-top:8px" hidden></p>
      <div class="modal-actions">
        <button type="button" class="btn btn-light" data-action="close-modal">Cancelar</button>
        <button type="submit" class="btn btn-primary">Crear perfil</button>
      </div>
    </form>`);

  document.querySelector('#modalContent [data-action="close-modal"]').addEventListener('click', closeModal);
}

async function createProfile(form) {
  const submitButton = form.querySelector('button[type="submit"]');
  const errorMessage = document.getElementById('profile-form-error');
  const formData = new FormData(form);
  const nombreMostrar = String(formData.get('nombreMostrar') || '').trim();
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');
  const rolId = Number(formData.get('rolId'));

  errorMessage.hidden = true;
  if (!nombreMostrar || !email || password.length < 8 || !Number.isSafeInteger(rolId)) {
    errorMessage.textContent = 'Completa todos los campos y usa una contraseña de al menos 8 caracteres.';
    errorMessage.hidden = false;
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Creando…';

  try {
    await perfilService.crearEmpleado({ nombreMostrar, email, password, rolId });
    closeModal();
    notify('Perfil creado correctamente.');
    document.getElementById('pageRoot').innerHTML = renderProfilesPage();
  } catch (error) {
    errorMessage.textContent = error.message || 'No se pudo crear el perfil.';
    errorMessage.hidden = false;
    submitButton.disabled = false;
    submitButton.textContent = 'Crear perfil';
  }
}
