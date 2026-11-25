function handleAction(el){
  const a=el.dataset.action,id=el.dataset.id;
  const needs={'new-profile':'perfiles','edit-profile':'perfiles','toggle-profile':'perfiles','view-client':'usuarios','edit-client':'usuarios','toggle-client':'usuarios','new-product':'inventario','edit-product':'inventario','toggle-product':'inventario','product-variants':'inventario','new-category':'inventario','edit-category':'inventario','toggle-category':'inventario','new-variant-for-product':'inventario','edit-variant':'inventario','view-order':'pedidos','edit-order':'pedidos','open-report':'reportes'};
  if(needs[a]&&!can(needs[a])){toast('Tu rol no tiene permiso para realizar esta acción.');return;}
  switch(a){
    case 'close-modal':return modalClose();
    case 'logout':return logout();
    case 'refresh':return reloadAndRender('Datos actualizados.').catch(e=>toast(e.message));
    case 'new-profile':return openProfileForm();
    case 'edit-profile':return openProfileForm(id);
    case 'toggle-profile':return toggleState('profile',id);
    case 'view-client':return clientDetail(id);
    case 'edit-client':return openClientForm(id);
    case 'toggle-client':return toggleState('client',id);
    case 'new-product':return openProductForm();
    case 'edit-product':return openProductForm(id);
    case 'toggle-product':return toggleState('product',id);
    case 'product-variants':return openProductVariants(id);
    case 'new-category':return openCategoryForm();
    case 'edit-category':return openCategoryForm(id);
    case 'toggle-category':return toggleState('category',id);
    case 'new-variant-for-product':return openVariantForm(null,id);
    case 'edit-variant':return openVariantForm(id);
    case 'view-order':return orderDetail(id);
    case 'edit-order':return orderEdit(id);
    case 'export':return exportData(el.dataset.kind);
    case 'open-report':return openReport(id);
    case 'backup':return backup();
  }
}
