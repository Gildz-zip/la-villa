# La Villa · Masia del Rey

Web del plan del grupo en la Masia del Rey (Les Coves de Vinromà, Castelló).

- Publicada con GitHub Pages: https://gildz-zip.github.io/la-villa/
- Todo lo editable (fechas, reparto de habitaciones, estado, playlist) está en `js/data.js`.
- La música son pistas generadas en directo con Web Audio (`js/engine.js`). Para añadir canciones en mp3, súbelas a `music/` y añádelas a `playlist` en `js/data.js` con `type: "file"`.
- Fotos enlazadas del anuncio de Airbnb. Los planos son una estimación hecha a partir de las fotos y la vista de satélite.
- El logo (`assets/logo.svg`, `assets/mark.svg`, `assets/favicon.svg`) se genera con `tools/logo/build.js` (Node + opentype.js + fontTools; fuentes de @fontsource).
