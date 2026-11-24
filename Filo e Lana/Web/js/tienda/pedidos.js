/**
 * Control de pedidos del prototipo administrativo: filtra, muestra detalles y actualiza estados.
 * Lee y guarda los pedidos con el adaptador local DB de data.js.
 */
(() => {
    const statusOptions = [
        ['PENDIENTE', 'Pendiente'],
        ['CONFIRMADO', 'Confirmado'],
        ['EN_PREPARACION', 'En preparación'],
        ['LISTO_PARA_RETIRAR', 'Listo para retirar'],
        ['RETIRADO', 'Retirado'],
        ['ENVIADO', 'Enviado'],
        ['ENTREGADO', 'Entregado'],
        ['CANCELADO', 'Cancelado']
    ];
    const labels = Object.fromEntries(statusOptions);
    const list = document.getElementById('lista-pedidos');
    const modal = document.getElementById('modal-pedido');
    const message = document.getElementById('orders-message');
    let orders = DB.getOrders();
    let activeOrder = null;

    function escapeHtml(value = '') {
        return String(value).replace(/[&<>"']/g, char => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[char]);
    }

    function statusCode(order) {
        return String(order.status || 'PENDIENTE').toUpperCase();
    }

    function deliveryCode(order) {
        return ['retiro_tienda', 'RETIRO_LOCAL'].includes(order.deliveryType)
            ? 'RETIRO_LOCAL'
            : 'ENVIO';
    }

    function formatDate(value) {
        const date = new Date(value);
        return Number.isNaN(date.getTime())
            ? '—'
            : new Intl.DateTimeFormat('es-DO', { dateStyle: 'medium' }).format(date);
    }

    function formatMoney(value) {
        return new Intl.NumberFormat('es-DO', {
            style: 'currency',
            currency: 'DOP',
            maximumFractionDigits: 2
        }).format(Number(value) || 0);
    }

    function renderSummary() {
        document.getElementById('total-pedidos').textContent = orders.length;
        document.getElementById('pedidos-pendientes').textContent =
            orders.filter(order => statusCode(order) === 'PENDIENTE').length;
        document.getElementById('pedidos-preparacion').textContent =
            orders.filter(order => statusCode(order) === 'EN_PREPARACION').length;
        document.getElementById('pedidos-finalizados').textContent =
            orders.filter(order => ['RETIRADO', 'ENTREGADO', 'CANCELADO'].includes(statusCode(order))).length;
    }

    function renderOrders() {
        const query = document.getElementById('buscar-pedido').value.trim().toLowerCase();
        const state = document.getElementById('filtro-estado').value;
        const delivery = document.getElementById('filtro-entrega').value;
        const direction = document.getElementById('ordenar-fecha').value === 'antiguos' ? 1 : -1;

        const visible = orders.filter(order => {
            const text = [order.id, order.customerName, order.customerPhone].join(' ').toLowerCase();
            return (!query || text.includes(query))
                && (!state || statusCode(order) === state)
                && (!delivery || deliveryCode(order) === delivery);
        }).sort((a, b) => direction * (new Date(a.createdAt) - new Date(b.createdAt)));

        list.innerHTML = visible.length
            ? visible.map(order => {
                const itemCount = (order.items || []).reduce((total, item) => total + Number(item.quantity || 0), 0);
                return `<tr>
                    <td><strong>${escapeHtml(order.id)}</strong></td>
                    <td>${formatDate(order.createdAt)}</td>
                    <td>${escapeHtml(order.customerName || '—')}<br>${escapeHtml(order.customerPhone || '')}</td>
                    <td>${itemCount}</td>
                    <td>${deliveryCode(order) === 'RETIRO_LOCAL' ? 'Retiro en local' : 'Envío'}</td>
                    <td>${formatMoney(order.total)}</td>
                    <td>${escapeHtml(labels[statusCode(order)] || statusCode(order))}</td>
                    <td><button class="btn-secondary" type="button" data-order-id="${escapeHtml(order.id)}">Ver pedido</button></td>
                </tr>`;
            }).join('')
            : '<tr><td colspan="8">No hay pedidos para mostrar.</td></tr>';

        renderSummary();
    }

    function setDetail(id, value) {
        document.getElementById(id).textContent = value || '—';
    }

    function openOrder(id) {
        activeOrder = orders.find(order => String(order.id) === id);
        if (!activeOrder) return;

        const address = activeOrder.shippingAddress || {};
        setDetail('detalle-codigo', activeOrder.id);
        setDetail('detalle-fecha', formatDate(activeOrder.createdAt));
        setDetail('detalle-estado', labels[statusCode(activeOrder)] || statusCode(activeOrder));
        setDetail('detalle-entrega', deliveryCode(activeOrder) === 'RETIRO_LOCAL' ? 'Retiro en local' : 'Envío');
        setDetail('detalle-cliente', activeOrder.customerName);
        setDetail('detalle-telefono', activeOrder.customerPhone);
        setDetail('detalle-provincia', address.province || address.city);
        setDetail('detalle-municipio', address.municipality || address.city);
        setDetail('detalle-sector', address.sector);
        setDetail('detalle-calle', address.street);
        setDetail('detalle-numero', address.houseNumber);
        setDetail('detalle-referencia', activeOrder.customerNotes);
        setDetail('detalle-metodo-pago', activeOrder.paymentMethod);
        setDetail('detalle-estado-pago', activeOrder.paymentReference ? 'Recibido' : 'Pendiente');
        setDetail('detalle-referencia-pago', activeOrder.paymentReference);
        setDetail('detalle-subtotal', formatMoney(activeOrder.subtotal));
        setDetail('detalle-costo-envio', formatMoney(activeOrder.shippingFee));
        setDetail('detalle-total', formatMoney(activeOrder.total));

        document.getElementById('detalle-productos').innerHTML = (activeOrder.items || []).map(item => `
            <tr>
                <td>${escapeHtml(item.productName)}</td>
                <td>${escapeHtml(item.variantColorName)}</td>
                <td>${escapeHtml(item.size)}</td>
                <td>${escapeHtml(item.presentation)}</td>
                <td>${formatMoney(item.unitPrice)}</td>
                <td>${Number(item.quantity) || 0}</td>
                <td>${formatMoney((Number(item.unitPrice) || 0) * (Number(item.quantity) || 0))}</td>
            </tr>`).join('');

        document.getElementById('nuevo-estado').innerHTML = statusOptions
            .map(([value, label]) => `<option value="${value}">${label}</option>`)
            .join('');
        document.getElementById('nuevo-estado').value = statusCode(activeOrder);
        modal.style.display = 'flex';
    }

    function closeOrder() {
        modal.style.display = 'none';
        activeOrder = null;
    }

    list.addEventListener('click', event => {
        const button = event.target.closest('[data-order-id]');
        if (button) openOrder(button.dataset.orderId);
    });

    document.getElementById('cerrar-modal').addEventListener('click', closeOrder);
    modal.addEventListener('click', event => {
        if (event.target === modal) closeOrder();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeOrder();
    });

    document.getElementById('guardar-estado').addEventListener('click', () => {
        if (!activeOrder) return;
        const status = document.getElementById('nuevo-estado').value;
        const updated = orders.map(order => String(order.id) === String(activeOrder.id)
            ? { ...order, status: status.toLowerCase() }
            : order);

        try {
            DB.saveOrders(updated);
            orders = updated;
            message.textContent = 'Estado del pedido guardado en este navegador.';
            activeOrder = orders.find(order => String(order.id) === String(activeOrder.id));
            setDetail('detalle-estado', labels[status]);
            renderOrders();
        } catch (error) {
            console.error('No se pudo guardar el estado del pedido:', error);
            message.textContent = 'No se pudo guardar el cambio en este navegador.';
        }
    });

    ['buscar-pedido', 'filtro-estado', 'filtro-entrega', 'ordenar-fecha'].forEach(id => {
        document.getElementById(id).addEventListener(
            id === 'buscar-pedido' ? 'input' : 'change',
            renderOrders
        );
    });

    renderOrders();
})();
