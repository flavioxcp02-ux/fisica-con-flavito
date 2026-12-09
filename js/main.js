// ==========================================================
// main.js — Interactividad de la página
// Por ahora solo comprobamos que el archivo está conectado.
// ==========================================================

// 1. Buscamos en el HTML el elemento con id="mensaje-js"
const mensaje = document.getElementById('mensaje-js');

// 2. Le cambiamos el texto
mensaje.textContent = 'JavaScript también está funcionando. ✅';

// 3. Escribimos en la consola del navegador (Cmd+Option+I → pestaña "Console")
console.log('¡Hola desde main.js!');
