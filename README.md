# Observatorio BB8 — web

https://rdeiscar.github.io/OBB8/

Web estática. La rama `main` guarda el código; la rama `gh-pages`, la web ya generada (carpeta `dist/`), que es lo que publica GitHub Pages.

- `src/` — estilos (`estilo.css`), interacción (`bb8.js`) y el cielo en WebGL (`cielo.js`).
- `herramientas/construir.mjs` — genera `dist/index.html`. Los textos se leen de `original/live/index.html`; las correcciones van en `herramientas/correcciones.mjs`.
- `herramientas/fotos.py`, `cielo.py`, `portada.py`, `videos.sh`, `estrellas.mjs` — preparan fotos, álbum, escena nocturna, vídeos y catálogo de estrellas.
- `original/live/index.html` — la página anterior, de donde salen los textos. Sus fotos están en el repositorio `ObservatorioBB8`.

## Órdenes

    npm run build                       # regenera la web
    npm run ver                         # la sirve en http://127.0.0.1:4188
    node herramientas/comprobar.mjs     # textos, enlaces, ficheros y astronomía
    URL_WEB=https://… npm run build      # dirección pública, para la imagen al compartir

## Añadir una astrofoto

1. Copie la foto a la carpeta de Astrofotos.
2. Añada su línea a la lista `T` de `herramientas/cielo.py` (fichero | título | fecha | astros | miniatura) y su equipo con `eq(...)`.
3. `python3 herramientas/cielo.py <Astrofotos> dist && npm run build` (necesita OpenCV, NumPy y Pillow).
