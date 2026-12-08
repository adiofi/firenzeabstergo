# Firenze · Sonido, entrada y mapas · propuesta para validar

Regalo para Pablo y Laura. Seguimos en diseño; no se ha implementado la web.

## Audio preparado

- Fuente: videoplayback.m4a, facilitada en esta conversación. Se conserva intacta.
- Salida: firenze-ambiente-90s.mp3, estéreo, 44,1 kHz, 128 kb/s.
- Fragmento: desde 00:00 hasta 01:30.
- Fundido lineal de salida de 01:24 a 01:30, hasta silencio.
- Microfundido de entrada de 20 ms para evitar clics. Sin normalización ni cambios de velocidad.
- La duración del contenido decodificado es 90 segundos. El contenedor MP3 puede mostrar unas centésimas más por el relleno del codificador.
- Al finalizar se vuelve al inicio. Es un bucle con caída a silencio, no un empalme musical continuo ni un crossfade entre final e inicio.

## Entrada propuesta

1. Al abrir aparece la pantalla Abstergo, con geometría blanca tenue y la opción «Toca para sincronizar». Alternativa secundaria: «Entrar sin música».
2. El toque inicia la música y una secuencia breve de aproximadamente 2–3 segundos; después da paso automáticamente a la portada ya aprobada.
3. La portada conserva «Firenze · Tras los pasos de Ezio», la dedicatoria a Pablo y Laura y «Iniciar recuerdo» para entrar al mapa.
4. La misma reproducción continúa entre pantallas sin reiniciarse al navegar. La introducción no se repite al cerrar fichas ni al volver al mapa.
5. Se puede omitir la animación y se respeta la preferencia de movimiento reducido.

El arranque con sonido sin interacción previa no es fiable en Safari ni Chrome. El toque inicial forma parte del diseño para habilitar el audio; una página puede aparecer automáticamente, pero no puede garantizar música audible al cargar.

## Panel de sonido

- Acceso visible con icono y nombre «Sonido» desde portada, mapa y ficha.
- Interruptor «Música de fondo» independiente del resto del audio.
- Control «Volumen de música». Valor inicial propuesto: 30 %.
- Control «Volumen de narración». Valor inicial propuesto: 80 %; depende de las voces del dispositivo y queda pendiente de prueba en iPhone.
- «Atenuar música al narrar», activado inicialmente.
- Las preferencias se guardan por dispositivo. No se modifica el volumen general del teléfono.
- Si la música está apagada, iniciar o terminar la narración nunca la vuelve a activar.
- La música se controlará mediante Web Audio y ganancia propia, en vez de depender solo del volumen de un elemento HTML de audio en iOS. La voz nativa del navegador se controla por separado: no es una pista de audio que se pueda mezclar dentro de Web Audio.

## Música durante la voz

- Al comenzar una narración, reducir suavemente la música al 12 % del nivel elegido por la persona: con música al 30 %, equivale aproximadamente a una ganancia de 3,6 % del máximo. Son valores de partida para escuchar y ajustar, no una calibración perceptiva.
- Bajada propuesta: 0,25 segundos. Recuperación del volumen: 1,2 segundos después del final, cancelación o error.
- Si se narra por bloques, mantener la atenuación entre bloques, sin subidas y bajadas en cada párrafo.
- Al pausar la voz, recuperar el ambiente con suavidad; al reanudar, volver a atenuarlo.
- La música sigue su bucle en segundo plano de la interfaz, sin volver al principio cada vez que se inicia un relato.
- La mezcla simultánea de música y síntesis de voz debe verificarse en iPhone/Safari y Android/Chrome. Si el dispositivo interrumpe la música al hablar, alternativa funcional: pausarla mientras dura la narración y recuperarla al terminar. No prometer mezcla simultánea hasta esa prueba.
- El cambio de volumen de la voz puede necesitar aplicarse al siguiente bloque de lectura según el sintetizador. No mostrar un control que parezca funcionar si el dispositivo lo ignora: recurrir al volumen físico del teléfono en ese caso.

## Narración de las fichas

- Voz del navegador, preferencia español de España cuando esté disponible. No MP3 narrados ni servicios externos.
- Botón «Escuchar relato», pausa/reanudación y opción de detener. Sin duración exacta ni barra para saltar a un segundo concreto.
- Al cerrar la ficha o elegir otra, detener la voz anterior y restaurar la música si seguía activada.
- Una animación de ondas, si se usa, será un indicador de estado, no un medidor de la señal real del sintetizador.

## Abrir el lugar en mapas

- Botón «Abrir en mapas» dentro de cada ficha, diferenciado de «Marcar como visitado».
- En iPhone: menú con «Mapas de Apple» y «Google Maps», más cancelar.
- En Android: Google Maps como opción principal. No mostrar Apple Maps como si fuese una app instalada en Android.
- Usar enlaces con coordenadas o identificador preciso del lugar; no inferir ubicaciones a partir del mapa artístico.
- Estos enlaces no necesitan un backend ni una API de rutas pagada. La navegación la realiza la aplicación o web externa.
- Al salir de la web hacia mapas, pausar la voz y el ambiente. Al regresar, conservar la ficha y las preferencias; ofrecer reanudar mediante un toque si el navegador lo requiere. No prometer reproducción con pantalla bloqueada o en segundo plano.

## Mantener lo acordado

14 lugares; dos imágenes por ficha, 1200 × 750 px, 8:5. Estética Animus en marfil, grafito y rojo. Compatibilidad objetivo: Safari en iPhone y Chrome en Android. Sin backend. Los mockups son imágenes estáticas y sus porcentajes de volumen ilustran la propuesta.

## Referencias técnicas

- Inicio de audio y gesto de usuario: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay
- Volumen de voz: https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance/volume
- Ganancia de música: https://developer.mozilla.org/en-US/docs/Web/API/GainNode
- Enlaces de Apple Maps: https://developer.apple.com/documentation/mapkit/unified-map-urls
- Enlaces de Google Maps: https://developers.google.com/maps/documentation/urls/get-started
