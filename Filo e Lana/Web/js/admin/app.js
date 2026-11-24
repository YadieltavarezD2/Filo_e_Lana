// Inicialización del panel: primero monta el layout compartido y luego conecta los eventos.
mountAdminLayout();

function moduleUrl(page){
    return `./${page}.html`;
}

// Navegación entre páginas HTML independientes.
document.addEventListener('click',e=>{
  const page=e.target.closest('button[data-page]');
  if(page){
    const target=page.dataset.page;
    if(PAGE_NAMES[target]){
      e.preventDefault();
      if(!can(target)){toast(`El rol ${currentRole().name} no tiene permiso para acceder a ${PAGE_NAMES[target].toLowerCase()}.`);return;}
      window.location.href=moduleUrl(target);
    }
    return;
  }
  const action=e.target.closest('[data-action]');
  if(action)handleAction(action);
});

document.addEventListener('input',e=>{if(e.target.matches('[data-search]'))filterRows(e.target.value);});
document.addEventListener('change',e=>{
  if(e.target.id==='roleSimulator'){
    const role=state.roles.find(r=>r.id===Number(e.target.value));
    if(!role)return;
    state.session.roleId=role.id;saveState();
    if(!can(activePage)){
      const permitted=role.permissions.includes('dashboard')?'dashboard':(role.permissions[0]||'dashboard');
      window.location.href=moduleUrl(permitted);
    }else{
      showPage(activePage,false);
      toast(`Vista de demostración: ${role.name}.`);
    }
  }
  if(e.target.id==='f-type'){
    const q=document.getElementById('f-quantity');
    if(q){q.min=e.target.value==='AJUSTE'?'0':'1';const lab=document.querySelector('label[for="f-quantity"]');if(lab)lab.textContent=e.target.value==='AJUSTE'?'Nuevo stock final':'Cantidad';}
  }
  if(e.target.id==='orderFilter'){
    document.querySelectorAll('#pageRoot tbody tr[data-row-search]').forEach(row=>row.style.display=!e.target.value||row.innerText.includes(e.target.value.replaceAll('_',' '))?'':'none');
  }
  if(e.target.id==='backupFile'&&e.target.files[0]){
    const file=e.target.files[0],reader=new FileReader();
    reader.onload=()=>{try{
      const parsed=JSON.parse(reader.result);
      if(!parsed.products||!parsed.roles||!parsed.users)throw new Error('El archivo no contiene una copia FiloConnect válida.');
      if(confirm('¿Restaurar esta copia? Los datos locales actuales serán reemplazados.')){if(Array.isArray(parsed.products))parsed.products.forEach(p=>{if(p&&typeof p==='object')delete p.slug;});state=parsed;saveState();window.location.href=moduleUrl('dashboard');}
    }catch(err){toast(err.message||'No se pudo leer el archivo.')}};
    reader.readAsText(file);
  }
});

const menuButton=document.getElementById('menuBtn');
const sidebar=document.getElementById('sidebar');
const sidebarBackdrop=document.getElementById('sidebarBackdrop');
function setMobileMenuOpen(isOpen){
  const shouldOpen=Boolean(isOpen);
  sidebar.classList.toggle('open',shouldOpen);
  sidebarBackdrop.hidden=!shouldOpen;
  document.body.classList.toggle('menu-open',shouldOpen);
  const isOpenNow=sidebar.classList.contains('open');
  menuButton.setAttribute('aria-expanded',String(isOpenNow));
  menuButton.setAttribute('aria-label',isOpenNow?'Cerrar menú':'Abrir menú');
}
menuButton.addEventListener('click',()=>{
  setMobileMenuOpen(!sidebar.classList.contains('open'));
});
sidebarBackdrop.addEventListener('click',()=>setMobileMenuOpen(false));
document.getElementById('modalBackdrop').addEventListener('click',e=>{if(e.target.id==='modalBackdrop')modalClose();});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    modalClose();
    setMobileMenuOpen(false);
    menuButton.focus();
  }
});

// Cada HTML declara su módulo mediante data-page en <html>.
const requested=document.documentElement.dataset.page||(location.hash||'').replace('#','');
const initialPage=PAGE_NAMES[requested]&&can(requested)?requested:'dashboard';
if(initialPage!==requested){window.location.replace(moduleUrl(initialPage));}
else{showPage(initialPage,false);}
