# Cartografía de Firenze

Base: datos de OpenStreetMap descargados el 8 de diciembre de 2026 mediante Overpass API. Extensión: longitud 11.2425–11.2710, latitud 43.7625–43.7820. El plano corresponde a calles y volúmenes actuales, con una interpretación gráfica inspirada en los menús del Animus; no pretende reconstruir la planta de 1476.

Consulta utilizada:

```overpass
[out:json][timeout:60];
(
 way["building"](43.7625,11.2425,43.7820,11.2710);
 way["highway"](43.7625,11.2425,43.7820,11.2710);
 way["waterway"](43.7625,11.2425,43.7820,11.2710);
 way["natural"="water"](43.7625,11.2425,43.7820,11.2710);
);
out geom;
```

Proyección local lineal a un espacio de dibujo de 2000 × 1900 unidades. El área es pequeña; se prioriza la correspondencia visual y la colocación coherente de los marcadores. Las coordenadas de navegación se conservan separadas de cualquier transformación de la cámara.

`build_map.py` crea un SVG con geometría local y trazado de cubiertas. `raster_map.py` crea una textura WebP de 3000 × 2850 para que el móvil no tenga que dibujar miles de elementos vectoriales al desplazarse. La textura conserva la geometría del plano y añade sombras y rayado en las cubiertas.

La instantánea original se conserva comprimida en `data/cartography.osm.json.gz`. Para regenerar, descomprimirla a un JSON o descargar una nueva instantánea con la consulta y ejecutar:

```sh
python scripts/build_map.py /ruta/overpass.json
python scripts/raster_map.py /ruta/overpass.json
```

Los scripts de generación requieren Python y Pillow para la versión raster. No se ejecutan en el navegador ni son necesarios para publicar. La aplicación no solicita teselas ni llama a Overpass durante una visita.

Crédito obligatorio: **© OpenStreetMap contributors**. Datos bajo **Open Database License (ODbL) 1.0**. El mapa derivado se distribuye con esa atribución y su procedencia; las condiciones sobre la base de datos se conservan según ODbL. Fuentes: https://www.openstreetmap.org/copyright y https://opendatacommons.org/licenses/odbl/1-0/ .
