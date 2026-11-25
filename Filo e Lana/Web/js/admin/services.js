async function toggleState(type,id){
  const db=window.panelDB;
  try{
    if(type==='product'){
      const p=state.products.find(x=>String(x.id)===String(id));if(!p)return;
      await db.setProductActive(p.id,!p.active);
      return reloadAndRender(`Producto ${p.active?'desactivado':'activado'}.`);
    }
    if(type==='category'){
      const c=state.categories.find(x=>String(x.id)===String(id));if(!c)return;
      if(c.active&&state.products.some(p=>String(p.categoryId)===String(c.id)&&p.active)){toast('No puedes desactivar una categoría que contiene productos activos.');return;}
      await db.setCategoryActive(c.id,!c.active);
      return reloadAndRender(`Categoría ${c.active?'desactivada':'activada'}.`);
    }
    if(type==='profile'){
      const u=state.profiles.find(x=>x.id===id);if(!u)return;
      if(u.id===state.session.userId&&u.active){toast('No puedes desactivar tu propia cuenta.');return;}
      await db.setProfileActive(u.id,!u.active);
      return reloadAndRender(`Perfil ${u.active?'desactivado':'activado'}.`);
    }
    if(type==='client'){
      const c=state.clients.find(x=>x.id===id);if(!c)return;
      await db.setClientActive(c.id,!c.active);
      return reloadAndRender(`Cliente ${c.active?'desactivado':'activado'}.`);
    }
  }catch(e){console.error(e);toast(e.message||'No se pudo actualizar.');}
}

async function deleteRole(id){
  const r=state.roles.find(x=>String(x.id)===String(id));if(!r)return;
  if(r.fixed){toast('Los roles iniciales no se pueden eliminar.');return;}
  if(state.profiles.some(u=>String(u.roleId)===String(r.id))){toast('No puedes eliminar un rol asignado a usuarios.');return;}
  if(!confirm(`¿Eliminar el rol ${r.name}?`))return;
  try{await window.panelDB.deleteRole(r.id);await reloadAndRender('Rol eliminado.');}
  catch(e){toast(e.message||'No se pudo eliminar el rol.');}
}

async function logout(){
  try{await window.panelDB.signOut();}catch(e){console.warn(e);}
  location.replace('../tienda/Login.html');
}

function filterRows(q){const norm=q.toLowerCase().trim();document.querySelectorAll('#pageRoot tbody tr[data-row-search]').forEach(row=>row.style.display=row.innerText.toLowerCase().includes(norm)?'':'none')}
function csvEscape(v){return '"'+String(v??'').replaceAll('"','""')+'"'}
function downloadFile(name,content,type='text/csv;charset=utf-8;'){const blob=new Blob(['﻿',content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url)}

function exportData(kind){let headers=[],rows=[];
  if(kind==='products'){headers=['id','nombre','categoria','descripcion','ficha_tecnica','imagen_url','estado','cantidad_variantes'];rows=state.products.map(p=>[p.id,p.name,categoryName(p.categoryId),p.description,p.fichaTecnica,p.image,p.active?'Activo':'Inactivo',p.variants.length])}
  if(kind==='inventory'){headers=['variante_id','producto','categoria','color','tamano','presentacion','precio','stock','stock_minimo','estado'];rows=allVariants().map(v=>[v.id,v.productName,categoryName(v.categoryId),v.color,v.size,v.presentation,v.price,v.stock,v.minStock,v.active?'Activa':'Inactiva'])}
  if(kind==='movements'){headers=['id','fecha','tipo','variante','cantidad','stock_anterior','stock_nuevo','motivo','referencia','usuario'];rows=state.movements.map(m=>[m.id,m.date,m.type,variantLabel(m.variantId),m.quantity,m.previous,m.next,m.reason,m.reference,m.user])}
  if(kind==='orders'){headers=['codigo','fecha','destinatario','telefono','metodo_entrega','estado','subtotal','costo_envio','total','direccion'];rows=state.orders.map(o=>[o.code,o.date,o.recipient,o.phone,o.method,o.status,o.subtotal,o.shipping,o.total,[o.street,o.house,o.sector,o.municipality,o.province,o.reference].filter(Boolean).join(', ')])}
  if(kind==='profiles'){headers=['id','nombre','rol','estado','creado'];rows=state.profiles.map(u=>[u.id,u.name,roleName(u.roleId),u.active?'Activo':'Inactivo',u.createdAt])}
  if(kind==='clients'){headers=['id','nombre','apellido','telefono','direccion','referencia','pedidos','estado','registrado'];rows=state.clients.map(c=>[c.id,c.name,c.surname,c.phone,clientAddress(c),c.reference,state.orders.filter(o=>o.userId===c.id).length,c.active?'Activo':'Inactivo',c.createdAt])}
  downloadFile(`filoconnect_${kind}_${new Date().toISOString().slice(0,10)}.csv`,[headers,...rows].map(r=>r.map(csvEscape).join(',')).join('\r\n'));toast('Archivo CSV preparado.')}

function backup(){const {session,...data}=state;downloadFile(`filoconnect_respaldo_${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(data,null,2),'application/json');toast('Copia descargada.');}

async function saveSettings(){
  const val=id=>document.getElementById('set-'+id);const s={...state.settings};
  try{
    if(val('businessName')){
      if(!val('businessName').value.trim()||!val('systemName').value.trim())throw new Error('Completa el nombre del negocio y del sistema.');
      s.businessName=val('businessName').value.trim();s.systemName=val('systemName').value.trim();s.email=val('email').value.trim();
      if(s.email&&!/^\S+@\S+\.\S+$/.test(s.email))throw new Error('El correo de contacto no tiene un formato válido.');
      s.currency=val('currency').value;s.description=val('description').value;s.maintenance=val('maintenance').checked;
    }else if(val('defaultMin')){
      const n=Number(val('defaultMin').value);if(!Number.isInteger(n)||n<0)throw new Error('El stock mínimo debe ser un entero ≥ 0.');
      s.defaultMin=n;s.unit=val('unit').value;s.lowAlerts=val('lowAlerts').checked;s.preventNegative=val('preventNegative').checked;s.history=val('history').checked;
    }else if(val('authRequired')){
      const m=Number(val('sessionMinutes').value);if(!Number.isInteger(m)||m<5)throw new Error('El tiempo de sesión mínimo es 5 minutos.');
      s.authRequired=val('authRequired').checked;s.activityLog=val('activityLog').checked;s.sessionMinutes=m;
    }else if(val('compact')){s.compact=val('compact').checked;}
    await window.panelDB.saveSettings(s);
    state.settings=s;renderPage();toast('Configuración guardada en la base de datos.');
  }catch(e){toast(e.message||'No se pudo guardar la configuración.');}
}

let _toastTimer=null;
function toast(msg){const t=document.getElementById('toastBox');if(!t)return alert(msg);t.textContent=msg;t.classList.add('show');clearTimeout(_toastTimer);_toastTimer=setTimeout(()=>t.classList.remove('show'),3500)}
