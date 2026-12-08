# Firenze · Tras los pasos de Ezio

Una experiencia para **Pablo y Laura**, pensada para recorrer Florencia con la memoria de *Assassin’s Creed II* y descubrir qué ocurrió realmente en sus calles.

Web estática para móvil, sin backend, sin cuentas y sin servicios de pago. Todo el código de la aplicación usa HTML, CSS y JavaScript nativos. Los paquetes de desarrollo se emplean únicamente en las pruebas.

## La experiencia

- Entrada de Abstergo con sincronización animada y elección inicial de música.
- Portada dedicada a Pablo y Laura con ilustración de Florencia.
- Mapa artístico construido con **6.551 huellas reales de edificios** de OpenStreetMap, desplazamiento, zoom con dos dedos y 14 marcadores.
- 14 fichas con **dos imágenes de 1200 × 750 px**: fotografía real y recreación artística con IA.
- Relatos originales en español de 193–208 palabras, integrando juego e historia, con fuentes enlazadas.
- Síntesis de voz del navegador, preferencia español de España, pausa, reanudación por frase y parada.
- Música de 90 segundos con fundido final de 6 segundos, repetición y volumen propio.
- Atenuación automática de la música durante el relato, ajustes independientes y efectos de interfaz.
- Búsqueda, filtros y recuerdos visitados guardados en el dispositivo.
- Enlaces a Apple Maps y Google Maps con coordenadas reales.
- Pantalla completa donde el navegador lo permite; ayuda para añadirla a la pantalla de inicio en iPhone.
- Diseño vertical, áreas seguras del iPhone y opción de movimiento reducido.

## Publicar en GitHub Pages

El sitio puede publicarse de dos formas; elegir solo una.

**Con el workflow incluido:** en GitHub, abrir `Settings → Pages → Build and deployment → Source` y elegir **GitHub Actions**. El workflow de `.github/workflows/pages.yml` valida el proyecto y publica los archivos estáticos cuando cambia `main`. Tras habilitar Pages, ejecutar el workflow desde `Actions → Validate and publish Firenze → Run workflow` si el primer intento se produjo antes de habilitarlo.

**Publicación directa, sin Actions:** seleccionar **Deploy from a branch**, rama **main**, carpeta **/ (root)**. El archivo `.nojekyll` permite servir los archivos sin Jekyll. En esta modalidad se puede eliminar el workflow de Pages para no mantener dos despliegues diferentes.

La URL prevista por la convención de GitHub Pages es `https://adiofi.github.io/firenzeabstergo/`. Solo debe considerarse publicada cuando GitHub confirme el despliegue y se compruebe la respuesta de esa URL.

No se necesitan claves, variables de entorno ni APIs de pago. Todas las rutas son relativas y respetan el subdirectorio del repositorio.

## Trabajar localmente

Para validar:

```sh
npm ci
npm test
npm run check
```

Para abrirla localmente, servir esta carpeta con un servidor HTTP estático; por ejemplo:

```sh
python3 -m http.server 8000
```

Abrir `http://localhost:8000`. Los módulos y el service worker necesitan HTTP/HTTPS; no abrir `index.html` con `file://`. Las funciones de pantalla completa e instalación dependen del navegador y del contexto de seguridad.

## Contenidos y recursos

- `data/places.js`: coordenadas, textos y fuentes de las catorce fichas.
- `assets/images/<id>-real.webp` y `<id>-recreacion.webp`: dos imágenes por lugar.
- `data/image-credits.json` y `docs/CREDITOS-IMAGENES.md`: autoría, procedencia y licencias.
- `assets/audio/ambiente.mp3`: fragmento aportado para el regalo, 90 segundos decodificados, 128 kb/s.
- `assets/skyline.webp`: ilustración de portada generada con IA.
- `assets/map.webp`: textura del plano que utiliza la web; `assets/map.svg`: versión vectorial de referencia.
- `docs/MAPA.md`: procedencia, proyección y regeneración del mapa.
- `docs/PRUEBAS.md`: comprobaciones y límites pendientes en dispositivos reales.
- `assets/fonts/*-OFL.txt`: licencias de las tipografías locales.

Los relatos diferencian expresamente los eventos de ficción de los hechos documentados. Las imágenes de recreación no son capturas oficiales ni reconstrucciones históricas certificadas.

## Audio y móviles

El primer toque habilita el audio. La música no puede iniciarse de forma fiable antes de la interacción en Safari o Chrome. La mezcla de música y voz depende del dispositivo: comprobarla en iPhone real; si iOS suspende el ambiente durante la síntesis, la voz sigue teniendo prioridad.

El control de volumen de narración utiliza la capacidad nativa del sintetizador y se aplica a la siguiente frase. Al reanudar puede repetirse la frase interrumpida. El volumen general continúa bajo el control físico del móvil. Al salir a otra aplicación se pausa el sonido y se recupera mediante un toque al volver.

El service worker conserva la interfaz y los recursos que se han cargado, pero no garantiza que todas las fotografías y la música estén disponibles sin conexión antes de haberlas abierto. Cambiar `VERSION` en `sw.js` cuando se actualicen recursos para renovar la caché.

## Créditos

Proyecto personal de fans, no oficial y sin afiliación con Ubisoft. *Assassin’s Creed* y sus elementos identificativos pertenecen a sus titulares. La música fue facilitada para este regalo; su incorporación no concede derechos de redistribución ajenos a los que tenga su titular. Las fotografías conservan sus licencias Creative Commons. Cartografía © OpenStreetMap contributors, ODbL 1.0. Ver las atribuciones incluidas antes de reutilizar recursos en otros proyectos.
