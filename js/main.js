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
