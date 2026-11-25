 document.addEventListener("DOMContentLoaded", function () {

            // =========================================
            // CONFIGURACIÓN DE EMAILJS
            // =========================================

            const EMAILJS_PUBLIC_KEY = "_7_deb1zkj7yU8nXp";
            const EMAILJS_SERVICE_ID = "service_i0dd7eu";
            const EMAILJS_TEMPLATE_ID = "template_kmt2j7m";

            // =========================================
            // ELEMENTOS DEL FORMULARIO
            // =========================================

            const form = document.getElementById("contact-form");
            const feedback = document.getElementById("contact-feedback");
            const submitButton = document.getElementById("contact-submit");

            // Inicializar EmailJS
            emailjs.init({
                publicKey: EMAILJS_PUBLIC_KEY
            });

            // =========================================
            // ENVIAR MENSAJE
            // =========================================

            form.addEventListener("submit", async function (event) {

                event.preventDefault();

                const nombre = document.getElementById("contact-name").value.trim();
                const correo = document.getElementById("contact-email").value.trim();
                const asunto = document.getElementById("contact-subject").value.trim();
                const mensaje = document.getElementById("contact-message").value.trim();

                if (!nombre || !correo || !asunto || !mensaje) {
                    feedback.textContent = "Completa todos los campos.";
                    feedback.style.color = "#c0392b";
                    return;
                }

                const parametros = {
                    nombre: nombre,
                    correo: correo,
                    asunto: asunto,
                    mensaje: mensaje,
                    time: new Date().toLocaleString("es-DO")
                };

                submitButton.disabled = true;
                submitButton.textContent = "Enviando...";
                feedback.textContent = "";

                try {

                    await emailjs.send(
                        EMAILJS_SERVICE_ID,
                        EMAILJS_TEMPLATE_ID,
                        parametros
                    );

                    feedback.textContent =
                        "¡Tu mensaje fue enviado correctamente! Gracias por contactarnos.";

                    feedback.style.color = "#27834a";

                    form.reset();

                } catch (error) {

                    console.error("Error al enviar el mensaje:", error);

                    feedback.textContent =
                        "No se pudo enviar el mensaje. Inténtalo nuevamente.";

                    feedback.style.color = "#c0392b";

                } finally {

                    submitButton.disabled = false;
                    submitButton.textContent = "Enviar mensaje";

                }

            });

        });