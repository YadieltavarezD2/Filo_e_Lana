
import { UsuarioService } from "../../services/usuario-service.js";
import { CarritoService } from "../../services/carrito-service.js";
import { PedidoService } from "../../services/pedido-service.js";

// ========================================
// 1. ELEMENTOS DEL FORMULARIO
// ========================================

const formulario = document.getElementById("checkout-form");

const campos = {
    nombre: document.getElementById("nombre-destinatario"),
    telefono: document.getElementById("telefono-contacto"),
    provincia: document.getElementById("provincia"),
    municipio: document.getElementById("municipio"),
    sector: document.getElementById("sector"),
    calle: document.getElementById("calle"),
    numeroCasa: document.getElementById("numero-casa"),
    referencia: document.getElementById("referencia"),

    numeroTarjeta: document.getElementById("numero-tarjeta"),
    nombreTitular: document.getElementById("nombre-titular"),
    fechaVencimiento: document.getElementById("fecha-vencimiento"),
    cvv: document.getElementById("cvv")
};

const resumen = {
    productos: document.getElementById("checkout-items"),
    subtotal: document.getElementById("checkout-subtotal"),
    envio: document.getElementById("checkout-shipping"),
    total: document.getElementById("checkout-total")
};

const tarjetaVisual = {
    numero: document.getElementById("card-preview-number"),
    nombre: document.getElementById("card-preview-name"),
    vencimiento: document.getElementById("card-preview-expiry")
};

// ========================================
// 2. VARIABLES Y FORMATO DE MONEDA
// ========================================

let carritoActual = null;
let subtotalCompra = 0;
let procesandoCompra = false;

const COSTO_ENVIO = 250;

const formatoMoneda = new Intl.NumberFormat("es-DO", {
    style: "currency",
    currency: "DOP"
});

function formatearPrecio(precio) {
    return formatoMoneda.format(precio);
}

function escaparHTML(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caracter]);
}

// ========================================
// 3. AUTOCOMPLETAR DATOS DEL USUARIO
// ========================================

async function autocompletarDatosUsuario() {
    try {
        const usuario = await UsuarioService.obtenerMiUsuario();

        if (!usuario) {
            window.location.href = "./Login.html";
            return;
        }

        campos.nombre.value = [
            usuario.nombre,
            usuario.apellido
        ].filter(Boolean).join(" ");

        campos.telefono.value = usuario.telefono || "";
        campos.provincia.value = usuario.provincia || "";
        campos.municipio.value = usuario.municipio || "";
        campos.sector.value = usuario.sector || "";
        campos.calle.value = usuario.calle || "";
        campos.numeroCasa.value = usuario.numeroCasa || "";
        campos.referencia.value = usuario.referencia || "";

        await cargarResumenCompra(usuario.id);

    } catch (error) {
        console.error("Error al cargar los datos del usuario:", error);
        alert("No pudimos cargar tus datos. Intenta nuevamente.");
    }
}

// ========================================
// 4. CARGAR CARRITO Y RESUMEN
// ========================================

async function cargarResumenCompra(usuarioId) {
    try {
        carritoActual = await CarritoService.obtenerCarritoActivo(usuarioId);

        if (!carritoActual?.items?.length) {
            alert("Tu carrito está vacío.");
            window.location.href = "./Carrito.html";
            return;
        }

        subtotalCompra = Number(
            CarritoService.calcularTotal(carritoActual) || 0
        );

        renderizarProductosCheckout();
        actualizarTotalCheckout();

    } catch (error) {
        console.error("Error al cargar el carrito:", error);
        alert("No pudimos cargar el resumen de tu compra.");
    }
}

// ========================================
// 5. MOSTRAR PRODUCTOS
// ========================================

function renderizarProductosCheckout() {
    resumen.productos.innerHTML = carritoActual.items.map(item => {
        const variante = item.variante;
        const producto = variante?.producto;

        const nombre = producto?.nombre || "Producto";
        const cantidad = Number(item.cantidad || 1);
        const precio = Number(variante?.precio || 0);

        const opciones = [
            variante?.color,
            variante?.tamano,
            variante?.presentacion
        ].filter(Boolean).join(" · ");

        return `
            <div class="checkout-summary-item">
                <div class="checkout-summary-item-info">
                    <strong>${escaparHTML(nombre)}</strong>

                    ${opciones
                        ? `<small>${escaparHTML(opciones)}</small>`
                        : ""}

                    <small>Cantidad: ${cantidad}</small>
                </div>

                <strong>
                    ${formatearPrecio(precio * cantidad)}
                </strong>
            </div>
        `;
    }).join("");
}

// ========================================
// 6. ACTUALIZAR SUBTOTAL, ENVÍO Y TOTAL
// ========================================

function actualizarTotalCheckout() {
    const metodoEntrega = document.querySelector(
        'input[name="metodo_entrega"]:checked'
    )?.value;

    const costoEnvio = metodoEntrega === "ENVIO"
        ? COSTO_ENVIO
        : 0;

    const total = subtotalCompra + costoEnvio;

    resumen.subtotal.textContent = formatearPrecio(subtotalCompra);
    resumen.envio.textContent = formatearPrecio(costoEnvio);
    resumen.total.textContent = formatearPrecio(total);
}

// ========================================
// 7. FORMATEAR NÚMERO DE TARJETA
// ========================================

function formatearNumeroTarjeta(valor) {
    const numeros = valor.replace(/\D/g, "").slice(0, 16);

    return numeros.replace(/(\d{4})(?=\d)/g, "$1 ");
}

campos.numeroTarjeta.addEventListener("input", () => {
    const numero = formatearNumeroTarjeta(
        campos.numeroTarjeta.value
    );

    campos.numeroTarjeta.value = numero;

    tarjetaVisual.numero.textContent =
        numero || "•••• •••• •••• ••••";
});

// ========================================
// 8. ACTUALIZAR NOMBRE DEL TITULAR
// ========================================

campos.nombreTitular.addEventListener("input", () => {
    const nombre = campos.nombreTitular.value.trim();

    tarjetaVisual.nombre.textContent =
        nombre || "NOMBRE DEL TITULAR";
});

// ========================================
// 9. FORMATEAR VENCIMIENTO
// ========================================

function formatearVencimiento(valor) {
    const numeros = valor.replace(/\D/g, "").slice(0, 4);

    if (numeros.length > 2) {
        return numeros.slice(0, 2) + "/" + numeros.slice(2);
    }

    return numeros;
}

campos.fechaVencimiento.addEventListener("input", () => {
    const fecha = formatearVencimiento(
        campos.fechaVencimiento.value
    );

    campos.fechaVencimiento.value = fecha;

    tarjetaVisual.vencimiento.textContent =
        fecha || "MM/AA";
});

// ========================================
// 10. VALIDACIONES DEL PAGO SIMULADO
// ========================================

function validarNumeroTarjeta(numero) {
    const numeros = numero.replace(/\D/g, "");

    return /^\d{16}$/.test(numeros);
}

function validarVencimiento(fecha) {
    const formato = /^(0[1-9]|1[0-2])\/(\d{2})$/;

    if (!formato.test(fecha)) {
        return false;
    }

    const [mes, año] = fecha.split("/").map(Number);

    const fechaActual = new Date();
    const añoActual = fechaActual.getFullYear() % 100;
    const mesActual = fechaActual.getMonth() + 1;

    if (año < añoActual) return false;

    if (año === añoActual && mes < mesActual) {
        return false;
    }

    return true;
}

function validarCVV(cvv) {
    return /^\d{3,4}$/.test(cvv);
}

function validarDatosPago() {
    const numero = campos.numeroTarjeta.value;
    const nombre = campos.nombreTitular.value.trim();
    const vencimiento = campos.fechaVencimiento.value;
    const cvv = campos.cvv.value;

    if (!validarNumeroTarjeta(numero)) {
        campos.numeroTarjeta.setCustomValidity(
            "Introduce un número simulado de 16 dígitos."
        );
        campos.numeroTarjeta.reportValidity();
        campos.numeroTarjeta.focus();
        return false;
    }

    campos.numeroTarjeta.setCustomValidity("");

    if (nombre.length < 3) {
        campos.nombreTitular.setCustomValidity(
            "Introduce el nombre del titular."
        );
        campos.nombreTitular.reportValidity();
        campos.nombreTitular.focus();
        return false;
    }

    campos.nombreTitular.setCustomValidity("");

    if (!validarVencimiento(vencimiento)) {
        campos.fechaVencimiento.setCustomValidity(
            "Introduce una fecha válida y no vencida (MM/AA)."
        );
        campos.fechaVencimiento.reportValidity();
        campos.fechaVencimiento.focus();
        return false;
    }

    campos.fechaVencimiento.setCustomValidity("");

    if (!validarCVV(cvv)) {
        campos.cvv.setCustomValidity(
            "El CVV debe tener 3 o 4 dígitos."
        );
        campos.cvv.reportValidity();
        campos.cvv.focus();
        return false;
    }

    campos.cvv.setCustomValidity("");

    return true;
}

// ========================================
// 11. LIMPIAR ERRORES AL ESCRIBIR
// ========================================

[
    campos.numeroTarjeta,
    campos.nombreTitular,
    campos.fechaVencimiento,
    campos.cvv
].forEach(campo => {
    campo.addEventListener("input", () => {
        campo.setCustomValidity("");
    });
});

// ========================================
// 12. CAMBIAR COSTO DE ENVÍO
// ========================================

document.querySelectorAll('input[name="metodo_entrega"]')
    .forEach(opcion => {
        opcion.addEventListener("change", () => {
            actualizarTotalCheckout();
        });
    });

// ========================================
// 13. VALIDAR DIRECCIÓN DE ENVÍO
// ========================================

function validarDireccionEntrega() {
    const metodoEntrega = document.querySelector(
        'input[name="metodo_entrega"]:checked'
    )?.value;

    const camposDireccion = [
        campos.provincia,
        campos.municipio,
        campos.sector,
        campos.calle
    ];

    // Limpiar validaciones anteriores.
    camposDireccion.forEach(campo => {
        campo.setCustomValidity("");
    });

    if (metodoEntrega === "ENVIO") {
        for (const campo of camposDireccion) {
            if (!campo.value.trim()) {
                campo.setCustomValidity(
                    "Este campo es obligatorio para el envío."
                );

                campo.reportValidity();
                campo.focus();

                return false;
            }
        }
    }

    return true;
}

// ========================================
// 14. CONFIRMAR COMPRA
// ========================================


formulario.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (procesandoCompra) return;

    if (!formulario.reportValidity()) return;

    if (!validarDireccionEntrega()) return;

    if (!validarDatosPago()) return;

    if (!carritoActual?.items?.length) {
        alert("No tienes productos en tu carrito.");
        return;
    }

    const metodoEntrega = document.querySelector(
        'input[name="metodo_entrega"]:checked'
    )?.value;

    if (!metodoEntrega) {
        alert("Selecciona un método de entrega.");
        return;
    }

    const boton = formulario.querySelector(
        'button[type="submit"], input[type="submit"]'
    );

    const textoOriginal = boton?.tagName === "BUTTON"
        ? boton.innerHTML
        : boton?.value;

    try {
        procesandoCompra = true;

        if (boton) {
            boton.disabled = true;

            if (boton.tagName === "BUTTON") {
                boton.textContent = "Procesando compra...";
            } else {
                boton.value = "Procesando compra...";
            }
        }

        const datosPedido = {
            metodo_entrega: metodoEntrega,
            nombre_destinatario: campos.nombre.value.trim(),
            telefono_contacto: campos.telefono.value.trim(),

            provincia: metodoEntrega === "ENVIO"
                ? campos.provincia.value.trim()
                : null,

            municipio: metodoEntrega === "ENVIO"
                ? campos.municipio.value.trim()
                : null,

            sector: metodoEntrega === "ENVIO"
                ? campos.sector.value.trim()
                : null,

            calle: metodoEntrega === "ENVIO"
                ? campos.calle.value.trim()
                : null,

            numero_casa: metodoEntrega === "ENVIO"
                ? campos.numeroCasa.value.trim() || null
                : null,

            referencia: metodoEntrega === "ENVIO"
                ? campos.referencia.value.trim() || null
                : null
        };

        const resultado = await PedidoService.crearPedido(datosPedido);

        if (!resultado?.exito) {
            throw new Error(
                resultado?.mensaje || "No se pudo crear el pedido."
            );
        }

        if (resultado.estado_pago !== "APROBADO") {
            throw new Error(
                "El pedido fue recibido, pero el pago no figura como aprobado."
            );
        }

        alert(
            `¡Pago completado!\n\n` +
            `Tu pago simulado fue aprobado.\n\n` +
            `Código del pedido: ${resultado.codigo_pedido}\n` +
            `Total: ${formatearPrecio(Number(resultado.total))}\n\n` +
            `Estado del pedido: PENDIENTE`
        );

        // Regresar al inicio después de confirmar.
        window.location.href = "../../index.html";

    } catch (error) {
        console.error("Error al confirmar la compra:", error);

        alert(
            error.message ||
            "Ocurrió un error al procesar tu compra. Intenta nuevamente."
        );

        procesandoCompra = false;

        if (boton) {
            boton.disabled = false;

            if (boton.tagName === "BUTTON") {
                boton.innerHTML = textoOriginal;
            } else {
                boton.value = textoOriginal;
            }
        }
    }
});


// ========================================
// 15. INICIALIZAR CHECKOUT
// ========================================

autocompletarDatosUsuario();
