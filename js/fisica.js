// ==========================================================
// fisica.js — Fondo animado de la portada: ÓRBITAS
//
// Cuatro planetas giran alrededor de una estrella siguiendo las
// tres LEYES DE KEPLER (las mismas del movimiento planetario):
//
//  1ª ley: las órbitas son ELIPSES, con la estrella en uno de
//          sus FOCOS (no en el centro).
//  2ª ley: cada planeta va MÁS RÁPIDO cuando está cerca de la
//          estrella y más lento cuando está lejos.
//  3ª ley: T² ∝ a³  → los planetas más lejanos tardan MUCHO más
//          en dar una vuelta.
//
// Dibujamos sobre un <canvas>: un "lienzo" de píxeles donde
// JavaScript puede pintar líneas, círculos, elipses, etc.
// ==========================================================

const lienzo = document.querySelector('.fondo-fisica');
const pincel = lienzo.getContext('2d'); // el "pincel" con el que dibujamos en 2D

// Colores en formato r, g, b. En modo nocturno usamos la paleta
// nocturna (azul oscuro sobre fondo oscuro no se vería).
// matchMedia nos dice si el dispositivo está en modo oscuro.
const modoNocturno = window.matchMedia('(prefers-color-scheme: dark)');

const LINEAS_DIA = '20, 33, 61';      // #14213d azul
const LINEAS_NOCHE = '253, 255, 252'; // #fdfffc blanco
const ACENTO_DIA = '252, 163, 17';    // #fca311 naranja
const ACENTO_NOCHE = '167, 201, 87';  // #a7c957 verde pistacho

function colorLineas() {
  return modoNocturno.matches ? LINEAS_NOCHE : LINEAS_DIA;
}

function colorAcento() {
  return modoNocturno.matches ? ACENTO_NOCHE : ACENTO_DIA;
}

// Período (segundos por vuelta) del planeta más cercano.
// Los demás se calculan con la 3ª ley de Kepler.
const PERIODO_INTERIOR = 9;

// Cada planeta: tamaño relativo de la órbita (a), excentricidad (e:
// 0 = círculo, cerca de 1 = elipse muy "estirada"), inclinación de
// la elipse en grados, tamaño del punto y si es naranja.
const PLANETAS = [
  { a: 0.20, e: 0.10, giro: -20, radio: 3.5, naranja: false, fase: 0.0 },
  { a: 0.34, e: 0.45, giro: 25,  radio: 5,   naranja: true,  fase: 2.0, conVelocidad: true },
  { a: 0.50, e: 0.15, giro: -40, radio: 4,   naranja: false, fase: 4.0 },
  { a: 0.70, e: 0.30, giro: 10,  radio: 3,   naranja: false, fase: 1.0 },
];

let ancho = 0;
let alto = 0;
let estrella = { x: 0, y: 0 };  // posición de la estrella (foco de las elipses)
let escala = 0;                 // cuántos píxeles vale "a = 1"
let tiempo = 0;
let ultimoInstante = null;
let animando = false;


// ----------------------------------------------------------
// TAMAÑO DEL LIENZO
// El canvas tiene dos tamaños: el que ocupa en pantalla (CSS) y la
// cantidad real de píxeles. En pantallas "retina" hay 2 o 3 píxeles
// reales por cada píxel CSS (devicePixelRatio); si no lo tenemos en
// cuenta, el dibujo se ve borroso.
// ----------------------------------------------------------
function ajustarTamano() {
  const densidad = window.devicePixelRatio || 1;
  ancho = lienzo.clientWidth;
  alto = lienzo.clientHeight;
  lienzo.width = ancho * densidad;
  lienzo.height = alto * densidad;
  pincel.setTransform(densidad, 0, 0, densidad, 0, 0);

  if (ancho < 860) {
    // Celular: la estrella arriba a la derecha (en el margen, sin tapar
    // el título), órbitas según el ancho de la pantalla
    estrella = { x: ancho * 0.88, y: 40 };
    escala = ancho;
  } else {
    // Compu: la estrella entre el texto y la foto
    estrella = { x: ancho * 0.6, y: alto * 0.5 };
    escala = alto;
  }
}


// ----------------------------------------------------------
// FÍSICA: dónde está cada planeta en el tiempo t
//
// Para una elipse no hay una fórmula directa de la posición en el
// tiempo: hay que resolver la ECUACIÓN DE KEPLER
//
//     M = E − e · sen(E)
//
// M (anomalía media) crece parejo con el tiempo; E (anomalía
// excéntrica) es el ángulo que necesitamos. La resolvemos con el
// método de Newton: arrancamos con un valor aproximado y lo
// corregimos unas pocas veces hasta que da exacto.
// ----------------------------------------------------------
function resolverKepler(M, e) {
  let E = M;
  for (let i = 0; i < 6; i++) {
    E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  }
  return E;
}

function periodo(planeta) {
  // 3ª ley de Kepler: T ∝ a^(3/2)
  return PERIODO_INTERIOR * Math.pow(planeta.a / PLANETAS[0].a, 1.5);
}

// Gira un punto (x, y) un ángulo dado
function girar(x, y, angulo) {
  return {
    x: x * Math.cos(angulo) - y * Math.sin(angulo),
    y: x * Math.sin(angulo) + y * Math.cos(angulo),
  };
}

function estadoPlaneta(planeta, t) {
  const a = planeta.a * escala;
  const b = a * Math.sqrt(1 - planeta.e ** 2);   // semieje menor
  const n = (2 * Math.PI) / periodo(planeta);    // velocidad angular media
  const E = resolverKepler(n * t + planeta.fase, planeta.e);
  const giro = planeta.giro * Math.PI / 180;

  // Posición medida desde la estrella (el foco), antes de girar la elipse
  const x = a * (Math.cos(E) - planeta.e);
  const y = b * Math.sin(E);

  // Velocidad: derivada de la posición respecto del tiempo
  const dE = n / (1 - planeta.e * Math.cos(E));
  const vx = -a * Math.sin(E) * dE;
  const vy = b * Math.cos(E) * dE;

  const posicion = girar(x, y, giro);
  const velocidad = girar(vx, vy, giro);
  return {
    x: estrella.x + posicion.x,
    y: estrella.y + posicion.y,
    vx: velocidad.x,
    vy: velocidad.y,
  };
}


// ----------------------------------------------------------
// DIBUJO
// ----------------------------------------------------------
function dibujarOrbita(planeta) {
  const a = planeta.a * escala;
  const b = a * Math.sqrt(1 - planeta.e ** 2);
  const giro = planeta.giro * Math.PI / 180;

  // El CENTRO de la elipse no es la estrella: está corrido a·e
  // (la distancia del centro al foco)
  const corrimiento = girar(-a * planeta.e, 0, giro);

  pincel.beginPath();
  pincel.ellipse(estrella.x + corrimiento.x, estrella.y + corrimiento.y, a, b, giro, 0, Math.PI * 2);
  pincel.setLineDash([5, 7]);  // línea punteada
  pincel.lineWidth = 1.2;
  pincel.strokeStyle = `rgba(${colorLineas()}, 0.14)`;
  pincel.stroke();
  pincel.setLineDash([]);
}

function dibujarEstrella() {
  // Resplandor: un degradé circular de naranja a transparente
  const resplandor = pincel.createRadialGradient(estrella.x, estrella.y, 0, estrella.x, estrella.y, 28);
  resplandor.addColorStop(0, `rgba(${colorAcento()}, 0.45)`);
  resplandor.addColorStop(1, `rgba(${colorAcento()}, 0)`);
  pincel.fillStyle = resplandor;
  pincel.beginPath();
  pincel.arc(estrella.x, estrella.y, 28, 0, Math.PI * 2);
  pincel.fill();

  pincel.fillStyle = `rgba(${colorAcento()}, 0.95)`;
  pincel.beginPath();
  pincel.arc(estrella.x, estrella.y, 7, 0, Math.PI * 2);
  pincel.fill();
}

// Flecha de velocidad: se alarga cerca de la estrella (va más rápido)
// y se acorta lejos. ¡Es la 2ª ley de Kepler a la vista!
function dibujarVelocidad(x, y, vx, vy) {
  const escalaFlecha = 0.35;
  const xFin = x + vx * escalaFlecha;
  const yFin = y + vy * escalaFlecha;
  const direccion = Math.atan2(vy, vx);

  pincel.strokeStyle = `rgba(${colorAcento()}, 0.75)`;
  pincel.fillStyle = `rgba(${colorAcento()}, 0.75)`;
  pincel.lineWidth = 2;

  pincel.beginPath();
  pincel.moveTo(x, y);
  pincel.lineTo(xFin, yFin);
  pincel.stroke();

  // Punta de la flecha: un triangulito girado según la dirección
  pincel.beginPath();
  pincel.moveTo(xFin, yFin);
  pincel.lineTo(xFin - 8 * Math.cos(direccion - 0.4), yFin - 8 * Math.sin(direccion - 0.4));
  pincel.lineTo(xFin - 8 * Math.cos(direccion + 0.4), yFin - 8 * Math.sin(direccion + 0.4));
  pincel.closePath();
  pincel.fill();
}

function dibujarPlaneta(planeta, estado) {
  if (planeta.conVelocidad) {
    dibujarVelocidad(estado.x, estado.y, estado.vx, estado.vy);
  }
  pincel.beginPath();
  pincel.arc(estado.x, estado.y, planeta.radio, 0, Math.PI * 2);
  pincel.fillStyle = planeta.naranja ? `rgba(${colorAcento()}, 0.9)` : `rgba(${colorLineas()}, 0.45)`;
  pincel.fill();
}

function dibujarTodo() {
  pincel.clearRect(0, 0, ancho, alto);
  PLANETAS.forEach(dibujarOrbita);
  dibujarEstrella();
  PLANETAS.forEach((planeta) => dibujarPlaneta(planeta, estadoPlaneta(planeta, tiempo)));
}


// ----------------------------------------------------------
// BUCLE DE ANIMACIÓN
// requestAnimationFrame le pide al navegador que ejecute la función
// antes de pintar el próximo cuadro (~60 veces por segundo).
// Sumamos el tiempo real entre cuadros (dt) para que la velocidad
// sea la misma en una compu rápida o en un celular lento.
// ----------------------------------------------------------
function cuadro(instante) {
  if (!animando) return;

  const dt = ultimoInstante === null ? 0 : Math.min((instante - ultimoInstante) / 1000, 0.05);
  ultimoInstante = instante;
  tiempo += dt;

  dibujarTodo();
  requestAnimationFrame(cuadro);
}

function empezar() {
  if (animando) return;
  animando = true;
  ultimoInstante = null;
  requestAnimationFrame(cuadro);
}

function detener() {
  animando = false;
}


// ----------------------------------------------------------
// PUESTA EN MARCHA
// ----------------------------------------------------------

// ¿La persona pidió "reducir movimiento"? Entonces dibujamos todo
// quieto (las órbitas y los planetas en su lugar), sin animar.
const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ResizeObserver avisa cuando cambia el tamaño de un elemento
// (por ejemplo, si giran el celular o achican la ventana).
new ResizeObserver(() => {
  ajustarTamano();
  dibujarTodo();
}).observe(lienzo);

if (!reducirMovimiento) {
  // Solo animamos mientras la portada está en pantalla: si el usuario
  // bajó, no tiene sentido gastar batería dibujando algo que no se ve.
  new IntersectionObserver(([entrada]) => {
    if (entrada.isIntersecting) {
      empezar();
    } else {
      detener();
    }
  }).observe(lienzo);
}

// Si el usuario cambia entre modo claro y oscuro con la página abierta,
// redibujamos (importa sobre todo si la animación está quieta)
modoNocturno.addEventListener('change', dibujarTodo);
