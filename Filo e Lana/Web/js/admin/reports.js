'use strict';
// =====================================================================
// Reportes del panel: se abren en una ventana aparte (pantalla completa),
// con datos recién leídos de la base de datos y descarga en PDF.
// =====================================================================

const REPORTS = {
  ventas:      { title: 'Reporte de ventas y pedidos',  icon: '▣', dated: true,  desc: 'Ingresos, pedidos por estado, productos más vendidos y detalle de pedidos.' },
  inventario:  { title: 'Reporte de inventario',        icon: '▧', dated: false, desc: 'Existencias, valor del inventario, stock bajo y agotados por categoría.' },
  movimientos: { title: 'Reporte de movimientos',       icon: '⇄', dated: true,  desc: 'Entradas, salidas y ajustes de inventario en el período.' },
  catalogo:    { title: 'Reporte de catálogo',          icon: '▦', dated: false, desc: 'Productos y variantes por categoría, con precios y estado.' },
  clientes:    { title: 'Reporte de clientes',          icon: '♙', dated: true,  desc: 'Clientes registrados, compras realizadas y mejores clientes.' }
};

const REPORT_PERIODS = [
  ['mes', 'Este mes'], ['mes_pasado', 'Mes pasado'], ['7d', 'Últimos 7 días'], ['30d', 'Últimos 30 días'],
  ['anio', 'Este año'], ['todo', 'Todo el historial'], ['custom', 'Personalizado']
];

let reportState = { key: null, period: 'mes', from: '', to: '' };

// ---------- utilidades ----------
const rpDay = d => d.toISOString().slice(0, 10);
const rpDateOnly = v => { const d = new Date(v); return isNaN(d) ? '—' : new Intl.DateTimeFormat('es-DO', { dateStyle: 'medium' }).format(d); };
const rpShort = v => { const d = new Date(v); return isNaN(d) ? '—' : new Intl.DateTimeFormat('es-DO', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }).format(d); };
const rpNum = n => new Intl.NumberFormat('es-DO').format(Number(n) || 0);
const rpPct = (a, b) => b ? `${((a / b) * 100).toFixed(1)}%` : '0%';
const rpStatus = s => String(s || '').replaceAll('_', ' ').toLowerCase().replace(/^\w/, c => c.toUpperCase());

function reportRange() {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth();
  const start = d => { d.setHours(0, 0, 0, 0); return d; };
  const end = d => { d.setHours(23, 59, 59, 999); return d; };
  switch (reportState.period) {
    case '7d': return { from: start(new Date(now - 6 * 864e5)), to: end(new Date()) };
    case '30d': return { from: start(new Date(now - 29 * 864e5)), to: end(new Date()) };
    case 'mes': return { from: new Date(y, m, 1), to: end(new Date(y, m + 1, 0)) };
    case 'mes_pasado': return { from: new Date(y, m - 1, 1), to: end(new Date(y, m, 0)) };
    case 'anio': return { from: new Date(y, 0, 1), to: end(new Date(y, 11, 31)) };
    case 'custom': {
      const f = reportState.from ? start(new Date(reportState.from + 'T00:00:00')) : null;
      const t = reportState.to ? end(new Date(reportState.to + 'T00:00:00')) : null;
      return { from: f, to: t };
    }
    default: return { from: null, to: null };
  }
}
function inRange(v, r) { const d = new Date(v); if (isNaN(d)) return false; return (!r.from || d >= r.from) && (!r.to || d <= r.to); }
function rangeLabel(r) {
  if (!r.from && !r.to) return 'Todo el historial';
  return `${r.from ? rpDateOnly(r.from) : 'Inicio'} — ${r.to ? rpDateOnly(r.to) : 'Hoy'}`;
}

function rpTable(headers, rows, opts = {}) {
  const align = opts.align || [];
  const th = headers.map((h, i) => `<th class="${align[i] === 'r' ? 'r' : ''}">${escapeHtml(h)}</th>`).join('');
  const body = rows.length
    ? rows.map(r => `<tr>${r.map((c, i) => `<td class="${align[i] === 'r' ? 'r' : ''}">${c}</td>`).join('')}</tr>`).join('')
    : `<tr><td colspan="${headers.length}" class="rp-empty">Sin registros para este período.</td></tr>`;
  const foot = opts.foot ? `<tfoot><tr>${opts.foot.map((c, i) => `<td class="${align[i] === 'r' ? 'r' : ''}">${c}</td>`).join('')}</tr></tfoot>` : '';
  return `<table class="rp-table"><thead><tr>${th}</tr></thead><tbody>${body}</tbody>${foot}</table>`;
}
const rpCards = items => `<div class="rp-cards">${items.map(([label, value, note]) => `<div class="rp-card"><small>${escapeHtml(label)}</small><strong>${value}</strong>${note ? `<em>${escapeHtml(note)}</em>` : ''}</div>`).join('')}</div>`;
const rpSection = (n, title, html, note = '') => `<section class="rp-section"><h2><span>${n}</span>${escapeHtml(title)}</h2>${note ? `<p class="rp-note">${escapeHtml(note)}</p>` : ''}${html}</section>`;
const rpBar = (label, value, max, text) => `<div class="rp-bar"><span>${escapeHtml(label)}</span><div><i style="width:${max ? Math.max(2, (value / max) * 100) : 0}%"></i></div><b>${text}</b></div>`;

// ---------- constructores de cada reporte ----------
function buildVentas(r) {
  const orders = state.orders.filter(o => inRange(o.date, r));
  const valid = orders.filter(o => o.status !== 'CANCELADO');
  const revenue = valid.reduce((a, o) => a + o.total, 0);
  const shipping = valid.reduce((a, o) => a + o.shipping, 0);
  const delivered = valid.filter(o => o.status === 'ENTREGADO');
  const cancelled = orders.length - valid.length;

  const byStatus = orderStatuses().map(s => {
    const list = orders.filter(o => o.status === s);
    return { s, n: list.length, t: list.reduce((a, o) => a + o.total, 0) };
  }).filter(x => x.n);
  const maxS = Math.max(0, ...byStatus.map(x => x.n));

  const prodMap = new Map();
  valid.forEach(o => o.items.forEach(i => {
    const k = [i.name, i.color, i.size, i.presentation].filter(Boolean).join(' · ');
    const cur = prodMap.get(k) || { qty: 0, total: 0 };
    cur.qty += i.qty; cur.total += i.subtotal; prodMap.set(k, cur);
  }));
  const top = [...prodMap.entries()].sort((a, b) => b[1].qty - a[1].qty).slice(0, 10);
  const units = [...prodMap.values()].reduce((a, x) => a + x.qty, 0);

  const envio = valid.filter(o => o.method === 'ENVIO').length;

  return rpCards([
    ['Ingresos del período', money(revenue), 'Excluye pedidos cancelados'],
    ['Pedidos', rpNum(orders.length), `${cancelled} cancelado(s)`],
    ['Ticket promedio', money(valid.length ? revenue / valid.length : 0), 'Por pedido válido'],
    ['Unidades vendidas', rpNum(units), `${delivered.length} pedido(s) entregado(s)`]
  ])
  + rpSection(1, 'Pedidos por estado',
      byStatus.map(x => rpBar(rpStatus(x.s), x.n, maxS, `${x.n} · ${money(x.t)}`)).join('') || '<p class="rp-empty">Sin pedidos en el período.</p>')
  + rpSection(2, 'Método de entrega', rpTable(['Método', 'Pedidos', '% del total', 'Costo de envío cobrado'], [
      ['Envío a domicilio', rpNum(envio), rpPct(envio, valid.length), money(shipping)],
      ['Retiro en local', rpNum(valid.length - envio), rpPct(valid.length - envio, valid.length), money(0)]
    ], { align: ['', 'r', 'r', 'r'] }))
  + rpSection(3, 'Productos más vendidos', rpTable(['#', 'Producto / variante', 'Unidades', 'Importe', '% de ventas'],
      top.map(([k, x], i) => [i + 1, escapeHtml(k), rpNum(x.qty), money(x.total), rpPct(x.total, revenue - shipping)]),
      { align: ['', '', 'r', 'r', 'r'] }), 'Top 10 por unidades, pedidos no cancelados.')
  + rpSection(4, 'Detalle de pedidos', rpTable(['Código', 'Fecha', 'Cliente', 'Entrega', 'Estado', 'Total'],
      orders.map(o => [escapeHtml(o.code), rpDateOnly(o.date), escapeHtml(o.recipient), o.method === 'ENVIO' ? 'Envío' : 'Retiro', rpStatus(o.status), money(o.total)]),
      { align: ['', '', '', '', '', 'r'], foot: ['', '', '', '', 'Total válido', money(revenue)] }));
}

function buildInventario() {
  const vars = allVariants().filter(v => v.active && v.productActive);
  const units = vars.reduce((a, v) => a + v.stock, 0);
  const value = vars.reduce((a, v) => a + v.stock * v.price, 0);
  const out = vars.filter(v => v.stock <= 0);
  const low = vars.filter(v => v.stock > 0 && v.stock <= v.minStock);

  const byCat = state.categories.map(c => {
    const list = vars.filter(v => String(v.categoryId) === String(c.id));
    return { c, n: list.length, u: list.reduce((a, v) => a + v.stock, 0), val: list.reduce((a, v) => a + v.stock * v.price, 0), low: list.filter(v => v.stock <= v.minStock).length };
  }).filter(x => x.n);
  const label = v => escapeHtml(`${v.productName} · ${v.color || '—'} · ${v.presentation || v.size || '—'}`);

  return rpCards([
    ['Valor del inventario', money(value), 'Stock × precio de venta'],
    ['Unidades disponibles', rpNum(units), `${vars.length} variante(s) activas`],
    ['Stock bajo', rpNum(low.length), `Mínimo: ${state.settings.defaultMin} unidades`],
    ['Agotados', rpNum(out.length), 'Sin existencias']
  ])
  + rpSection(1, 'Existencias por categoría', rpTable(['Categoría', 'Variantes', 'Unidades', 'Valor', 'En alerta'],
      byCat.map(x => [escapeHtml(x.c.name), rpNum(x.n), rpNum(x.u), money(x.val), rpNum(x.low)]),
      { align: ['', 'r', 'r', 'r', 'r'], foot: ['Total', rpNum(vars.length), rpNum(units), money(value), rpNum(low.length + out.length)] }))
  + rpSection(2, 'Productos que requieren reposición', rpTable(['Producto / variante', 'Stock', 'Mínimo', 'Estado'],
      [...out, ...low].sort((a, b) => a.stock - b.stock).map(v => [label(v), rpNum(v.stock), rpNum(v.minStock), v.stock <= 0 ? '<b class="rp-red">Agotado</b>' : '<b class="rp-amber">Stock bajo</b>']),
      { align: ['', 'r', 'r', ''] }))
  + rpSection(3, 'Inventario detallado', rpTable(['Producto', 'Categoría', 'Color', 'Presentación', 'Precio', 'Stock', 'Valor'],
      [...vars].sort((a, b) => a.productName.localeCompare(b.productName)).map(v => [escapeHtml(v.productName), escapeHtml(categoryName(v.categoryId)), escapeHtml(v.color || '—'), escapeHtml(v.presentation || v.size || '—'), money(v.price), rpNum(v.stock), money(v.stock * v.price)]),
      { align: ['', '', '', '', 'r', 'r', 'r'] }));
}

function buildMovimientos(r) {
  const movs = state.movements.filter(m => inRange(m.date, r));
  const sum = t => movs.filter(m => m.type === t);
  const entr = sum('ENTRADA'), sal = sum('SALIDA'), aj = sum('AJUSTE');
  const unitsIn = entr.reduce((a, m) => a + m.quantity, 0);
  const unitsOut = sal.reduce((a, m) => a + m.quantity, 0);
  const ajNet = aj.reduce((a, m) => a + (m.next - m.previous), 0);

  const byVar = new Map();
  movs.forEach(m => { const c = byVar.get(m.variantId) || { n: 0, net: 0 }; c.n++; c.net += m.next - m.previous; byVar.set(m.variantId, c); });
  const top = [...byVar.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 10);

  return rpCards([
    ['Movimientos', rpNum(movs.length), 'Total del período'],
    ['Unidades que entraron', rpNum(unitsIn), `${entr.length} entrada(s)`],
    ['Unidades que salieron', rpNum(unitsOut), `${sal.length} salida(s)`],
    ['Ajuste neto', (ajNet > 0 ? '+' : '') + rpNum(ajNet), `${aj.length} ajuste(s)`]
  ])
  + rpSection(1, 'Resumen por tipo', rpTable(['Tipo', 'Registros', 'Unidades', '% de movimientos'], [
      ['Entrada', rpNum(entr.length), '+' + rpNum(unitsIn), rpPct(entr.length, movs.length)],
      ['Salida', rpNum(sal.length), '−' + rpNum(unitsOut), rpPct(sal.length, movs.length)],
      ['Ajuste', rpNum(aj.length), (ajNet > 0 ? '+' : '') + rpNum(ajNet), rpPct(aj.length, movs.length)]
    ], { align: ['', 'r', 'r', 'r'] }))
  + rpSection(2, 'Variantes con más movimiento', rpTable(['Producto / variante', 'Movimientos', 'Variación neta'],
      top.map(([id, x]) => [escapeHtml(variantLabel(id)), rpNum(x.n), (x.net > 0 ? '+' : '') + rpNum(x.net)]), { align: ['', 'r', 'r'] }))
  + rpSection(3, 'Detalle de movimientos', rpTable(['Fecha', 'Tipo', 'Producto / variante', 'Cant.', 'Stock', 'Motivo', 'Usuario'],
      movs.map(m => [`<span class="nw">${rpShort(m.date)}</span>`, `<span class="nw">${rpStatus(m.type)}</span>`, escapeHtml(variantLabel(m.variantId)), rpNum(m.quantity), `${rpNum(m.previous)} → ${rpNum(m.next)}`, escapeHtml(m.reason || '—'), escapeHtml(m.user)]),
      { align: ['', '', '', 'r', 'r', '', ''] }));
}

function buildCatalogo() {
  const prods = state.products;
  const vars = prods.flatMap(p => p.variants);
  const prices = vars.filter(v => v.active).map(v => v.price);
  const sections = state.categories.map(c => {
    const list = prods.filter(p => String(p.categoryId) === String(c.id));
    if (!list.length) return '';
    const rows = list.flatMap(p => (p.variants.length ? p.variants : [null]).map((v, i) => [
      i === 0 ? `<b>${escapeHtml(p.name)}</b>${p.active ? '' : ' <span class="rp-amber">(inactivo)</span>'}` : '',
      escapeHtml(v?.color || '—'), escapeHtml(v?.size || '—'), escapeHtml(v?.presentation || '—'),
      v ? money(v.price) : '—', v ? rpNum(v.stock) : '0', v ? (v.active ? 'Activa' : 'Inactiva') : 'Sin variantes'
    ]));
    return `<h3 class="rp-sub">${escapeHtml(c.name)} <small>${list.length} producto(s)${c.active ? '' : ' · categoría inactiva'}</small></h3>` +
      rpTable(['Producto', 'Color', 'Tamaño', 'Presentación', 'Precio', 'Stock', 'Estado'], rows, { align: ['', '', '', '', 'r', 'r', ''] });
  }).join('');
  return rpCards([
    ['Productos', rpNum(prods.length), `${prods.filter(p => p.active).length} activo(s)`],
    ['Variantes', rpNum(vars.length), `${vars.filter(v => v.active).length} activa(s)`],
    ['Categorías', rpNum(state.categories.length), `${state.categories.filter(c => c.active).length} activa(s)`],
    ['Rango de precios', prices.length ? `${money(Math.min(...prices))} – ${money(Math.max(...prices))}` : '—', 'Variantes activas']
  ]) + rpSection(1, 'Productos por categoría', sections || '<p class="rp-empty">No hay productos registrados.</p>');
}

function buildClientes(r) {
  const newClients = state.clients.filter(c => inRange(c.createdAt, r));
  const orders = state.orders.filter(o => inRange(o.date, r) && o.status !== 'CANCELADO');
  const map = new Map();
  orders.forEach(o => { const c = map.get(o.userId) || { n: 0, t: 0, last: null }; c.n++; c.t += o.total; if (!c.last || new Date(o.date) > new Date(c.last)) c.last = o.date; map.set(o.userId, c); });
  const buyers = [...map.entries()].map(([id, x]) => ({ c: state.clients.find(c => c.id === id), ...x })).sort((a, b) => b.t - a.t);
  const revenue = orders.reduce((a, o) => a + o.total, 0);
  const byProv = new Map();
  state.clients.forEach(c => { const k = c.province || 'Sin provincia'; byProv.set(k, (byProv.get(k) || 0) + 1); });
  const prov = [...byProv.entries()].sort((a, b) => b[1] - a[1]);
  const maxP = Math.max(0, ...prov.map(x => x[1]));
  const name = c => c ? escapeHtml(`${c.name} ${c.surname}`.trim()) : '<i>Cliente no disponible</i>';

  return rpCards([
    ['Clientes registrados', rpNum(state.clients.length), `${state.clients.filter(c => c.active).length} activo(s)`],
    ['Nuevos en el período', rpNum(newClients.length), 'Registros en la tienda'],
    ['Clientes que compraron', rpNum(buyers.length), 'En el período'],
    ['Compra promedio por cliente', money(buyers.length ? revenue / buyers.length : 0), 'Pedidos no cancelados']
  ])
  + rpSection(1, 'Mejores clientes', rpTable(['#', 'Cliente', 'Teléfono', 'Pedidos', 'Total comprado', 'Última compra'],
      buyers.slice(0, 15).map((b, i) => [i + 1, name(b.c), escapeHtml(b.c?.phone || '—'), rpNum(b.n), money(b.t), rpDateOnly(b.last)]),
      { align: ['', '', '', 'r', 'r', ''] }))
  + rpSection(2, 'Clientes por provincia', prov.map(([k, n]) => rpBar(k, n, maxP, `${n} · ${rpPct(n, state.clients.length)}`)).join('') || '<p class="rp-empty">Sin clientes.</p>')
  + rpSection(3, 'Clientes nuevos del período', rpTable(['Cliente', 'Teléfono', 'Ubicación', 'Registrado', 'Estado'],
      newClients.map(c => [name(c), escapeHtml(c.phone || '—'), escapeHtml([c.sector, c.municipality, c.province].filter(Boolean).join(', ') || '—'), rpDateOnly(c.createdAt), c.active ? 'Activo' : 'Inactivo'])));
}

const REPORT_BUILDERS = { ventas: buildVentas, inventario: buildInventario, movimientos: buildMovimientos, catalogo: buildCatalogo, clientes: buildClientes };

// ---------- ventana del reporte ----------
function reportSheet(key) {
  const def = REPORTS[key], r = def.dated ? reportRange() : { from: null, to: null };
  const s = state.settings, u = currentUser();
  return `<div class="rp-sheet" id="rpSheet">
    <header class="rp-head">
      <div class="rp-brand"><div class="rp-logo">${escapeHtml(((w=>w.length>1?w[0][0]+w[w.length-1][0]:(w[0]||"FL").slice(0,2))(String(s.businessName||"").trim().split(/\s+/))).toUpperCase())}</div><div><strong>${escapeHtml(s.businessName)}</strong><small>${escapeHtml(s.systemName)}${s.email ? ' · ' + escapeHtml(s.email) : ''}</small></div></div>
      <div class="rp-meta"><span>Generado</span><b>${fmtDate(new Date())}</b><span>Por</span><b>${escapeHtml(u?.name || state.session.email || '—')}</b></div>
    </header>
    <div class="rp-titlebar"><h1>${escapeHtml(def.title)}</h1><p>${def.dated ? 'Período: <b>' + escapeHtml(rangeLabel(r)) + '</b>' : 'Corte al <b>' + rpDateOnly(new Date()) + '</b>'}</p></div>
    ${REPORT_BUILDERS[key](r)}
    <footer class="rp-foot">Documento generado automáticamente por ${escapeHtml(s.systemName)} con datos de la base de datos. ${escapeHtml(s.businessName)} · ${new Date().getFullYear()}</footer>
  </div>`;
}

function reportToolbar(key) {
  const def = REPORTS[key];
  const period = def.dated ? `<label>Período <select id="rpPeriod">${REPORT_PERIODS.map(([v, l]) => `<option value="${v}" ${reportState.period === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <span id="rpCustom" style="display:${reportState.period === 'custom' ? 'inline-flex' : 'none'};gap:6px;align-items:center"><input type="date" id="rpFrom" value="${reportState.from}"> a <input type="date" id="rpTo" value="${reportState.to}"></span>` : '';
  return `<div class="rp-toolbar"><div class="rp-tl"><b>${def.icon} ${escapeHtml(def.title)}</b>${period}</div>
    <div class="rp-tr"><button class="btn btn-light btn-sm" data-rp="refresh">↻ Actualizar datos</button><button class="btn btn-light btn-sm" data-rp="print">⎙ Imprimir</button><button class="btn btn-primary btn-sm" data-rp="pdf">⇩ Descargar PDF</button><button class="btn btn-light btn-sm" data-rp="close" aria-label="Cerrar">✕ Cerrar</button></div></div>`;
}

function renderReportView() {
  const box = document.getElementById('rpOverlay'); if (!box) return;
  box.innerHTML = reportToolbar(reportState.key) + `<div class="rp-scroll">${reportSheet(reportState.key)}</div>`;
}

async function openReport(key) {
  if (!REPORTS[key]) return;
  injectReportStyles();
  reportState.key = key;
  let box = document.getElementById('rpOverlay');
  if (!box) {
    box = document.createElement('div'); box.id = 'rpOverlay'; box.className = 'rp-overlay';
    document.body.appendChild(box);
    box.addEventListener('click', onReportClick);
    box.addEventListener('change', onReportChange);
  }
  box.innerHTML = '<div class="rp-loading">Leyendo datos de la base de datos…</div>';
  document.body.classList.add('rp-open');
  try { await refreshAll(); } catch (e) { toast('No se pudieron actualizar los datos: ' + e.message); }
  renderReportView();
}

function closeReport() { document.getElementById('rpOverlay')?.remove(); document.body.classList.remove('rp-open'); }

async function onReportClick(e) {
  const b = e.target.closest('[data-rp]'); if (!b) return;
  const a = b.dataset.rp;
  if (a === 'close') return closeReport();
  if (a === 'print') return window.print();
  if (a === 'refresh') { b.disabled = true; try { await refreshAll(); renderReportView(); toast('Datos actualizados.'); } catch (err) { toast(err.message); b.disabled = false; } return; }
  if (a === 'pdf') return downloadReportPdf(b);
}

function onReportChange(e) {
  if (e.target.id === 'rpPeriod') {
    reportState.period = e.target.value;
    if (reportState.period === 'custom' && !reportState.from) { const d = new Date(); reportState.to = rpDay(d); d.setDate(1); reportState.from = rpDay(d); }
    renderReportView();
  }
  if (e.target.id === 'rpFrom' || e.target.id === 'rpTo') {
    reportState[e.target.id === 'rpFrom' ? 'from' : 'to'] = e.target.value;
    if (reportState.from && reportState.to && reportState.from > reportState.to) { toast('La fecha inicial no puede ser mayor que la final.'); return; }
    renderReportView();
  }
}

// ---------- PDF ----------
function loadHtml2Pdf() {
  if (window.html2pdf) return Promise.resolve(window.html2pdf);
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.1/dist/html2pdf.bundle.min.js';
    s.onload = () => resolve(window.html2pdf);
    s.onerror = () => reject(new Error('No se pudo cargar el generador de PDF.'));
    document.head.appendChild(s);
  });
}

async function downloadReportPdf(btn) {
  const sheet = document.getElementById('rpSheet'); if (!sheet) return;
  const label = btn.textContent; btn.disabled = true; btn.textContent = 'Generando PDF…';
  const name = `${reportState.key}_${REPORTS[reportState.key].dated ? reportState.period + '_' : ''}${rpDay(new Date())}.pdf`;
  try {
    const html2pdf = await loadHtml2Pdf();
    sheet.classList.add('rp-pdf');
    await html2pdf().set({
      margin: [10, 10, 14, 10], filename: name,
      image: { type: 'jpeg', quality: 0.96 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'], avoid: ['tr', '.rp-card', '.rp-bar', 'h2', 'h3'] }
    }).from(sheet).toPdf().get('pdf').then(pdf => {
      const n = pdf.internal.getNumberOfPages(), w = pdf.internal.pageSize.getWidth(), h = pdf.internal.pageSize.getHeight();
      for (let i = 1; i <= n; i++) {
        pdf.setPage(i); pdf.setFontSize(8); pdf.setTextColor(130);
        pdf.text(`${state.settings.businessName} · ${REPORTS[reportState.key].title}`, 10, h - 6);
        pdf.text(`Página ${i} de ${n}`, w - 10, h - 6, { align: 'right' });
      }
    }).save();
    toast('PDF descargado.');
  } catch (e) {
    console.error(e);
    toast('No se pudo generar el PDF directo. Se abrirá la impresión: elige "Guardar como PDF".');
    window.print();
  } finally {
    sheet.classList.remove('rp-pdf'); btn.disabled = false; btn.textContent = label;
  }
}

// ---------- estilos del reporte (se inyectan una sola vez) ----------
function injectReportStyles() {
  if (document.getElementById('rpStyles')) return;
  const css = `
  .rp-open{overflow:hidden}
  .rp-overlay{position:fixed;inset:0;z-index:2000;background:#E9EEF3;display:flex;flex-direction:column}
  .rp-loading{margin:auto;font:600 14px var(--font-sans,system-ui);color:#5B83A8}
  .rp-toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 20px;background:#fff;border-bottom:1px solid #DCE4EC;box-shadow:0 2px 8px rgba(30,50,70,.06)}
  .rp-tl,.rp-tr{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
  .rp-tl b{font-size:14px;color:#23395D}
  .rp-tl label{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#55606B}
  .rp-tl select,.rp-tl input{padding:6px 8px;border:1px solid #CBD6E0;border-radius:8px;font:inherit;font-size:12px}
  .rp-scroll{flex:1;overflow:auto;padding:28px 16px}
  .rp-sheet{background:#fff;width:210mm;max-width:100%;min-height:297mm;margin:0 auto;padding:16mm 14mm;box-shadow:0 6px 24px rgba(30,50,70,.12);color:#1F2A36;font:11px/1.45 var(--font-sans,'Plus Jakarta Sans',system-ui,sans-serif);box-sizing:border-box}
  .rp-sheet.rp-pdf{box-shadow:none;min-height:0;padding:0;width:190mm}
  .rp-head{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #5B83A8;padding-bottom:12px}
  .rp-brand{display:flex;gap:10px;align-items:center}
  .rp-logo{width:40px;height:40px;border-radius:10px;background:#5B83A8;color:#fff;display:grid;place-items:center;font-weight:800;font-size:15px}
  .rp-brand strong{display:block;font:700 16px var(--font-serif,'Playfair Display',serif);color:#23395D}
  .rp-brand small{color:#6B7783}
  .rp-meta{display:grid;grid-template-columns:auto auto;gap:2px 8px;text-align:right;font-size:10px;color:#6B7783}
  .rp-meta b{color:#1F2A36}
  .rp-titlebar{margin:16px 0 14px}
  .rp-titlebar h1{font:700 21px var(--font-serif,'Playfair Display',serif);color:#23395D;margin:0 0 3px}
  .rp-titlebar p{margin:0;color:#55606B}
  .rp-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:6px}
  .rp-card{border:1px solid #DCE4EC;border-radius:10px;padding:9px 10px;background:#F7FAFC}
  .rp-card small{display:block;font-size:9px;text-transform:uppercase;letter-spacing:.04em;color:#6B7783;font-weight:700}
  .rp-card strong{display:block;font-size:15px;color:#23395D;margin:3px 0 1px}
  .rp-card em{font-style:normal;font-size:9px;color:#8A949E}
  .rp-section{margin-top:16px}
  .rp-section h2{display:flex;align-items:center;gap:8px;font-size:13px;color:#23395D;margin:0 0 8px;padding-bottom:5px;border-bottom:1px solid #DCE4EC}
  .rp-section h2 span{width:20px;height:20px;border-radius:50%;background:#A3CEE8;color:#23395D;display:grid;place-items:center;font-size:10px}
  .rp-note{margin:-3px 0 7px;color:#8A949E;font-size:10px}
  .rp-sub{font-size:12px;color:#23395D;margin:12px 0 5px}.rp-sub small{color:#8A949E;font-weight:500}
  .rp-sheet{overflow:hidden}
  .rp-sheet .rp-table{width:100%!important;max-width:100%;border-collapse:collapse;font-size:10px!important;table-layout:auto;margin:0}
  .rp-sheet .rp-table th,.rp-sheet .rp-table td{white-space:normal!important;word-break:normal;overflow-wrap:break-word;font-size:10px!important;line-height:1.35;text-transform:none;letter-spacing:0}
  .rp-table th{background:#23395D;color:#fff;text-align:left;padding:6px 7px;font-weight:700}
  .rp-table td{padding:5px 7px;border-bottom:1px solid #E6ECF1;vertical-align:top}
  .rp-table tbody tr:nth-child(even) td{background:#F7FAFC}
  .rp-table tfoot td{font-weight:800;border-top:2px solid #23395D;background:#EEF4F9}
  .rp-sheet .rp-table .r{text-align:right;white-space:nowrap!important;word-break:normal;overflow-wrap:normal}
  .rp-sheet .rp-table .nw{white-space:nowrap!important}
  .rp-table tr{page-break-inside:avoid}
  .rp-empty{text-align:center;color:#8A949E;padding:12px!important}
  .rp-bar{display:grid;grid-template-columns:150px 1fr 140px;gap:10px;align-items:center;margin:5px 0}
  .rp-bar div{height:9px;background:#EEF2F6;border-radius:9px;overflow:hidden}
  .rp-bar i{display:block;height:100%;background:linear-gradient(90deg,#5B83A8,#A3CEE8);border-radius:9px}
  .rp-bar b{text-align:right;font-size:10px}
  .rp-red{color:#C23B3B}.rp-amber{color:#B7791F}
  .rp-foot{margin-top:22px;padding-top:8px;border-top:1px solid #DCE4EC;color:#8A949E;font-size:9px;text-align:center}
  .rp-launch{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}
  .rp-launch .panel{display:flex;flex-direction:column;gap:8px}
  .rp-launch .rp-ico{width:38px;height:38px;border-radius:10px;background:#EEF4F9;color:#5B83A8;display:grid;place-items:center;font-size:18px}
  .rp-launch .rp-actions{display:flex;gap:8px;margin-top:auto;flex-wrap:wrap}
  @media (max-width:760px){.rp-cards{grid-template-columns:repeat(2,1fr)}.rp-bar{grid-template-columns:100px 1fr 90px}.rp-sheet{padding:18px}}
  @media print{
    body.rp-open>*:not(#rpOverlay){display:none!important}
    .rp-overlay{position:static;background:#fff}.rp-toolbar{display:none!important}.rp-scroll{padding:0;overflow:visible}
    .rp-sheet{box-shadow:none;width:auto;min-height:0;padding:0}
    @page{size:A4;margin:12mm}
  }`;
  const st = document.createElement('style'); st.id = 'rpStyles'; st.textContent = css; document.head.appendChild(st);
}

document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('rpOverlay')) closeReport(); });
