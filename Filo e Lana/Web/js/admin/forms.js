function modalOpen(title,html,wide=false){document.getElementById('modalTitle').textContent=title;const content=document.getElementById('modalContent');content.innerHTML=html;const form=content.querySelector('#entityForm');if(form){form.addEventListener('submit',e=>{e.preventDefault();saveForm(form);});if(['product','variant'].includes(form.dataset.form)){applyCategoryProfile(form);form.addEventListener('change',e=>{if(['f-categoryId','f-productId'].includes(e.target.id)){if(e.target.id==='f-productId'&&!form.querySelector('[name="id"]').value){const b=variantBase(e.target.value);if(b){form.querySelector('#f-size').value=b.size;form.querySelector('#f-presentation').value=b.presentation;form.querySelector('#f-price').value=b.price;}}applyCategoryProfile(form);}});}}document.getElementById('modalBox').classList.toggle('wide',wide);document.getElementById('modalBackdrop').classList.add('open');}
function modalClose(){document.getElementById('modalBackdrop').classList.remove('open');document.getElementById('modalContent').innerHTML='';}
function field(label,name,value='',type='text',extra=''){return `<div class="field"><label for="f-${name}">${label}</label><input id="f-${name}" name="${name}" type="${type}" value="${escapeHtml(value)}" ${extra}></div>`}
function selectField(label,name,options,value){return `<div class="field"><label for="f-${name}">${label}</label><select id="f-${name}" name="${name}">${options.map(o=>`<option value="${escapeHtml(o.value)}" ${String(o.value)===String(value)?'selected':''}>${escapeHtml(o.label)}</option>`).join('')}</select></div>`}

const COLOR_OPTIONS=[['Blanco','#FFFFFF'],['Marfil','#FFF8E7'],['Crema','#F5E6C8'],['Beige','#D9C3A5'],['Arena','#C2A783'],['Gris claro','#D9DDE2'],['Gris','#9299A1'],['Gris oscuro','#555B63'],['Negro','#222222'],['Rojo','#D94343'],['Coral','#F08078'],['Rosa','#F3A6B8'],['Rosa viejo','#C98791'],['Fucsia','#D63384'],['Vino','#7D263A'],['Naranja','#F28C28'],['Mostaza','#D6A52A'],['Amarillo','#F4D35E'],['Verde menta','#A8DCC5'],['Verde claro','#8BCF9B'],['Verde','#369B65'],['Verde oscuro','#236247'],['Oliva','#8A8B42'],['Turquesa','#40B7B0'],['Aqua','#8EDDD7'],['Azul cielo','#87CEEB'],['Azul','#3979C6'],['Azul rey','#244FA5'],['Azul marino','#23395D'],['Lila','#B9A0D8'],['Lavanda','#D6C7F0'],['Morado','#8054A6'],['Marrón','#8B5E3C'],['Chocolate','#593A2B'],['Natural','#CDBB9A'],['Multicolor','#B58ACB']];
// ---------- Campos según el tipo de producto (por nombre de categoría) ----------
const CATEGORY_PROFILES=[
  {match:/patr[oó]n/i,hide:['color','size','presentation'],fixed:{presentation:'Patrón'},link:true,
   labels:{imageFile:'Foto del resultado',description:'Descripción del patrón',fichaTecnica:'Enlace del patrón'},
   placeholders:{description:'Qué se obtiene, nivel de dificultad, materiales y medidas…',fichaTecnica:'https://…'}},
  {match:/hilo|lana/i,labels:{presentation:'Peso / presentación'},placeholders:{presentation:'50 g'},
   ficha:'Composición: \nLongitud y peso: \nAgujas para crochet: \nAgujas para tricot: '},
  {match:/herramient|aguja/i,labels:{size:'Medida / calibre',color:'Color (opcional)'},placeholders:{size:'3.5 mm',presentation:'Unidad o set'},
   ficha:'Material: \nMedida / calibre: \nUso recomendado: '},
  {match:/kit|amigurumi/i,labels:{size:'Tamaño final'},placeholders:{size:'20 cm',presentation:'Kit'},
   ficha:'Contenido del kit: \nNivel de dificultad: \nTamaño final: \nIncluye patrón: Sí'},
  {match:/accesori/i,labels:{size:'Medida',color:'Color (opcional)'},placeholders:{size:'2 cm',presentation:'Unidad o paquete'},
   ficha:'Material: \nMedidas: \nContenido: '}
];
const PROFILE_FICHAS=CATEGORY_PROFILES.map(p=>p.ficha).filter(Boolean);
function categoryProfile(catId){const n=categoryName(catId);return CATEGORY_PROFILES.find(p=>p.match.test(n))||{};}

function applyCategoryProfile(form){
  let catId=form.querySelector('#f-categoryId')?.value;
  if(catId===undefined){const pid=form.querySelector('#f-productId')?.value;catId=state.products.find(p=>String(p.id)===String(pid))?.categoryId;}
  const prof=categoryProfile(catId);
  ['color','size','presentation','fichaTecnica','description','imageFile'].forEach(k=>{
    const input=form.querySelector('#f-'+k);if(!input)return;
    const wrap=input.closest('.field'),label=wrap?.querySelector(`label[for="f-${k}"]`);
    if(label){if(label.dataset.base===undefined)label.dataset.base=label.textContent;label.textContent=prof.labels?.[k]||label.dataset.base;}
    if('placeholder' in input&&input.tagName!=='SELECT'){if(input.dataset.basePh===undefined)input.dataset.basePh=input.placeholder||'';input.placeholder=prof.placeholders?.[k]||input.dataset.basePh;}
    const hidden=(prof.hide||[]).includes(k);
    if(wrap)wrap.style.display=hidden?'none':'';
    if(hidden&&input.type!=='file')input.value=prof.fixed?.[k]??'';
    else if(!hidden&&input.dataset.wasFixed&&input.value===input.dataset.wasFixed)input.value='';
    if(hidden&&prof.fixed?.[k])input.dataset.wasFixed=prof.fixed[k];
  });
  const ficha=form.querySelector('#f-fichaTecnica');
  if(ficha){
    if(prof.ficha&&(!ficha.value.trim()||PROFILE_FICHAS.includes(ficha.value)))ficha.value=prof.ficha;
    else if(!prof.ficha&&PROFILE_FICHAS.includes(ficha.value))ficha.value='';
    ficha.rows=prof.link?1:4;
  }
  const varHeader=[...form.querySelectorAll('.field.full label')].find(l=>/Variante/.test(l.textContent));
  if(varHeader)varHeader.closest('.field').style.display=(prof.hide||[]).includes('color')&&(prof.hide||[]).includes('size')?'none':'';
}

function colorField(value=''){const legacy=value&&!COLOR_OPTIONS.some(([n])=>n===value)?`<option value="${escapeHtml(value)}" selected>${escapeHtml(value)} (actual)</option>`:'';return `<div class="field"><label for="f-color">Color</label><select id="f-color" name="color"><option value="">Sin color</option>${legacy}${COLOR_OPTIONS.map(([n])=>`<option value="${n}" ${n===value?'selected':''}>${n}</option>`).join('')}</select></div>`}
function productImage(image){const v=String(image||'');if(/^(https?:\/\/|data:image\/|\/|\.\.?\/)/i.test(v))return `<img src="${escapeHtml(v)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">`;return escapeHtml(v||'🧶')}
function formActions(cancel='Cancelar',save='Guardar'){return `<div class="modal-actions"><button type="button" class="btn btn-light" data-action="close-modal">${cancel}</button><button type="submit" class="btn btn-primary">${save}</button></div>`}

function openProfileForm(id=null){
  const u=state.profiles.find(x=>x.id===id);
  const roles=state.roles.filter(r=>r.active||String(r.id)===String(u?.roleId)).map(r=>({value:r.id,label:r.name}));
  if(!roles.length){toast('No hay roles disponibles.');return}
  const createFields=u?'':`${field('Correo de acceso','email','','email','required autocomplete="off"')}${field('Contraseña temporal','password','','password','required minlength="8" autocomplete="new-password"')}`;
  modalOpen(u?'Editar perfil administrativo':'Nuevo perfil administrativo',`<form id="entityForm" data-form="profile"><div class="form-grid">${field('Nombre a mostrar','name',u?.name||'','text','required')}${selectField('Rol asignado','roleId',roles,u?.roleId??roles[0].value)}${createFields}${u?selectField('Estado','active',[{value:'true',label:'Activo'},{value:'false',label:'Inactivo'}],String(u.active)):''}</div>${u?'':'<div class="hint">Se crea la cuenta de acceso y su perfil con el rol seleccionado.</div>'}<input type="hidden" name="id" value="${escapeHtml(u?.id||'')}">${formActions('Cancelar',u?'Guardar cambios':'Crear perfil')}</form>`)
}

function clientAddress(c){return [c.street,c.house,c.sector,c.municipality,c.province].filter(Boolean).join(', ')}

function clientDetail(id){
  const c=state.clients.find(x=>x.id===id);if(!c)return;
  const orders=state.orders.filter(o=>o.userId===c.id);
  modalOpen(`${c.name} ${c.surname}`.trim(),`<div class="detail-grid"><div class="detail-item"><small>Teléfono</small><strong>${escapeHtml(c.phone||'—')}</strong></div><div class="detail-item"><small>Registrado</small><strong>${fmtDate(c.createdAt)}</strong></div><div class="detail-item" style="grid-column:1/-1"><small>Dirección</small><strong>${escapeHtml(clientAddress(c)||'Sin dirección')}</strong></div><div class="detail-item" style="grid-column:1/-1"><small>Referencia</small><strong>${escapeHtml(c.reference||'—')}</strong></div></div><h3 style="font:600 17px var(--font-serif);margin:20px 0 8px">Pedidos (${orders.length})</h3><div class="table-wrap"><table><thead><tr><th>Código</th><th>Fecha</th><th>Total</th><th>Estado</th></tr></thead><tbody>${orders.map(o=>`<tr><td>${escapeHtml(o.code)}</td><td>${fmtDate(o.date)}</td><td>${money(o.total)}</td><td>${statusPill(o.status)}</td></tr>`).join('')||'<tr><td colspan="4"><div class="empty">Sin pedidos.</div></td></tr>'}</tbody></table></div><div class="modal-actions"><button class="btn btn-light" data-action="close-modal">Cerrar</button><button class="btn btn-primary" data-action="edit-client" data-id="${escapeHtml(c.id)}">Editar</button></div>`,true)
}

function openClientForm(id){
  const c=state.clients.find(x=>x.id===id);if(!c)return;
  modalOpen('Editar cliente',`<form id="entityForm" data-form="client"><div class="form-grid">${field('Nombre','name',c.name,'text','required')}${field('Apellido','surname',c.surname)}${field('Teléfono','phone',c.phone,'tel')}${selectField('Estado','active',[{value:'true',label:'Activo'},{value:'false',label:'Inactivo'}],String(c.active))}${field('Provincia','province',c.province)}${field('Municipio','municipality',c.municipality)}${field('Sector','sector',c.sector)}${field('Calle','street',c.street)}${field('Número de casa','house',c.house)}<div class="field full"><label for="f-reference">Referencia</label><textarea id="f-reference" name="reference">${escapeHtml(c.reference)}</textarea></div></div><input type="hidden" name="id" value="${escapeHtml(c.id)}">${formActions('Cancelar','Guardar cambios')}</form>`,true)
}

function openCategoryForm(id=null){const c=state.categories.find(x=>String(x.id)===String(id));modalOpen(c?'Editar categoría':'Nueva categoría',`<form id="entityForm" data-form="category"><div class="form-grid">${field('Nombre de categoría','name',c?.name||'','text','required')}${selectField('Estado','active',[{value:'true',label:'Activa'},{value:'false',label:'Inactiva'}],String(c?.active??true))}<div class="field full"><label for="f-description">Descripción</label><textarea id="f-description" name="description">${escapeHtml(c?.description||'')}</textarea></div></div><input type="hidden" name="id" value="${c?.id||''}">${formActions('Cancelar',c?'Guardar cambios':'Crear categoría')}</form>`)}

function openProductForm(id=null){
  const p=state.products.find(x=>String(x.id)===String(id));const v=p?.variants[0];
  const cats=state.categories.filter(c=>c.active||String(c.id)===String(p?.categoryId)).map(c=>({value:c.id,label:c.name}));
  if(!cats.length){toast('Primero crea una categoría activa.');return}
  const hasImg=/^https?:\/\//i.test(p?.image||'');
  const imageBlock=`<div class="field full"><label for="f-imageFile">Fotografía del producto</label><input id="f-imageFile" name="imageFile" type="file" accept="image/jpeg,image/png,image/webp,image/gif"><img id="imagePreview" src="${hasImg?escapeHtml(p.image):''}" alt="Vista previa" ${hasImg?'':'hidden'} style="margin-top:8px;max-width:160px;max-height:160px;object-fit:cover;border-radius:10px;border:1px solid var(--border)">${hasImg?'<label style="display:flex;gap:6px;align-items:center;margin-top:6px;font-weight:500"><input type="checkbox" name="removeImage"> Quitar imagen actual</label>':''}<div class="hint" style="margin-top:6px">La imagen se sube al almacenamiento y la URL se genera automáticamente. Máx. 5 MB.</div></div>`;
  modalOpen(p?'Editar producto':'Nuevo producto',`<form id="entityForm" data-form="product"><div class="form-grid">${field('Nombre del producto','name',p?.name||'','text','required')}${selectField('Categoría','categoryId',cats,p?.categoryId??cats[0].value)}<div class="field full"><label for="f-description">Descripción</label><textarea id="f-description" name="description">${escapeHtml(p?.description||'')}</textarea></div><div class="field full"><label for="f-fichaTecnica">Ficha técnica</label><textarea id="f-fichaTecnica" name="fichaTecnica">${escapeHtml(p?.fichaTecnica||'')}</textarea></div>${imageBlock}${selectField('Estado','active',[{value:'true',label:'Activo'},{value:'false',label:'Inactivo'}],String(p?.active??true))}<div class="field full"><label style="color:var(--primary)">${p?'Variante principal (las demás se editan desde “Variantes”)':'Variante inicial'}</label></div>${colorField(v?.color||'')}${field('Tamaño','size',v?.size||'')}${field('Presentación','presentation',v?.presentation??'100 g')}${field('Precio (RD$)','price',v?.price??0,'number','min="0" step="0.01" required')}${field(p?'Stock actual':'Stock inicial','stock',v?.stock??0,'number','min="0" step="1" required')}</div>${p?.variants.length>1?`<div class="hint">Este producto tiene ${p.variants.length} variantes.</div>`:''}<input type="hidden" name="id" value="${p?.id||''}"><input type="hidden" name="variantId" value="${v?.id||''}">${formActions('Cancelar',p?'Guardar cambios':'Crear producto')}</form>`,true)
}

// Para una variante nueva, toma los datos de la última variante del producto (menos color y stock).
function variantBase(productId){const p=state.products.find(x=>String(x.id)===String(productId));const b=p?.variants[p.variants.length-1];return b?{size:b.size,presentation:b.presentation,price:b.price,color:'',stock:0,active:true}:null}

function openVariantForm(id=null,productId=null){const found=id?variantById(id):null;const p=found?.p;const sel=p?.id||productId;const v=found?.v||variantBase(sel);const prods=state.products.filter(x=>x.active||String(x.id)===String(sel)).map(x=>({value:x.id,label:x.name}));if(!prods.length){toast('Primero debes registrar un producto.');return}modalOpen(found?'Editar variante':'Nueva variante',`<form id="entityForm" data-form="variant"><div class="form-grid">${selectField('Producto','productId',prods,sel||prods[0].value)}${colorField(v?.color||'')}${field('Tamaño','size',v?.size||'')}${field('Presentación','presentation',v?.presentation??'Unidad')}${field('Precio (RD$)','price',v?.price??0,'number','min="0" step="0.01" required')}${field('Stock','stock',v?.stock??0,'number','min="0" step="1" required')}${selectField('Estado','active',[{value:'true',label:'Activa'},{value:'false',label:'Inactiva'}],String(v?.active??true))}</div><div class="hint">Si cambias el stock se registra automáticamente un movimiento de AJUSTE.</div><input type="hidden" name="id" value="${found?.v.id||''}">${formActions('Cancelar',found?'Guardar cambios':'Crear variante')}${found?'':'<div class="hint">Se copiaron tamaño, presentación y precio de la variante anterior. Solo elige el color y el stock.</div>'}</form>`)}

function openRoleForm(id=null){const r=state.roles.find(x=>String(x.id)===String(id));modalOpen(r?'Editar rol y permisos':'Crear rol',`<form id="entityForm" data-form="role"><div class="form-grid">${field('Nombre del rol','name',r?.name||'','text',`required ${r?.fixed?'readonly':''}`)}<div class="field"><label for="f-description">Descripción</label><input id="f-description" name="description" value="${escapeHtml(r?.description||'')}"></div></div><p style="font-size:11px;font-weight:800;margin:17px 0 8px">Permisos de acceso a los módulos</p><div class="permission-list">${ALL_PAGES.map(p=>`<label class="permission"><input type="checkbox" name="permissions" value="${p}" ${(r?.permissions||[]).includes(p)?'checked':''}> ${PAGE_NAMES[p]}</label>`).join('')}</div><input type="hidden" name="id" value="${r?.id||''}">${formActions('Cancelar',r?'Guardar permisos':'Crear rol')}</form>`)}

function orderDetail(id){const o=state.orders.find(x=>String(x.id)===String(id));if(!o)return;const address=[o.street,o.house,o.sector,o.municipality,o.province,o.reference].filter(Boolean).join(', ');modalOpen(`Pedido ${o.code}`,`<div class="detail-grid"><div class="detail-item"><small>Destinatario</small><strong>${escapeHtml(o.recipient)}</strong></div><div class="detail-item"><small>Teléfono</small><strong>${escapeHtml(o.phone)}</strong></div><div class="detail-item"><small>Método de entrega</small><strong>${o.method==='ENVIO'?'Envío':'Retiro local'}</strong></div><div class="detail-item"><small>Fecha del pedido</small><strong>${fmtDate(o.date)}</strong></div><div class="detail-item" style="grid-column:1/-1"><small>Dirección / referencia</small><strong>${escapeHtml(address||'No aplica')}</strong></div></div><h3 style="font:600 17px var(--font-serif);margin:20px 0 8px">Productos solicitados</h3><div class="table-wrap"><table><thead><tr><th>Producto</th><th>Variante</th><th>Precio</th><th>Cant.</th><th>Subtotal</th></tr></thead><tbody>${o.items.map(i=>`<tr><td>${escapeHtml(i.name)}</td><td>${escapeHtml([i.color,i.size,i.presentation].filter(Boolean).join(' · ')||'—')}</td><td>${money(i.price)}</td><td>${i.qty}</td><td>${money(i.subtotal)}</td></tr>`).join('')||'<tr><td colspan="5"><div class="empty">Sin detalle.</div></td></tr>'}</tbody></table></div><div style="display:grid;justify-content:end;gap:5px;margin-top:14px;font-size:11px"><div>Subtotal: <b>${money(o.subtotal)}</b></div><div>Envío: <b>${money(o.shipping)}</b></div><div style="font-size:15px">Total: <b>${money(o.total)}</b></div></div><div class="modal-actions"><button class="btn btn-light" data-action="close-modal">Cerrar</button><button class="btn btn-primary" data-action="edit-order" data-id="${o.id}">Actualizar estado</button></div>`,true)}

function orderEdit(id){const o=state.orders.find(x=>String(x.id)===String(id));if(!o)return;modalOpen(`Actualizar ${o.code}`,`<form id="entityForm" data-form="order"><div class="field"><label for="f-status">Estado del pedido</label><select id="f-status" name="status">${orderStatuses().map(s=>`<option value="${s}" ${o.status===s?'selected':''}>${s.replaceAll('_',' ')}</option>`).join('')}</select></div><input type="hidden" name="id" value="${o.id}">${formActions('Cancelar','Actualizar pedido')}</form>`)}

function openProductVariants(id){const p=state.products.find(x=>String(x.id)===String(id));if(!p)return;modalOpen(`Variantes de ${p.name}`,`<div class="toolbar"><span class="status-note">Control independiente de precio y stock.</span><button class="btn btn-primary btn-sm" data-action="new-variant-for-product" data-id="${p.id}">＋ Añadir variante</button></div><div class="table-wrap"><table><thead><tr><th>Color</th><th>Tamaño</th><th>Presentación</th><th>Precio</th><th>Stock</th><th>Estado</th><th></th></tr></thead><tbody>${p.variants.map(v=>`<tr><td>${escapeHtml(v.color||'—')}</td><td>${escapeHtml(v.size||'—')}</td><td>${escapeHtml(v.presentation||'—')}</td><td>${money(v.price)}</td><td>${v.stock}</td><td>${statusPill(v.active?'ACTIVO':'INACTIVO')}</td><td><button class="link-btn" data-action="edit-variant" data-id="${v.id}">Editar</button></td></tr>`).join('')||'<tr><td colspan="7"><div class="empty">Sin variantes.</div></td></tr>'}</tbody></table></div><div class="modal-actions"><button class="btn btn-light" data-action="close-modal">Cerrar</button></div>`,true)}

function formData(form){const d={};new FormData(form).forEach((v,k)=>{if(!(v instanceof File))d[k]=v;});return d}

const SAVE_MESSAGES={profile:'Perfil guardado.',client:'Cliente actualizado.',category:'Categoría guardada.',product:'Producto guardado. El stock inicial quedó registrado en Movimientos.',variant:'Variante guardada. Movimiento registrado automáticamente.',role:'Rol y permisos guardados.',order:'Estado del pedido actualizado.'};

async function saveForm(form){
  const type=form.dataset.form,d=formData(form),db=window.panelDB,btn=form.querySelector('[type="submit"]');
  if(btn){btn.disabled=true;btn.dataset.label=btn.textContent;btn.textContent='Guardando...';}
  try{
    if(type==='product'){
      if(categoryProfile(d.categoryId).link){
        const link=(d.fichaTecnica||'').trim();
        if(!link)throw new Error('Escribe el enlace del patrón.');
        if(!/^https?:\/\/\S+$/i.test(link))throw new Error('El enlace del patrón debe empezar con http:// o https://');
        d.fichaTecnica=link;
      }
      const file=form.querySelector('#f-imageFile')?.files[0]||null;
      await db.saveProduct(d,file,state.products);
    }
    if(type==='variant')await db.saveVariant(d,state.products);
    if(type==='category'){
      const name=d.name.trim().toLowerCase();
      if(state.categories.some(c=>c.name.toLowerCase()===name&&String(c.id)!==String(d.id)))throw new Error('Esa categoría ya existe.');
      if(d.id&&d.active==='false'&&state.products.some(p=>String(p.categoryId)===String(d.id)&&p.active))throw new Error('No puedes desactivar una categoría con productos activos.');
      await db.saveCategory(d);
    }
    if(type==='role'){
      const perms=new FormData(form).getAll('permissions');
      if(!perms.length)throw new Error('Selecciona al menos un permiso.');
      if(state.roles.some(r=>r.name.toLowerCase()===d.name.trim().toLowerCase()&&String(r.id)!==String(d.id)))throw new Error('Ya existe un rol con ese nombre.');
      await db.saveRole(d,perms);
    }
    if(type==='order')await db.setOrderStatus(d.id,d.status);
    if(type==='client')await db.saveClient(d);
    if(type==='profile'){
      if(!d.name.trim())throw new Error('El nombre es obligatorio.');
      if(d.id){
        if(d.id===state.session.userId&&d.active==='false')throw new Error('No puedes desactivar tu propia cuenta.');
        await db.saveProfile(d);
      }else{
        if(!d.email.trim())throw new Error('El correo es obligatorio.');
        if((d.password||'').length<8)throw new Error('La contraseña debe tener al menos 8 caracteres.');
        await db.createEmployee(d);
      }
    }
    modalClose();
    await reloadAndRender(SAVE_MESSAGES[type]||'Cambios guardados.');
    if(type==='variant')openProductVariants(d.productId);
  }catch(e){
    console.error('No se pudo guardar:',e);
    toast(e.message||'No se pudo guardar.');
    if(btn){btn.disabled=false;btn.textContent=btn.dataset.label;}
    refreshAll().then(()=>renderPage()).catch(()=>{});
  }
}
