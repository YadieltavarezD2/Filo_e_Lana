import { AuthService } from '../services/auth-service.js';

function showLogin() {
    document.getElementById('login-form').hidden = false;
    document.getElementById('register-form').hidden = true;
    document.getElementById('login-tab').classList.add('active');
    document.getElementById('register-tab').classList.remove('active');
}

function showRegister() {
    document.getElementById('login-form').hidden = true;
    document.getElementById('register-form').hidden = false;
    document.getElementById('login-tab').classList.remove('active');
    document.getElementById('register-tab').classList.add('active');
}

function showMessage(text, type = 'error') {
    const message = document.getElementById('auth-message');
    message.textContent = text;
    message.dataset.type = type;
    message.hidden = false;
}

function safeReturnTo() {
    const requested = new URLSearchParams(window.location.search).get('returnTo');
    if (!requested) return null;

    const destination = new URL(requested, window.location.origin);
    if (
        destination.origin !== window.location.origin ||
        !destination.pathname.startsWith('/pages/tienda/') ||
        /\/login\.html$/i.test(destination.pathname)
    ) {
        return null;
    }

    return `${destination.pathname}${destination.search}${destination.hash}`;
}

function redirectAfterLogin() {
    window.location.assign(safeReturnTo() || 'Mi_Cuenta.html');
}

function setFormBusy(form, busy, label) {
    const button = form.querySelector('button[type="submit"]');
    button.disabled = busy;
    button.textContent = busy ? 'Un momento…' : label;
}

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const query = new URLSearchParams(window.location.search);

    document.querySelectorAll('[data-action]').forEach((element) => {
        element.addEventListener('click', (event) => {
            const action = element.dataset.action;
            if (action === 'show-login') {
                event.preventDefault();
                showLogin();
            } else if (action === 'show-register') {
                event.preventDefault();
                showRegister();
            }
        });
    });

    if (query.get('mode') === 'register') showRegister();
    if (query.get('message') === 'password-updated') {
        showMessage('Tu contraseña fue actualizada correctamente. Ya puedes iniciar sesión.', 'success');
    }

    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const submitLabel = 'Iniciar sesión';
        setFormBusy(loginForm, true, submitLabel);

        try {
            await AuthService.iniciarSesion(
                document.getElementById('login-email').value.trim(),
                document.getElementById('login-password').value
            );
            redirectAfterLogin();
        } catch (error) {
            showMessage(error.message || 'No se pudo iniciar sesión.');
            setFormBusy(loginForm, false, submitLabel);
        }
    });

    registerForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const password = document.getElementById('register-password').value;
        const confirmation = document.getElementById('confirm-password').value;
        if (password !== confirmation) {
            showMessage('Las contraseñas no coinciden.');
            return;
        }

        const submitLabel = 'Crear mi cuenta';
        setFormBusy(registerForm, true, submitLabel);

        try {
            const result = await AuthService.registrarCliente(
                document.getElementById('register-email').value.trim(),
                password,
                document.getElementById('register-name').value.trim()
            );

            if (!result.session) {
                showMessage(
                    'Cuenta creada. Revisa tu correo y confirma la dirección para poder iniciar sesión.',
                    'success'
                );
                registerForm.reset();
                showLogin();
            } else {
                redirectAfterLogin();
            }
        } catch (error) {
            showMessage(error.message || 'No se pudo crear la cuenta.');
        } finally {
            setFormBusy(registerForm, false, submitLabel);
        }
    });

    const recoveryLink = document.getElementById('forgot-password-link');
    recoveryLink.addEventListener('click', async (event) => {
        event.preventDefault();
        if (recoveryLink.getAttribute('aria-disabled') === 'true') return;
        const email = document.getElementById('login-email').value.trim();
        if (!email) {
            showMessage('Escribe tu correo para enviarte el enlace de recuperación.');
            document.getElementById('login-email').focus();
            return;
        }

        recoveryLink.textContent = 'Enviando enlace…';
        recoveryLink.setAttribute('aria-disabled', 'true');
        try {
            await AuthService.recuperarPassword(email);
            showMessage('Si el correo está registrado, recibirás un enlace para cambiar tu contraseña.', 'success');
        } catch (error) {
            showMessage(error.message || 'No se pudo enviar el enlace de recuperación.');
        } finally {
            recoveryLink.textContent = '¿Olvidaste tu contraseña?';
            recoveryLink.removeAttribute('aria-disabled');
        }
    });
});
