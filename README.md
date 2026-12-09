# Física con Flavito

**Sitio web de clases particulares online de física para secundaria y CBC.**

🌐 **Ver el sitio:** https://flavioxcp02-ux.github.io/fisica-con-flavito/

![Vista previa de Física con Flavito](assets/img/compartir.jpg)

---

## Sobre el proyecto

Página de una sola sección (*one-page*) para presentar mis clases de física y que
los alumnos (o sus madres y padres) puedan consultarme fácilmente por WhatsApp.

Tuve dos objetivos:

1. **Potenciar mis clases particulares**: tener una presencia online profesional
   que genere confianza y me ayude a conseguir alumnos.
2. **Aprender a trabajar con inteligencia artificial**, una habilidad cada vez
   más requerida, aplicándola a un proyecto real y propio.

## Cómo lo hice

Desarrollé el sitio **con asistencia de IA, usando
[Claude Code](https://claude.com/claude-code)**, trabajando por etapas:
estructura, diseño, maquetación, versión para celular, interactividad,
animación, SEO y publicación.

**Mi rol en el proyecto:**

- Definí los objetivos, el contenido, la identidad visual (paleta, tono) y las
  funcionalidades, y dirigí a la IA con instrucciones concretas en cada etapa.
- Tomé las decisiones de diseño y de negocio: qué mostrar en la portada, la
  primera clase gratis, los packs de clases, la sección de reseñas, el fondo
  animado de órbitas.
- Revisé y probé cada cambio en el navegador (computadora y celular) antes de
  aprobarlo, y pedí correcciones cuando algo no me convencía.
- Publiqué el sitio con Git y GitHub Pages, y lo mantengo.

## Funcionalidades

- 📱 **Diseño adaptable** (*responsive*): pensado primero para celular, con menú
  hamburguesa y encabezado fijo.
- 🪐 **Fondo animado con física real**: planetas que orbitan siguiendo las
  **leyes de Kepler** (se resuelve la ecuación de Kepler con el método de Newton),
  dibujados en un `<canvas>`.
- ⭐ **Reseñas de alumnos**: se cargan desde un archivo JSON y se ordenan de mayor
  a menor puntuación, con el promedio calculado automáticamente. Los alumnos
  envían su reseña por WhatsApp desde un formulario.
- 💬 **Contacto directo por WhatsApp**, con mensajes ya escritos según el botón
  (clase gratis, clase suelta, pack mensual) y botón flotante.
- ✨ **Animaciones al hacer scroll** con `IntersectionObserver`.
- ♿ **Accesibilidad**: HTML semántico, textos alternativos, navegación con
  teclado, enlace "saltar al contenido" y respeto por la preferencia de
  "reducir movimiento".
- 🔎 **SEO**: descripción para buscadores, datos estructurados (schema.org /
  JSON-LD) y vista previa al compartir el link en redes (Open Graph).

## Tecnologías

| | |
|---|---|
| **HTML5** | Estructura semántica |
| **CSS3** | Variables, Grid, Flexbox, `clamp()`, `color-mix()`, media queries, animaciones |
| **JavaScript** | DOM, eventos, `fetch` + JSON, `IntersectionObserver`, `ResizeObserver`, Canvas 2D |
| **GitHub Pages** | Hosting gratuito |

## Estructura

```
index.html          → contenido de la página
css/styles.css      → estilos
js/main.js          → reseñas, formulario, menú, animaciones al hacer scroll
js/fisica.js        → fondo animado de la portada (órbitas de Kepler)
data/resenas.json   → reseñas publicadas
assets/img/         → fotos e imágenes
assets/icons/       → favicon e íconos
```

---

## Guía de mantenimiento

### Ver la página en la compu

**Opción A (recomendada):** en VS Code, con la extensión *Live Server*,
clic derecho en `index.html` → *Open with Live Server*.

**Opción B:** desde la terminal, en esta carpeta:

```bash
python3 -m http.server 8000
```

y abrir http://localhost:8000

> Ojo: si abrís `index.html` con doble clic (dirección `file://...`), las reseñas
> no cargan. Usá siempre Live Server o la opción B.

### Publicar cambios

Cada `git push` actualiza el sitio automáticamente en 1 o 2 minutos:

```bash
git add .
git commit -m "Descripción del cambio"
git push
```

### Publicar una reseña

1. La reseña llega por WhatsApp desde el formulario de la web.
2. Agregala en `data/resenas.json`, respetando este formato (las reseñas van
   separadas por comas, y la última no lleva coma al final):

```json
[
  {
    "nombre": "Sofía M.",
    "nivel": "CBC",
    "estrellas": 5,
    "comentario": "El texto que te mandó el alumno.",
    "fecha": "2026-12-09"
  }
]
```

3. Guardá y publicá con `git push`. La página las ordena sola: más estrellas
   primero y, si empatan, la más reciente primero.

---

© 2026 Flavio Castillo
