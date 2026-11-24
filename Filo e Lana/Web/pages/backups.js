
import { supabase } from "../config/supabase.js";

const TABLAS_BACKUP = [
    "categorias",
    "productos",
    "variantes_producto",
    "usuarios",
    "perfiles",
    "pedidos",
    "detalle_pedidos",
    "pagos",
    "movimientos_inventario",
    "carritos",
    "items_carrito"
];

const obtenerFecha = () => {
    return new Date().toISOString().replace(/[:.]/g, "-");
};

async function crearBackup() {
    const backup = {
        proyecto: "Filo e Lana",
        fecha: new Date().toISOString(),
        tablas: {}
    };

    for (const tabla of TABLAS_BACKUP) {
        const { data, error } = await supabase
            .from(tabla)
            .select("*");

        if (error) {
            throw new Error(`Error al respaldar ${tabla}: ${error.message}`);
        }

        backup.tablas[tabla] = data;
    }

    return backup;
}

async function descargarBackup() {
    const boton = document.getElementById("btnCrearBackup");

    try {
        if (boton) boton.disabled = true;

        mostrarMensaje("Creando copia de seguridad...");

        const backup = await crearBackup();

        const archivo = new Blob(
            [JSON.stringify(backup, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(archivo);
        const enlace = document.createElement("a");

        enlace.href = url;
        enlace.download = `backup-filo-lana-${obtenerFecha()}.json`;

        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();

        URL.revokeObjectURL(url);

        mostrarMensaje("Backup descargado correctamente.");
    } catch (error) {
        console.error(error);
        mostrarMensaje(error.message, true);
    } finally {
        if (boton) boton.disabled = false;
    }
}

async function restaurarBackup(archivo) {
    if (!archivo) return;

    try {
        const contenido = await archivo.text();
        const backup = JSON.parse(contenido);

        if (
            backup.proyecto !== "Filo e Lana" ||
            !backup.tablas ||
            typeof backup.tablas !== "object"
        ) {
            throw new Error("El archivo no es un backup válido de Filo e Lana.");
        }

        const confirmar = confirm(
            "¿Deseas restaurar esta copia? Los registros existentes podrían verse afectados."
        );

        if (!confirmar) return;

        mostrarMensaje("Restaurando copia de seguridad...");

        for (const tabla of TABLAS_BACKUP) {
            const registros = backup.tablas[tabla];

            if (!Array.isArray(registros)) continue;

            if (registros.length === 0) continue;

            const { error } = await supabase
                .from(tabla)
                .upsert(registros);

            if (error) {
                throw new Error(
                    `Error al restaurar ${tabla}: ${error.message}`
                );
            }
        }

        mostrarMensaje("Copia restaurada correctamente.");
    } catch (error) {
        console.error(error);
        mostrarMensaje(error.message, true);
    }
}

function mostrarMensaje(mensaje, error = false) {
    const elemento = document.getElementById("backupMensaje");

    if (!elemento) {
        console.log(mensaje);
        return;
    }

    elemento.textContent = mensaje;
    elemento.style.color = error ? "#dc2626" : "#15803d";
}

document.addEventListener("DOMContentLoaded", () => {
    const btnCrear = document.getElementById("btnCrearBackup");
    const inputArchivo = document.getElementById("inputBackup");

    btnCrear?.addEventListener("click", descargarBackup);

    inputArchivo?.addEventListener("change", async (evento) => {
        const archivo = evento.target.files?.[0];

        if (archivo) {
            await restaurarBackup(archivo);
            evento.target.value = "";
        }
    });
});
