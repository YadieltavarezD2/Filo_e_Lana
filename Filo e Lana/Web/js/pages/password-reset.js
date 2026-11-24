/** Valida el enlace de recuperación de Supabase y permite guardar la nueva contraseña. */
import { AuthService } from '../services/auth-service.js';

const form = document.getElementById('password-reset-form');
const message = document.getElementById('recovery-message');
const loginLink = document.getElementById('return-to-login');

/** Muestra el resultado de validar o actualizar la contraseña. */
function showMessage(text, type = 'error') {
    message.textContent = text;
    message.dataset.type = type;
    message.hidden = false;
}

/** Evita envíos repetidos mientras Supabase procesa el cambio. */
function setBusy(isBusy) {
    const button = form.querySelector('button[type="submit"]');
    button.disabled = isBusy;
    button.textContent = isBusy ? 'Guardando…' : 'Guardar contraseña';
}

/** Comprueba que el enlace incluya una sesión de recuperación válida antes de mostrar el formulario. */
async function initializeRecovery() {
    if (new URLSearchParams(window.location.search).get('recovery') !== '1') {
        showMessage('Este enlace no es válido. Solicita uno nuevo desde Iniciar sesión.');
        loginLink.hidden = false;
        return;
    }

    try {
        const session = await AuthService.obtenerSesion();
        if (!session) {
            showMessage('El enlace venció o ya fue utilizado. Solicita uno nuevo desde Iniciar sesión.');
            loginLink.hidden = false;
            return;
        }

        form.hidden = false;
    } catch (error) {
        showMessage(error.message || 'No se pudo validar el enlace de recuperación.');
        loginLink.hidden = false;
    }
}

// Valida la confirmación y envía el cambio de contraseña a Supabase Auth.
form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const password = document.getElementById('new-password').value;
    const confirmation = document.getElementById('confirm-new-password').value;

    if (password !== confirmation) {
        showMessage('Las contraseñas no coinciden.');
        return;
    }

    setBusy(true);
    try {
        await AuthService.actualizarPassword(password);
        form.hidden = true;
        showMessage('Tu contraseña se actualizó correctamente.', 'success');
        loginLink.hidden = false;
    } catch (error) {
        showMessage(error.message || 'No se pudo actualizar la contraseña.');
        setBusy(false);
    }
});

initializeRecovery();
