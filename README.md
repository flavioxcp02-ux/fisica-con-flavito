# Física con Flavito — Web

🌐 **Publicada en:** https://flavioxcp02-ux.github.io/fisica-con-flavito/

Página web para promocionar clases particulares de física.

## Tecnologías
- HTML, CSS y JavaScript puro (sin frameworks ni compilación).

## Estructura
```
index.html        → contenido de la página
css/styles.css    → estilos
js/main.js        → interactividad (reseñas, formulario, menú, animaciones)
js/fisica.js      → fondo animado de la portada (órbitas de Kepler)
data/resenas.json → reseñas publicadas
assets/img/       → imágenes (foto, logo)
assets/icons/     → íconos SVG
```

## Cómo verla localmente
**Opción A (recomendada):** en VS Code, instalar la extensión *Live Server*,
clic derecho en `index.html` → *Open with Live Server*.

**Opción B:** desde la terminal, en esta carpeta:
```bash
python3 -m http.server 8000
```
y abrir http://localhost:8000

> Ojo: si abrís `index.html` con doble clic (dirección `file://...`), las reseñas
> no cargan. Usá siempre Live Server o la opción B.

## Cómo publicar una reseña
1. La reseña te llega por WhatsApp desde el formulario de la web.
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
3. Guardá. La página las ordena sola: más estrellas primero y, si empatan,
   la más reciente primero.

## Plan de etapas
- [x] 0. Preparación
- [x] 1. Contenido (HTML)
- [x] 2. Identidad visual
- [x] 3. Maquetación
- [x] 4. Celular primero (responsive)
- [x] 5. Interactividad
- [x] 6. Toque de física (animación)
- [x] 7. Contacto (WhatsApp; formulario por email descartado)
- [x] 8. Pulido (SEO, accesibilidad)
- [ ] 9. Publicación
