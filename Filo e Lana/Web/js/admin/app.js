// Inicialización del panel: monta el layout, valida la sesión y carga TODO desde Supabase.
mountAdminLayout();

function moduleUrl(page){return `./${page}.html`;}

document.addEventListener('click',e=>{
  const page=e.target.closest('button[data-page]');
  if(page){
    const target=page.dataset.page;
    if(PAGE_NAMES[target]){
      e.preventDefault();
      if(!can(target)){toast(`El rol ${currentRole()?.name||''} no tiene permiso para acceder a ${PAGE_NAMES[target].toLowerCase()}.`);return;}
      window.location.href=moduleUrl(target);
    }
    return;
  }
  const action=e.target.closest('[data-action]');
  if(action)handleAction(action);
});

document.addEventListener('input',e=>{if(e.target.matches('[data-search]'))filterRows(e.target.value);});
document.addEventListener('change',e=>{
  if(e.target.id==='f-type'){
    const q=document.getElementById('f-quantity');
    if(q){q.min=e.target.value==='AJUSTE'?'0':'1';const lab=document.querySelector('label[for="f-quantity"]');if(lab)lab.textContent=e.target.value==='AJUSTE'?'Nuevo stock final':'Cantidad';}
  }
  if(e.target.id==='orderFilter'){
    document.querySelectorAll('#pageRoot tbody tr[data-row-search]').forEach(row=>row.style.display=!e.target.value||row.dataset.orderStatus===e.target.value?'':'none');
  }
  if(e.target.id==='f-imageFile'){
    const file=e.target.files[0],img=document.getElementById('imagePreview');
    if(file&&img){img.src=URL.createObjectURL(file);img.hidden=false;}
  }
});

const menuButton=document.getElementById('menuBtn');
const sidebar=document.getElementById('sidebar');
const sidebarBackdrop=document.getElementById('sidebarBackdrop');
function setMobileMenuOpen(isOpen){
  sidebar.classList.toggle('open',Boolean(isOpen));
  sidebarBackdrop.hidden=!isOpen;
  document.body.classList.toggle('menu-open',Boolean(isOpen));
  menuButton.setAttribute('aria-expanded',String(Boolean(isOpen)));
  menuButton.setAttribute('aria-label',isOpen?'Cerrar menú':'Abrir menú');
}
menuButton.addEventListener('click',()=>setMobileMenuOpen(!sidebar.classList.contains('open')));
sidebarBackdrop.addEventListener('click',()=>setMobileMenuOpen(false));
document.getElementById('modalBackdrop').addEventListener('click',e=>{if(e.target.id==='modalBackdrop')modalClose();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){modalClose();setMobileMenuOpen(false);}});

async function waitForDB(){
  let t;
  try{
    return await Promise.race([
      window.panelDBReady,
      new Promise((_,reject)=>{t=setTimeout(()=>reject(new Error('La base de datos no respondió. Recarga la página.')),15000);})
    ]);
  }finally{clearTimeout(t);}
}

// Recarga todos los datos desde la BD y vuelve a pintar la página actual.
async function refreshAll(){
  const data=await window.panelDB.loadAll();
  const {warnings,...rest}=data;
  Object.assign(state,rest);
  if(warnings.length)console.warn('Datos no disponibles para este rol:',warnings);
}

async function reloadAndRender(message){
  await refreshAll();
  renderPage();
  if(message)toast(message);
}

function fatal(html){document.getElementById('pageRoot').innerHTML=`<div class="notice" role="alert">${html}</div>`;}

async function initializeAdminPanel(){
  document.getElementById('pageRoot').innerHTML='<div class="empty">Conectando con la base de datos...</div>';
  try{
    const db=await waitForDB();window.panelDB=db;
    const ses=await db.session();
    if(!ses){
      const back=encodeURIComponent(location.pathname+location.search);
      location.replace(`../tienda/Login.html?returnTo=${back}`);
      return;
    }
    if(!ses.perfil){fatal('<strong>Sin acceso</strong>Tu cuenta no tiene un perfil de personal. Pide a un administrador que te asigne un rol.<br><br><button class="btn btn-light btn-sm" data-action="logout">Cerrar sesión</button>');return;}
    if(ses.perfil.estado===false){fatal('<strong>Cuenta desactivada</strong>Tu perfil está inactivo.<br><br><button class="btn btn-light btn-sm" data-action="logout">Cerrar sesión</button>');return;}
    state.session={userId:ses.perfil.id,roleId:ses.perfil.rol_id,role:db.mapRole(ses.perfil.roles),name:ses.perfil.nombre_mostrar,email:ses.user.email};
    const [settings]=await Promise.all([db.loadSettings(),refreshAll()]);
    state.settings={...DEFAULT_SETTINGS,...settings};
  }catch(error){
    console.error(error);
    fatal(`<strong>No se pudo conectar</strong>${escapeHtml(error.message||'Error de conexión')}`);
    return;
  }
  const requested=document.documentElement.dataset.page||'dashboard';
  if(!can(requested)){
    const first=ALL_PAGES.find(p=>can(p));
    if(first&&first!==requested){window.location.replace(moduleUrl(first));return;}
    if(!first){fatal('<strong>Sin permisos</strong>Tu rol no tiene acceso a ningún módulo.');return;}
  }
  showPage(requested);
}

initializeAdminPanel();
