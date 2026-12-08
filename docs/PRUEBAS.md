# Validación

## Comprobaciones automáticas

`npm test` comprueba la lógica de almacenamiento, la división íntegra del texto narrado, la atenuación, los enlaces con coordenadas y el flujo de la aplicación en un DOM simulado: entrada, mapa, búsqueda, fichas, imágenes, voz simulada, visitados, ajustes y pantalla completa alternativa.

`npm run check` comprueba catorce lugares únicos, textos de 170–210 palabras, coordenadas dentro de la extensión, veintiocho imágenes WebP, fuentes, enlaces locales, iconos, manifest y rutas del service worker.

Las imágenes del paquete se han validado a 1200 × 750 px. El audio decodificado tiene 90 segundos; fundido entre los segundos 84 y 90. Las voces de prueba son simuladas: no certifican la implementación de Safari o Android.

## Prueba necesaria en móviles reales

- iPhone/Safari y Android/Chrome: abrir con música y sin música; omitir intro; entrar, volver y abrir varias fichas sin duplicar la pista.
- Desplazamiento, pellizco, zoom, lectura de etiquetas y accesibilidad de los lugares cercanos en el mapa. Todos los lugares también son accesibles desde la lista.
- Carrusel: exactamente dos imágenes, desplazamiento horizontal, puntos de selección y etiquetas de foto/recreación.
- Escuchar los catorce relatos, pausar y reanudar. Probar nombres italianos y volumen de la voz. Verificar que la música queda tenue y vuelve al terminar o cancelar.
- Silenciar música durante una narración; comprobar que no vuelve a encenderse sola. Probar cambio de aplicación, llamada, bloqueo y regreso. No se garantiza escucha en segundo plano.
- Si el sistema interrumpe la música mientras narra, mantener la voz como prioridad. Ajustar el comportamiento real después de esa prueba.
- Marcar y desmarcar, recargar, filtrar visitados, probar almacenamiento privado/no disponible.
- Apple Maps y Google Maps: comprobar que cada destino corresponde al lugar real y que el recorrido a pie se calcula desde la app de mapas.
- Android: entrar y salir de pantalla completa. iPhone: ayuda para añadir a inicio y apertura desde el icono. La orientación no se fuerza si el sistema no lo permite.
- Texto grande, lector de pantalla, movimiento reducido, pantallas pequeñas y áreas seguras.

## Límite de esta sesión

No había un navegador de pruebas disponible en la sesión de implementación. Las comprobaciones automáticas no sustituyen una inspección visual real de las animaciones, el ajuste fino del mapa ni la escucha del sintetizador en los dispositivos objetivo. Antes de entregar el regalo, realizar las pruebas anteriores con la URL publicada.
