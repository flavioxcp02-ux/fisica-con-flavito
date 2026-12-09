// ==========================================================
// main.js — Interactividad de la página
// ==========================================================

// Tu número de WhatsApp en formato internacional, sin "+" ni espacios.
// "const" crea una constante: un valor con nombre que no cambia.
const NUMERO_WHATSAPP = '5491176320746';


// ----------------------------------------------------------
// FUNCIONES DE AYUDA
// ----------------------------------------------------------

// Convierte un número (1 a 5) en estrellas. Ej: 4 → "★★★★☆"
function dibujarEstrellas(cantidad) {
  return '★'.repeat(cantidad) + '☆'.repeat(5 - cantidad);
}

// Crea en memoria la "tarjeta" HTML de una reseña.
// Usamos textContent (y no innerHTML) a propósito: así, si alguien
// escribe código en su comentario, se muestra como texto y no se ejecuta.
function crearTarjetaResena(resena) {
  const tarjeta = document.createElement('article');

  const puntaje = document.createElement('span');
  puntaje.textContent = dibujarEstrellas(resena.estrellas);
  puntaje.setAttribute('role', 'img');
  puntaje.setAttribute('aria-label', `${resena.estrellas} de 5 estrellas`);

  const comentario = document.createElement('blockquote');
  comentario.textContent = resena.comentario;

  const autor = document.createElement('p');
  autor.textContent = `— ${resena.nombre}, ${resena.nivel}`;

  tarjeta.append(puntaje, comentario, autor);
  return tarjeta;
}


// ----------------------------------------------------------
// 1. MOSTRAR LAS RESEÑAS (mejor puntuación primero)
// ----------------------------------------------------------

// "async" permite usar "await": esperar a que algo termine
// (como descargar un archivo) antes de seguir con la línea siguiente.
async function cargarResenas() {
  const lista = document.getElementById('lista-resenas');
  const resumen = document.getElementById('resenas-resumen');

  // try/catch: si algo falla adentro del "try", saltamos al "catch"
  // en vez de que se rompa toda la página.
  try {
    // fetch descarga el archivo; .json() lo convierte en una lista de JavaScript
    const respuesta = await fetch('data/resenas.json');
    if (!respuesta.ok) {
      throw new Error(`No se encontró el archivo (código ${respuesta.status})`);
    }
    const resenas = await respuesta.json();

    lista.innerHTML = ''; // borramos el "Cargando reseñas..."

    if (resenas.length === 0) {
      lista.textContent = 'Todavía no hay reseñas publicadas. ¡La tuya puede ser la primera!';
      return;
    }

    // ORDENAR: sort compara las reseñas de a dos (a y b).
    // - Primero por estrellas, de mayor a menor (b - a).
    // - Si empatan (la resta da 0), la más reciente va primero.
    resenas.sort((a, b) =>
      b.estrellas - a.estrellas || (b.fecha || '').localeCompare(a.fecha || '')
    );

    // PROMEDIO: reduce suma todas las estrellas; después dividimos por la cantidad.
    const suma = resenas.reduce((total, r) => total + r.estrellas, 0);
    const promedio = suma / resenas.length;
    const textoCantidad = resenas.length === 1 ? 'reseña' : 'reseñas';
    resumen.textContent = `★ ${promedio.toFixed(1)} de 5 · ${resenas.length} ${textoCantidad}`;

    // Agregamos una tarjeta por cada reseña, ya ordenadas
    for (const resena of resenas) {
      lista.appendChild(crearTarjetaResena(resena));
    }
  } catch (error) {
    console.error('Error al cargar las reseñas:', error);
    lista.textContent = 'No se pudieron cargar las reseñas en este momento.';
  }
}

cargarResenas();


// ----------------------------------------------------------
// 2. ENVIAR UNA RESEÑA NUEVA POR WHATSAPP
// ----------------------------------------------------------

const formulario = document.getElementById('form-resena');

// addEventListener: "cuando pase X, ejecutá esta función".
// Acá X es "submit", o sea, cuando tocan el botón Enviar.
formulario.addEventListener('submit', (evento) => {
  // Por defecto, un formulario recarga la página al enviarse. Lo evitamos.
  evento.preventDefault();

  // FormData lee todos los campos del formulario (por su atributo "name")
  const datos = new FormData(formulario);
  const estrellas = Number(datos.get('estrellas'));

  // `...` (comillas invertidas) permite meter variables con ${ } y saltos de línea
  const mensaje =
`¡Hola Flavito! Te dejo mi reseña para la web:

Nombre: ${datos.get('nombre')}
Nivel: ${datos.get('nivel')}
Puntuación: ${dibujarEstrellas(estrellas)} (${estrellas}/5)
Comentario: ${datos.get('comentario')}`;

  // encodeURIComponent convierte espacios, tildes y saltos de línea
  // al formato que acepta una dirección web (ej: espacio → %20)
  const url = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
  window.open(url, '_blank', 'noopener');

  formulario.reset(); // vacía el formulario
});


// ----------------------------------------------------------
// 3. MENÚ HAMBURGUESA (celular)
// ----------------------------------------------------------

const encabezado = document.querySelector('header');
const botonMenu = document.querySelector('.menu-boton');

// Abre o cierra el menú. "abrir" es true o false.
function cambiarMenu(abrir) {
  // classList.toggle(clase, condición): agrega la clase si es true, la saca si es false
  encabezado.classList.toggle('menu-abierto', abrir);
  botonMenu.setAttribute('aria-expanded', abrir);
  botonMenu.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
}

// Al tocar el botón ☰: si estaba cerrado lo abre, y viceversa
botonMenu.addEventListener('click', () => {
  const estaAbierto = encabezado.classList.contains('menu-abierto');
  cambiarMenu(!estaAbierto);
});

// Al tocar un enlace del menú, lo cerramos (si no, tapa la sección)
document.querySelectorAll('nav a').forEach((enlace) => {
  enlace.addEventListener('click', () => cambiarMenu(false));
});

// La tecla Escape también cierra el menú
document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') {
    cambiarMenu(false);
  }
});


// ----------------------------------------------------------
// 4. APARICIÓN AL BAJAR
// IntersectionObserver es un "vigilante": nos avisa cuando un
// elemento entra (o sale) de la pantalla. Mucho más eficiente que
// revisar la posición de todo cada vez que el usuario mueve el scroll.
// ----------------------------------------------------------

// ¿La persona pidió "reducir movimiento" en su dispositivo?
const prefiereMenosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefiereMenosMovimiento) {
  // Elegimos qué elementos van a aparecer (con selectores, como en CSS)
  const elementosAnimados = document.querySelectorAll(
    'main section h2, .grilla > article, .pasos li, .sobre-mi-fotos, ' +
    '.material-muestra, #preguntas details, #contacto, .nota-padres, .medios-pago'
  );

  const vigilante = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('visible');
        vigilante.unobserve(entrada.target); // ya apareció: dejamos de vigilarlo
      }
    });
  }, {
    threshold: 0.15,                  // avisar cuando se ve al menos el 15%
    rootMargin: '0px 0px -40px 0px',  // ...y un poquito antes del borde de abajo
  });

  elementosAnimados.forEach((elemento) => {
    // Posición del elemento entre sus "hermanos" (0, 1, 2...), máximo 4.
    // Sirve para que las tarjetas aparezcan una después de la otra.
    const hermanos = Array.from(elemento.parentElement.children);
    const posicion = Math.min(hermanos.indexOf(elemento), 4);
    elemento.style.setProperty('--retraso', `${posicion * 90}ms`);

    elemento.classList.add('aparecer');
    vigilante.observe(elemento);
  });
}


// ----------------------------------------------------------
// 5. BOTÓN FLOTANTE DE WHATSAPP
// Se muestra solo cuando la portada ya NO está en pantalla
// (mientras se ve la portada, ya está su propio botón).
// ----------------------------------------------------------

const botonFlotante = document.querySelector('.whatsapp-flotante');
const portada = document.getElementById('inicio');

const vigilantePortada = new IntersectionObserver(([entrada]) => {
  // [entrada] toma el primer (y único) elemento de la lista
  botonFlotante.classList.toggle('mostrar', !entrada.isIntersecting);
});

vigilantePortada.observe(portada);

