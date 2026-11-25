<<<<<<< HEAD

'use strict';

const STORE_KEY = 'filoconnect_admin_v2';

const PAGE_NAMES = {
    dashboard: 'Resumen general',
    productos: 'Productos',
    categorias: 'Categorías',
    inventario: 'Inventario',
    movimientos: 'Movimientos',
    pedidos: 'Pedidos',
    reportes: 'Reportes',
    usuarios: 'Usuarios',
    roles: 'Roles y permisos',
    configuracion: 'Configuración del panel',
    backups: 'Copias de seguridad'
};

const PAGE_ICONS = {
    dashboard: '⌂',
    productos: '▦',
    categorias: '▤',
    inventario: '▧',
    movimientos: '⇄',
    pedidos: '▣',
    reportes: '▥',
    backups: '🛡',
    usuarios: '♙',
    roles: '♧',
    configuracion: '⚙'
};

const ALL_PAGES = Object.keys(PAGE_NAMES);

const DEFAULT_PERMS = {
    dashboard: ['dashboard', 'reportes'],

    productos: [
        'dashboard', 'productos', 'categorias',
        'inventario', 'movimientos', 'reportes'
    ],

    categorias: [
        'dashboard', 'productos', 'categorias',
        'inventario', 'movimientos', 'reportes'
    ],

    inventario: [
        'dashboard', 'productos', 'categorias',
        'inventario', 'movimientos', 'reportes'
    ],

    movimientos: [
        'dashboard', 'inventario', 'movimientos', 'reportes'
    ],

    pedidos: ['dashboard', 'pedidos', 'reportes'],

    reportes: ['dashboard', 'reportes'],

    usuarios: [
        'dashboard', 'usuarios', 'roles',
        'configuracion', 'backups'
    ],

    roles: ['dashboard', 'roles'],

    configuracion: ['dashboard', 'configuracion']
};

function seedData() {
    const categories = [
        { id: 1, name: 'Hilos', description: 'Hilos para tejido, crochet y amigurumi.', active: true },
        { id: 2, name: 'Lanas', description: 'Lanas de diferentes grosores y texturas.', active: true },
        { id: 3, name: 'Patrones', description: 'Patrones impresos y digitales.', active: true },
        { id: 4, name: 'Herramientas', description: 'Agujas, tijeras y herramientas de tejido.', active: true },
        { id: 5, name: 'Accesorios', description: 'Accesorios para proyectos creativos.', active: true },
        { id: 6, name: 'Kits de amigurumi', description: 'Kits con materiales para crear amigurumis.', active: true }
    ];

    const products = [
        {
            id: 1,
            name: 'Hilo Amigurumi Soft',
            categoryId: 1,
            brand: 'Círculo',
            description: 'Hilo de algodón para amigurumis y proyectos de crochet.',
            image: '🧶',
            active: true,
            variants: [
                { id: 1, color: 'Coral', size: '', presentation: '100 g', price: 185, stock: 24, minStock: 8, active: true },
                { id: 2, color: 'Azul cielo', size: '', presentation: '100 g', price: 185, stock: 6, minStock: 8, active: true },
                { id: 3, color: 'Marfil', size: '', presentation: '100 g', price: 185, stock: 18, minStock: 8, active: true }
            ]
        },
        {
            id: 2,
            name: 'Lana Premium',
            categoryId: 2,
            brand: 'Círculo',
            description: 'Lana suave para prendas y accesorios tejidos.',
            image: '🧵',
            active: true,
            variants: [
                { id: 4, color: 'Azul cielo', size: '', presentation: '50 g', price: 240, stock: 14, minStock: 8, active: true },
                { id: 5, color: 'Rosa viejo', size: '', presentation: '50 g', price: 240, stock: 4, minStock: 8, active: true }
            ]
        },
        {
            id: 3,
            name: 'Agujas ergonómicas',
            categoryId: 4,
            brand: 'Círculo',
            description: 'Agujas de crochet con mango ergonómico.',
            image: '🪡',
            active: true,
            variants: [
                { id: 6, color: 'Turquesa', size: '3.5 mm', presentation: 'Unidad', price: 95, stock: 31, minStock: 10, active: true }
            ]
        },
        {
            id: 4,
            name: 'Kit Amigurumi Conejito',
            categoryId: 6,
            brand: 'Filo e Lana',
            description: 'Kit de materiales para crear un conejito tejido.',
            image: '🧸',
            active: true,
            variants: [
                { id: 7, color: 'Natural', size: '', presentation: 'Kit', price: 650, stock: 3, minStock: 5, active: true }
            ]
        },
        {
            id: 5,
            name: 'Patrón Flores Crochet',
            categoryId: 3,
            brand: 'Filo e Lana',
            description: 'Patrón para elaborar flores a crochet.',
            image: '📖',
            active: false,
            variants: [
                { id: 8, color: 'Digital', size: '', presentation: 'Archivo', price: 150, stock: 0, minStock: 5, active: true }
            ]
        }
    ];

    const roles = [
        {
            id: 1,
            name: 'Administrador',
            description: 'Acceso administrativo general a la tienda.',
            permissions: [...ALL_PAGES],
            active: true,
            fixed: true
        },
        {
            id: 2,
            name: 'Inventario',
            description: 'Gestión de productos, categorías y existencias.',
            permissions: [...DEFAULT_PERMS.productos],
            active: true,
            fixed: true
        },
        {
            id: 3,
            name: 'Ventas',
            description: 'Gestión de pedidos y consulta del catálogo.',
            permissions: [...DEFAULT_PERMS.pedidos, 'productos'],
            active: true,
            fixed: true
        }
    ];

    const users = [
        { id: 'u1', name: 'Andrea', surname: 'Martínez', email: 'andrea@filoelana.com', phone: '809-555-0101', roleId: 1, active: true, lastAccess: 'Hoy, 20:42' },
        { id: 'u2', name: 'Laura', surname: 'Gómez', email: 'laura@filoelana.com', phone: '809-555-0102', roleId: 2, active: true, lastAccess: 'Hoy, 18:10' },
        { id: 'u3', name: 'Carlos', surname: 'Méndez', email: 'carlos@filoelana.com', phone: '809-555-0103', roleId: 3, active: true, lastAccess: 'Hoy, 16:35' },
        { id: 'u4', name: 'Sofía', surname: 'Pérez', email: 'sofia@filoelana.com', phone: '809-555-0104', roleId: 2, active: true, lastAccess: 'Ayer, 14:20' },
        { id: 'u5', name: 'José', surname: 'Ramírez', email: 'jose@filoelana.com', phone: '809-555-0105', roleId: 3, active: false, lastAccess: '10 nov. 2026' }
    ];

    const movements = [
        { id: 1, variantId: 1, type: 'ENTRADA', quantity: 20, previous: 4, next: 24, reason: 'Reposición de mercancía', reference: 'COMP-001', user: 'Andrea Martínez', date: '2026-11-16T09:25:00' },
        { id: 2, variantId: 2, type: 'SALIDA', quantity: 4, previous: 10, next: 6, reason: 'Pedido FC-2026-0127', reference: 'FC-2026-0127', user: 'Carlos Méndez', date: '2026-11-16T10:10:00' },
        { id: 3, variantId: 7, type: 'AJUSTE', quantity: 2, previous: 5, next: 3, reason: 'Conteo físico', reference: 'INV-016', user: 'Laura Gómez', date: '2026-11-15T15:30:00' }
    ];

    const orders = [
        { id: 128, code: 'FC-2026-0128', userId: 'u-customer-1', method: 'ENVIO', status: 'PENDIENTE', subtotal: 2450, shipping: 150, total: 2600, recipient: 'María Rodríguez', phone: '809-555-0181', province: 'Santo Domingo', municipality: 'Distrito Nacional', sector: 'Piantini', street: 'Av. Abraham Lincoln', house: '105', reference: 'Frente al parque', date: '2026-11-16T11:10:00', items: [{ variantId: 1, name: 'Hilo Amigurumi Soft', color: 'Coral', presentation: '100 g', price: 185, qty: 10, subtotal: 1850 }, { variantId: 7, name: 'Kit Amigurumi Conejito', color: 'Natural', presentation: 'Kit', price: 600, qty: 1, subtotal: 600 }] },
        { id: 127, code: 'FC-2026-0127', userId: 'u-customer-2', method: 'RETIRO_LOCAL', status: 'EN_PREPARACION', subtotal: 1730, shipping: 0, total: 1730, recipient: 'Carolina Pérez', phone: '809-555-0182', province: 'Santiago', municipality: 'Santiago de los Caballeros', sector: 'Los Jardines', street: '', house: '', reference: 'Retiro en tienda', date: '2026-11-16T09:45:00', items: [{ variantId: 2, name: 'Hilo Amigurumi Soft', color: 'Azul cielo', presentation: '100 g', price: 185, qty: 6, subtotal: 1110 }, { variantId: 6, name: 'Agujas ergonómicas', color: 'Turquesa', presentation: '3.5 mm', price: 95, qty: 4, subtotal: 380 }, { variantId: 5, name: 'Lana Premium', color: 'Rosa viejo', presentation: '50 g', price: 240, qty: 1, subtotal: 240 }] },
        { id: 126, code: 'FC-2026-0126', userId: 'u-customer-3', method: 'ENVIO', status: 'CONFIRMADO', subtotal: 3200, shipping: 200, total: 3400, recipient: 'Laura Martínez', phone: '809-555-0183', province: 'La Vega', municipality: 'Concepción de La Vega', sector: 'Centro', street: 'Calle Duarte', house: '24', reference: 'Casa de dos niveles', date: '2026-11-15T16:20:00', items: [{ variantId: 4, name: 'Lana Premium', color: 'Azul cielo', presentation: '50 g', price: 240, qty: 10, subtotal: 2400 }, { variantId: 3, name: 'Hilo Amigurumi Soft', color: 'Marfil', presentation: '100 g', price: 200, qty: 4, subtotal: 800 }] }
    ];

    return {
        categories,
        products,
        roles,
        users,
        movements,
        orders,
        settings: {
            businessName: 'Filo e Lana',
            systemName: 'FiloConnect',
            email: 'hola@filoelana.com',
            currency: 'DOP',
            description: 'Distribuidora de hilos, lanas y materiales para tejido y manualidades.',
            defaultMin: 8,
            unit: 'Unidad',
            lowAlerts: true,
            preventNegative: true,
            history: true,
            maintenance: false,
            authRequired: true,
            activityLog: true,
            sessionMinutes: 30,
            compact: false
        },
        session: {
            userId: 'u1',
            roleId: 1
        }
    };
}

let state = loadState();
let activePage = 'dashboard';
let toastTimer = null;
let settingsTabId = 'general';

function loadState() {
    try {
        const raw = localStorage.getItem(STORE_KEY);

        if (raw) {
            const parsed = JSON.parse(raw);

            if (parsed && parsed.products && parsed.roles) {
                if (Array.isArray(parsed.products)) {
                    parsed.products.forEach(p => {
                        if (p && typeof p === 'object') delete p.slug;
                    });
                }

                return parsed;
            }
        }
    } catch (e) {
        console.warn('No se pudo leer almacenamiento local:', e);
    }

    return seedData();
}

function saveState() {
    try {
        localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {
        console.warn('No se pudo guardar en el navegador:', e);
        toast('No se pudo guardar en este navegador. Puedes exportar una copia de seguridad.');
    }
}

function escapeHtml(v = '') {
    return String(v).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

function money(v) {
    return new Intl.NumberFormat('es-DO', {
        style: 'currency',
        currency: state?.settings?.currency || 'DOP',
        maximumFractionDigits: 2
    }).format(Number(v) || 0);
}

function fmtDate(v) {
    const d = new Date(v);
    return isNaN(d) ? '—' : new Intl.DateTimeFormat('es-DO', {
        dateStyle: 'medium',
        timeStyle: 'short'
    }).format(d);
}

function dateLong() {
    return new Intl.DateTimeFormat('es-DO', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    }).format(new Date());
}

function initials(s) {
    return String(s || '').trim().split(/\s+/)
        .map(x => x[0]).join('').slice(0, 2).toUpperCase() || 'FL';
}

function currentRole() {
    return state.roles.find(r => r.id === Number(state.session.roleId)) || state.roles[0];
}

function currentUser() {
    return state.users.find(u => u.id === state.session.userId) || state.users[0];
}

// El administrador conserva acceso a todas las páginas nuevas.
function can(page) {
    const role = currentRole();

    if (!PAGE_NAMES[page] || !role) return false;

    if (Number(role.id) === 1) return true;

    return Array.isArray(role.permissions) &&
        role.permissions.includes(page);
}

function roleName(id) {
    return state.roles.find(r => r.id === Number(id))?.name || 'Sin rol';
}

function categoryName(id) {
    return state.categories.find(c => c.id === Number(id))?.name || 'Sin categoría';
}

function variantById(id) {
    for (const p of state.products) {
        const v = p.variants.find(x => x.id === Number(id));
        if (v) return { p, v };
    }

    return null;
}

function variantLabel(id) {
    const f = variantById(id);

    return f
        ? `${f.p.name} · ${f.v.color || 'Sin color'} · ${f.v.presentation || f.v.size || 'Sin presentación'}`
        : 'Variante eliminada';
}

function allVariants() {
    return state.products.flatMap(p =>
        p.variants.map(v => ({
            ...v,
            productId: p.id,
            productName: p.name,
            categoryId: p.categoryId,
            productActive: p.active
        }))
    );
}

function totalStock() {
    return allVariants()
        .filter(v => v.active && v.productActive)
        .reduce((a, v) => a + Number(v.stock), 0);
}

function lowVariants() {
    if (state.settings.lowAlerts === false) return [];

    return allVariants().filter(v =>
        v.active && v.productActive && v.stock <= v.minStock
    );
}

function updateHeader() {
    const u = currentUser();
    const r = currentRole();
    const n = u ? `${u.name} ${u.surname || ''}`.trim() : 'Usuario';

    ['topAvatar', 'sideAvatar'].forEach(id => {
        document.getElementById(id).textContent = initials(n);
    });

    document.getElementById('topName').textContent = n;
    document.getElementById('sideName').textContent = n;
    document.getElementById('topRole').textContent = r?.name || 'Sin rol';
    document.getElementById('sideRole').textContent = r?.name || 'Sin rol';

    const sim = document.getElementById('roleSimulator');

    sim.innerHTML = state.roles
        .filter(x => x.active)
        .map(x => `<option value="${x.id}">${escapeHtml(x.name)}</option>`)
        .join('');

    sim.value = String(r?.id || 1);

    document.getElementById('lowCount').textContent = lowVariants().length;
}

function showPage(page, updateHash = true) {
    if (!PAGE_NAMES[page]) return;

    if (!can(page)) {
        toast(`El rol ${currentRole().name} no tiene permiso para acceder a ${PAGE_NAMES[page].toLowerCase()}.`);
        return;
    }

    activePage = page;

    document.querySelectorAll('[data-page]').forEach(b => {
        b.classList.toggle('active', b.dataset.page === page);
        b.hidden = !can(b.dataset.page);
    });

    document.getElementById('crumb').textContent = PAGE_NAMES[page];
    document.getElementById('sidebar').classList.remove('open');

    renderPage();

    if (updateHash && location.hash !== `#${page}`) {
        try {
            history.replaceState(null, '', `#${page}`);
        } catch (e) {}
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function statusPill(status) {
    const map = {
        ACTIVO: 'green',
        INACTIVO: 'amber',
        PENDIENTE: 'amber',
        CONFIRMADO: 'blue',
        EN_PREPARACION: 'blue',
        LISTO_PARA_RETIRAR: 'green',
        ENVIADO: 'blue',
        ENTREGADO: 'green',
        CANCELADO: 'red',
        ENTRADA: 'green',
        SALIDA: 'red',
        AJUSTE: 'amber',
        SIN_STOCK: 'red',
        STOCK_BAJO: 'amber'
    };

    const label = ({
        SIN_STOCK: 'Sin stock',
        STOCK_BAJO: 'Stock bajo'
    })[status] || String(status || '')
        .replaceAll('_', ' ')
        .toLowerCase()
        .replace(/\b\w/g, x => x.toUpperCase());

    return `<span class="pill pill-${map[status] || 'blue'}">${escapeHtml(label)}</span>`;
}

function pageHead(eyebrow, title, subtitle, button = '') {
    return `<div class="page-head"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p class="subheading">${subtitle}</p></div>${button}</div>`;
}

function searchToolbar(id, placeholder, actions = '') {
    return `<div class="toolbar"><div class="search"><input id="${id}" type="search" placeholder="⌕  ${placeholder}" data-search="${id}"></div><div class="toolbar-actions">${actions}</div></div>`;
}

function colorHex(c) {
    const map = {
        'Coral': '#E58B82',
        'Azul cielo': '#A3CEE8',
        'Marfil': '#F4F0E8',
        'Rosa viejo': '#C98F9A',
        'Turquesa': '#62B7B0',
        'Natural': '#CDBA9C',
        'Digital': '#DDE7F0'
    };

    return map[c] || '#DDE7F0';
}

function orderStatuses() {
    return [
        'PENDIENTE',
        'CONFIRMADO',
        'EN_PREPARACION',
        'LISTO_PARA_RETIRAR',
        'ENVIADO',
        'ENTREGADO',
        'CANCELADO'
    ];
}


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

function statusPill(status){const map={ACTIVO:'green',INACTIVO:'amber',PENDIENTE:'amber',CONFIRMADO:'blue',EN_PREPARACION:'blue',LISTO_PARA_RETIRAR:'green',ENVIADO:'blue',ENTREGADO:'green',CANCELADO:'red',ENTRADA:'green',SALIDA:'red',AJUSTE:'amber',SIN_STOCK:'red',STOCK_BAJO:'amber'};const label=({SIN_STOCK:'Sin stock',STOCK_BAJO:'Stock bajo'})[status]||String(status||'').replaceAll('_',' ').toLowerCase().replace(/\b\w/g,x=>x.toUpperCase());return `<span class="pill pill-${map[status]||'blue'}">${escapeHtml(label)}</span>`}
function pageHead(eyebrow,title,subtitle,button=''){return `<div class="page-head"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p class="subheading">${subtitle}</p></div>${button}</div>`}
function searchToolbar(id,placeholder,actions=''){return `<div class="toolbar"><div class="search"><input id="${id}" type="search" placeholder="⌕  ${placeholder}" data-search="${id}"></div><div class="toolbar-actions">${actions}</div></div>`}
function colorHex(c){const found=(typeof COLOR_OPTIONS!=='undefined'?COLOR_OPTIONS:[]).find(([n])=>n===c);return found?found[1]:'#DDE7F0'}
function orderStatuses(){return ['PENDIENTE','CONFIRMADO','EN_PREPARACION','LISTO_PARA_RETIRAR','ENVIADO','ENTREGADO','CANCELADO']}
>>>>>>> 7fd71c14c2beca44b6beddf1f0546404d9a32c59
