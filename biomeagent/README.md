# La vida en español

Juego de tablero local para clases de español A1 por videollamada. Es una pequeña aventura de plastilina: un camino de 36 casillas recorre la casa, la ciudad, el mundo, la plaza del reloj, el jardín de gramática y el castillo final.

## Cómo ejecutar

Abre `index.html` en Chrome, Edge, Firefox o Safari. No requiere cuenta, servidor, instalación ni conexión a internet. Elige entre 2 y 8 jugadores y pulsa **¡A jugar!**.

La partida se guarda automáticamente en el navegador. Si la página se cierra, vuelve a abrirla y pulsa **Continuar partida**.

## Flujo de juego

1. La persona activa tira el dado.
2. La ficha salta por el camino y abre el reto de la casilla.
3. Las actividades objetivas se corrigen al pulsar **Comprobar** y aplican la recompensa de inmediato.
4. Las actividades orales se resuelven con los botones docentes de la tarjeta.
5. Tras la resolución, **Continuar** pasa el turno.

Si una ficha termina en una casilla ocupada, el **Duelo de casilla** se abre automáticamente antes de cualquier otro reto. Para mantener las rondas ágiles, ese duelo sustituye al reto normal de la casilla. La persona docente marca quién gana, un empate o la cancelación.

## Estrellas visibles

Cada cambio de estrellas es un evento explícito: muestra una banda grande, anima una estrella, reproduce un sonido y añade una línea a **Historial** con el motivo y el nuevo total.

- Una respuesta correcta suele otorgar 1 estrella.
- Un duelo ganado roba 1 estrella al rival; si el rival tiene 0, crea 1 estrella para el ganador.
- Nunca se roba más de 1 estrella ni se roba a alguien con 0.
- Un escudo bloquea un robo, se consume y queda registrado.
- Cartas de evento y ajustes docentes indican siempre por qué cambió el marcador.
- Al llegar a 5 estrellas se activa la ronda final. El resto recibe exactamente un último turno y después aparece el podio.

## Corrección automática

Los tipos `multiple`, `fill`, `transformation`, `wordOrder` y `matching` son autocorregibles. **Comprobar** muestra la solución y concede o niega la recompensa sin esperar aprobación docente. La normalización ignora mayúsculas, espacios repetidos, signos y acentos para evitar falsos negativos sencillos.

Los tipos `oral`, `duel` y `boss` son manuales. El bloque **Control docente / override** permanece disponible en todas las tarjetas como red de seguridad, pero está plegado y visualmente subordinado en los retos automáticos.

## Escudos y robos

- El escudo aparece en la ficha del jugador.
- Al intentar un robo, el escudo pulsa, bloquea el movimiento de la estrella y desaparece.
- El bloqueo se anuncia y se registra.
- Un robo válido transfiere exactamente 1 estrella del objetivo al ganador.

## Música y efectos

La música se genera en tiempo real con Web Audio: un bucle original a 100 BPM de acordes suaves, bajo, notas tipo marimba y percusión ligera. Empieza solo después de la interacción inicial para respetar las reglas de reproducción del navegador.

Los botones **♫** y **♪** controlan por separado la música y los efectos. Hay sonidos sutiles para dado, pasos, respuestas, estrellas, robos, escudos, duelos, ronda final y victoria.

## Control docente

El botón **✎** abre un cajón secundario con:

- `+1 estrella` y `−1 estrella`
- dar o quitar escudo
- mover `+1` o `−1`
- forzar duelo
- saltar turno
- pasar al siguiente turno

Dentro de cada reto también hay un panel plegable para aceptar o rechazar respuestas, ajustar estrellas o realizar un robo manual.

## Editar o añadir desafíos

El contenido está en `data.js`, agrupado dentro de `window.GAME_DATA.challenges`. Cada reto se crea con `q(...)`:

```js
q(
  "conjuga-36",        // id único
  "CONJUGA",           // categoría
  "fill",              // tipo de interacción
  "Yo ___ (venir).",   // tarea; acepta HTML sencillo
  "vengo",             // respuesta o lista de respuestas válidas
  {
    explanation: "Yo + venir → <strong>vengo</strong>.",
    teacherNote: "Atención a la forma irregular.",
    reward: 1,
    difficulty: 2
  }
)
```

Tipos disponibles:

- `multiple`: añade `options`.
- `fill` y `transformation`: campo de texto.
- `wordOrder`: añade `words`.
- `matching`: añade `pairs`.
- `oral`, `duel` y `boss`: evaluación manual.

Para aceptar variantes, usa una lista en `correctAnswers`, por ejemplo `['La voy a comprar.', 'Voy a comprarla.']`.

## Diseño y archivos

- `index.html`: pantallas, paneles y accesibilidad.
- `styles.css`: mundo de plastilina, camino, fichas, animaciones y responsive.
- `data.js`: banco de retos A1 y cartas de evento.
- `app.js`: turnos, autocorrección, duelos, estrellas, audio y ronda final.
- `assets/clay-world.png`: fondo original generado para este juego con un centro despejado y seis zonas escénicas.

El camino y los símbolos de categoría se dibujan con SVG y CSS para mantenerse nítidos. El fondo es un asset raster local; no se cargan recursos externos.

Atajos: barra espaciadora tira el dado cuando el turno está listo; Escape cierra el cajón docente o resuelve la tarjeta abierta como salto/cancelación.
