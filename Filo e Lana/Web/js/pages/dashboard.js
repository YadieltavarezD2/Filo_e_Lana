<<<<<<< HEAD
<<<<<<< HEAD

function renderPage() {
    updateHeader();

    const root = document.getElementById('pageRoot');

    const renderers = {
        dashboard: renderDashboard,
        productos: renderProducts,
        categorias: renderCategories,
        inventario: renderInventory,
        movimientos: renderMovements,
        pedidos: renderOrders,
        reportes: renderReports,
        usuarios: renderUsers,
        roles: renderRoles,
        configuracion: renderSettings,
        backups: renderBackups
    };

    const renderer = renderers[activePage];

    if (typeof renderer !== 'function') {
        root.innerHTML = '<div class="empty">No se pudo cargar el contenido de esta página.</div>';
        return;
    }

    root.innerHTML = renderer();
}
=======
function renderPage(){updateHeader();const root=document.getElementById('pageRoot');const renderers={dashboard:renderDashboard,productos:renderProducts,categorias:renderCategories,inventario:renderInventory,movimientos:renderMovements,pedidos:renderOrders,reportes:renderReports,usuarios:renderClients,perfiles:renderProfiles,respaldos:()=>renderBackups()};root.innerHTML=renderers[activePage]();applyPermissions();}
>>>>>>> 7fd71c14c2beca44b6beddf1f0546404d9a32c59

=======
function renderPage(){updateHeader();const root=document.getElementById('pageRoot');const renderers={dashboard:renderDashboard,productos:renderProducts,categorias:renderCategories,inventario:renderInventory,movimientos:renderMovements,pedidos:renderOrders,reportes:renderReports,usuarios:renderClients,perfiles:renderProfiles,respaldos:()=>renderBackups()};root.innerHTML=renderers[activePage]();applyPermissions();}

>>>>>>> df1e2558f25b79c2a0acb4f517157cf51271f404
function renderDashboard(){const variants=allVariants().filter(v=>v.active&&v.productActive),low=lowVariants(),pending=state.orders.filter(o=>['PENDIENTE','CONFIRMADO','EN_PREPARACION','LISTO_PARA_RETIRAR'].includes(o.status)).length;const recent=state.movements.slice().sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,5);const recentOrders=state.orders.slice().sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,4);const cats=state.categories.filter(c=>c.active).map(c=>({name:c.name,qty:variants.filter(v=>String(v.categoryId)===String(c.id)).reduce((s,v)=>s+v.stock,0)})).sort((a,b)=>b.qty-a.qty).slice(0,5);const max=Math.max(1,...cats.map(c=>c.qty));return `${pageHead('Panel de control',`¡Hola, ${escapeHtml(currentUser()?.name||'equipo')}! <span style="color:var(--secondary)">✦</span>`,`Resumen actualizado de Filo e Lana · ${dateLong()}`,`<button class="btn btn-primary" data-page="inventario">Ver inventario ↗</button>`)}<div class="stats"><div class="stat-card"><div class="stat-top">Productos activos <span class="stat-icon">▦</span></div><div class="stat-value">${state.products.filter(p=>p.active).length}</div><div class="stat-note">Artículos en el catálogo</div></div><div class="stat-card"><div class="stat-top">Unidades disponibles <span class="stat-icon">▧</span></div><div class="stat-value">${totalStock()}</div><div class="stat-note">Suma de variantes activas</div></div><div class="stat-card"><div class="stat-top">Stock por reponer <span class="stat-icon">!</span></div><div class="stat-value">${low.length}</div><div class="stat-note">Variantes en mínimo o por debajo</div></div><div class="stat-card"><div class="stat-top">Pedidos por gestionar <span class="stat-icon">▣</span></div><div class="stat-value">${pending}</div><div class="stat-note">Pendientes, confirmados o en proceso</div></div></div><div class="dashboard-grid"><div class="panel"><div class="panel-head"><div><div class="panel-title">Existencias por categoría</div><div class="panel-sub">Unidades en variantes activas</div></div><button class="link-btn" data-page="inventario">Ver inventario →</button></div><div class="mini-bars">${cats.map(c=>`<div class="mini-bar-row"><span>${escapeHtml(c.name)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.round(c.qty/max*100)}%"></div></div><b>${c.qty}</b></div>`).join('')||'<div class="empty">No hay existencias registradas.</div>'}</div></div><div class="panel"><div class="panel-head"><div><div class="panel-title">Necesitan reposición</div><div class="panel-sub">Variantes que alcanzaron el stock mínimo</div></div><button class="link-btn" data-page="inventario">Revisar →</button></div>${low.slice(0,5).map(v=>`<div class="role-row"><div><strong>${escapeHtml(v.productName)}</strong><small>${escapeHtml([v.color,v.presentation,v.size].filter(Boolean).join(' · '))}</small></div><span class="pill ${v.stock===0?'pill-red':'pill-amber'}">${v.stock} / mín. ${v.minStock}</span></div>`).join('')||'<div class="empty">¡Todo bien! No hay variantes con stock bajo.</div>'}</div></div><div class="bottom-grid"><div class="panel"><div class="panel-head"><div><div class="panel-title">Movimientos recientes</div><div class="panel-sub">Últimas actualizaciones de existencias</div></div><button class="link-btn" data-page="movimientos">Ver historial →</button></div>${recent.map(m=>`<div class="role-row"><div><strong>${escapeHtml(variantLabel(m.variantId))}</strong><small>${escapeHtml(m.reason||'Sin motivo')} · ${fmtDate(m.date)}</small></div><div style="text-align:right">${statusPill(m.type)}<small style="display:block;color:var(--muted);margin-top:3px">${m.previous} → ${m.next}</small></div></div>`).join('')||'<div class="empty">Todavía no hay movimientos.</div>'}</div><div class="panel"><div class="panel-head"><div><div class="panel-title">Pedidos recientes</div><div class="panel-sub">Seguimiento de compras de la tienda</div></div><button class="link-btn" data-page="pedidos">Ver pedidos →</button></div>${recentOrders.map(o=>`<div class="role-row"><div><strong>${escapeHtml(o.code)}</strong><small>${escapeHtml(o.recipient)} · ${fmtDate(o.date)}</small></div><div style="text-align:right">${statusPill(o.status)}<small style="display:block;color:var(--muted);margin-top:3px">${money(o.total)}</small></div></div>`).join('')||'<div class="empty">No hay pedidos registrados.</div>'}</div></div>`}
