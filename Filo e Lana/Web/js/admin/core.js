<<<<<<< HEAD
<<<<<<< HEAD

=======
>>>>>>> df1e2558f25b79c2a0acb4f517157cf51271f404
'use strict';
// Estado en memoria: se llena SIEMPRE desde la base de datos (ver app.js -> refreshAll).
const PAGE_NAMES={dashboard:'Resumen general',productos:'Productos',categorias:'Categorías',inventario:'Inventario',movimientos:'Movimientos',pedidos:'Pedidos',reportes:'Reportes',usuarios:'Usuarios (clientes)',perfiles:'Perfiles administrativos',respaldos:'Copias de seguridad'};
const PAGE_ICONS={dashboard:'⌂',productos:'▦',categorias:'▤',inventario:'▧',movimientos:'⇄',pedidos:'▣',reportes:'▥',usuarios:'♙',perfiles:'♔',respaldos:'⛁'};
const ALL_PAGES=Object.keys(PAGE_NAMES);
// Datos fijos del sistema.
const DEFAULT_SETTINGS={businessName:'Filo e Lana',systemName:'FiloConnect',currency:'DOP',email:'',defaultMin:8,lowAlerts:true};

let state={categories:[],products:[],roles:[],profiles:[],clients:[],movements:[],orders:[],settings:{...DEFAULT_SETTINGS},session:{userId:null,roleId:null,role:null,name:'',email:''}};
let activePage='dashboard';let toastTimer=null;

function escapeHtml(v=''){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function money(v){return new Intl.NumberFormat('es-DO',{style:'currency',currency:state?.settings?.currency||'DOP',maximumFractionDigits:2}).format(Number(v)||0)}
function fmtDate(v){const d=new Date(v);return isNaN(d)?'—':new Intl.DateTimeFormat('es-DO',{dateStyle:'medium',timeStyle:'short'}).format(d)}
function dateLong(){return new Intl.DateTimeFormat('es-DO',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date())}
function initials(s){return String(s||'').trim().split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase()||'FL'}

function currentRole(){return state.roles.find(r=>String(r.id)===String(state.session.roleId))||state.session.role}
function currentUser(){return state.profiles.find(u=>u.id===state.session.userId)||{id:state.session.userId,name:state.session.name,roleId:state.session.roleId,active:true}}
function can(page){return currentRole()?.permissions?.includes(page)||false}
function roleName(id){return state.roles.find(r=>String(r.id)===String(id))?.name||'Sin rol'}
function categoryName(id){return state.categories.find(c=>String(c.id)===String(id))?.name||'Sin categoría'}
function variantById(id){for(const p of state.products){const v=p.variants.find(x=>String(x.id)===String(id));if(v)return {p,v}}return null}
function variantLabel(id){const f=variantById(id);return f?`${f.p.name} · ${f.v.color||'Sin color'} · ${f.v.presentation||f.v.size||'Sin presentación'}`:`Variante #${id}`}
function allVariants(){const min=Number(state.settings.defaultMin)||0;return state.products.flatMap(p=>p.variants.map(v=>({...v,minStock:min,productId:p.id,productName:p.name,categoryId:p.categoryId,productActive:p.active})))}
function totalStock(){return allVariants().filter(v=>v.active&&v.productActive).reduce((a,v)=>a+Number(v.stock),0)}
function lowVariants(){if(state.settings.lowAlerts===false)return [];return allVariants().filter(v=>v.active&&v.productActive&&v.stock<=v.minStock)}

function updateHeader(){const u=currentUser(),r=currentRole(),n=u?.name||state.session.email||'Usuario';['topAvatar','sideAvatar'].forEach(id=>document.getElementById(id).textContent=initials(n));document.getElementById('topName').textContent=n;document.getElementById('sideName').textContent=n;document.getElementById('topRole').textContent=r?.name||'Sin rol';document.getElementById('sideRole').textContent=r?.name||'Sin rol';document.getElementById('lowCount').textContent=lowVariants().length;}

// Oculta del menú y de las páginas todo módulo al que el rol no tiene acceso.
function applyPermissions(){
  document.querySelectorAll('[data-page]').forEach(b=>{if(b.tagName==='HTML')return;b.style.display=can(b.dataset.page)?'':'none';});
  ['navGeneral','navAdmin'].forEach(id=>{
    const nav=document.getElementById(id);if(!nav)return;
    const visible=[...nav.querySelectorAll('button[data-page]')].some(b=>can(b.dataset.page));
    nav.style.display=visible?'':'none';
    const label=document.querySelector(`[data-nav-label="${id}"]`);if(label)label.style.display=visible?'':'none';
  });
}

function showPage(page){if(!PAGE_NAMES[page])return;if(!can(page)){toast(`El rol ${currentRole()?.name||''} no tiene permiso para acceder a ${PAGE_NAMES[page].toLowerCase()}.`);return;}activePage=page;document.querySelectorAll('button[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));document.getElementById('crumb').textContent=PAGE_NAMES[page];document.getElementById('sidebar').classList.remove('open');renderPage();}

<<<<<<< HEAD
=======
'use strict';
// Estado en memoria: se llena SIEMPRE desde la base de datos (ver app.js -> refreshAll).
const PAGE_NAMES={dashboard:'Resumen general',productos:'Productos',categorias:'Categorías',inventario:'Inventario',movimientos:'Movimientos',pedidos:'Pedidos',reportes:'Reportes',usuarios:'Usuarios (clientes)',perfiles:'Perfiles administrativos',respaldos:'Copias de seguridad'};
const PAGE_ICONS={dashboard:'⌂',productos:'▦',categorias:'▤',inventario:'▧',movimientos:'⇄',pedidos:'▣',reportes:'▥',usuarios:'♙',perfiles:'♔',respaldos:'⛁'};
const ALL_PAGES=Object.keys(PAGE_NAMES);
// Datos fijos del sistema.
const DEFAULT_SETTINGS={businessName:'Filo e Lana',systemName:'FiloConnect',currency:'DOP',email:'',defaultMin:8,lowAlerts:true};

let state={categories:[],products:[],roles:[],profiles:[],clients:[],movements:[],orders:[],settings:{...DEFAULT_SETTINGS},session:{userId:null,roleId:null,role:null,name:'',email:''}};
let activePage='dashboard';let toastTimer=null;

function escapeHtml(v=''){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function money(v){return new Intl.NumberFormat('es-DO',{style:'currency',currency:state?.settings?.currency||'DOP',maximumFractionDigits:2}).format(Number(v)||0)}
function fmtDate(v){const d=new Date(v);return isNaN(d)?'—':new Intl.DateTimeFormat('es-DO',{dateStyle:'medium',timeStyle:'short'}).format(d)}
function dateLong(){return new Intl.DateTimeFormat('es-DO',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date())}
function initials(s){return String(s||'').trim().split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase()||'FL'}

function currentRole(){return state.roles.find(r=>String(r.id)===String(state.session.roleId))||state.session.role}
function currentUser(){return state.profiles.find(u=>u.id===state.session.userId)||{id:state.session.userId,name:state.session.name,roleId:state.session.roleId,active:true}}
function can(page){return currentRole()?.permissions?.includes(page)||false}
function roleName(id){return state.roles.find(r=>String(r.id)===String(id))?.name||'Sin rol'}
function categoryName(id){return state.categories.find(c=>String(c.id)===String(id))?.name||'Sin categoría'}
function variantById(id){for(const p of state.products){const v=p.variants.find(x=>String(x.id)===String(id));if(v)return {p,v}}return null}
function variantLabel(id){const f=variantById(id);return f?`${f.p.name} · ${f.v.color||'Sin color'} · ${f.v.presentation||f.v.size||'Sin presentación'}`:`Variante #${id}`}
function allVariants(){const min=Number(state.settings.defaultMin)||0;return state.products.flatMap(p=>p.variants.map(v=>({...v,minStock:min,productId:p.id,productName:p.name,categoryId:p.categoryId,productActive:p.active})))}
function totalStock(){return allVariants().filter(v=>v.active&&v.productActive).reduce((a,v)=>a+Number(v.stock),0)}
function lowVariants(){if(state.settings.lowAlerts===false)return [];return allVariants().filter(v=>v.active&&v.productActive&&v.stock<=v.minStock)}

function updateHeader(){const u=currentUser(),r=currentRole(),n=u?.name||state.session.email||'Usuario';['topAvatar','sideAvatar'].forEach(id=>document.getElementById(id).textContent=initials(n));document.getElementById('topName').textContent=n;document.getElementById('sideName').textContent=n;document.getElementById('topRole').textContent=r?.name||'Sin rol';document.getElementById('sideRole').textContent=r?.name||'Sin rol';document.getElementById('lowCount').textContent=lowVariants().length;}

// Oculta del menú y de las páginas todo módulo al que el rol no tiene acceso.
function applyPermissions(){
  document.querySelectorAll('[data-page]').forEach(b=>{if(b.tagName==='HTML')return;b.style.display=can(b.dataset.page)?'':'none';});
  ['navGeneral','navAdmin'].forEach(id=>{
    const nav=document.getElementById(id);if(!nav)return;
    const visible=[...nav.querySelectorAll('button[data-page]')].some(b=>can(b.dataset.page));
    nav.style.display=visible?'':'none';
    const label=document.querySelector(`[data-nav-label="${id}"]`);if(label)label.style.display=visible?'':'none';
  });
}

function showPage(page){if(!PAGE_NAMES[page])return;if(!can(page)){toast(`El rol ${currentRole()?.name||''} no tiene permiso para acceder a ${PAGE_NAMES[page].toLowerCase()}.`);return;}activePage=page;document.querySelectorAll('button[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));document.getElementById('crumb').textContent=PAGE_NAMES[page];document.getElementById('sidebar').classList.remove('open');renderPage();}

=======
>>>>>>> df1e2558f25b79c2a0acb4f517157cf51271f404
function statusPill(status){const map={ACTIVO:'green',INACTIVO:'amber',PENDIENTE:'amber',CONFIRMADO:'blue',EN_PREPARACION:'blue',LISTO_PARA_RETIRAR:'green',ENVIADO:'blue',ENTREGADO:'green',CANCELADO:'red',ENTRADA:'green',SALIDA:'red',AJUSTE:'amber',SIN_STOCK:'red',STOCK_BAJO:'amber'};const label=({SIN_STOCK:'Sin stock',STOCK_BAJO:'Stock bajo'})[status]||String(status||'').replaceAll('_',' ').toLowerCase().replace(/\b\w/g,x=>x.toUpperCase());return `<span class="pill pill-${map[status]||'blue'}">${escapeHtml(label)}</span>`}
function pageHead(eyebrow,title,subtitle,button=''){return `<div class="page-head"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p class="subheading">${subtitle}</p></div>${button}</div>`}
function searchToolbar(id,placeholder,actions=''){return `<div class="toolbar"><div class="search"><input id="${id}" type="search" placeholder="⌕  ${placeholder}" data-search="${id}"></div><div class="toolbar-actions">${actions}</div></div>`}
function colorHex(c){const found=(typeof COLOR_OPTIONS!=='undefined'?COLOR_OPTIONS:[]).find(([n])=>n===c);return found?found[1]:'#DDE7F0'}
function orderStatuses(){return ['PENDIENTE','CONFIRMADO','EN_PREPARACION','LISTO_PARA_RETIRAR','ENVIADO','ENTREGADO','CANCELADO']}
<<<<<<< HEAD
>>>>>>> 7fd71c14c2beca44b6beddf1f0546404d9a32c59
=======
>>>>>>> df1e2558f25b79c2a0acb4f517157cf51271f404
