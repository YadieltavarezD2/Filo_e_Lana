/* ============================================
   AUTENTICACIÓN - Cambio entre formularios
   ============================================ */

function showLogin() {
    document.getElementById("login-form").hidden = false;
    document.getElementById("register-form").hidden = true;

    document.getElementById("login-tab").classList.add("active");
    document.getElementById("register-tab").classList.remove("active");
}

function showRegister() {
    document.getElementById("login-form").hidden = true;
    document.getElementById("register-form").hidden = false;

    document.getElementById("login-tab").classList.remove("active");
    document.getElementById("register-tab").classList.add("active");
}

/* Escucha los clicks usando data-action para evitar onclick inline */
document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll('[data-action]').forEach((el) => {
        el.addEventListener("click", (event) => {
            const action = el.dataset.action;

            if (action === "show-login") {
                event.preventDefault();
                showLogin();
            } else if (action === "show-register") {
                event.preventDefault();
                showRegister();
            }
        });
    });
});