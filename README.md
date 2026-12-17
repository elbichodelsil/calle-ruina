# Calle Ruina · Ponferrada Fighters

Juego de lucha callejero ambientado en Ponferrada, con 8 luchadores, 7 escenarios y estos modos:

- **Historia** (arcade): vence a los otros 7 y a la Sombra Templaria en el castillo.
- **2 jugadores** en el mismo dispositivo (teclado, mando o pantalla táctil partida).
- **Online**: uno crea una sala y el otro entra con el código de 4 letras o con el enlace.
- **Práctica** contra un muñeco.

Se juega en el navegador, en el móvil (en horizontal) o en el ordenador. Es un solo archivo: `index.html`.

## Controles

| | Jugador 1 | Jugador 2 |
|---|---|---|
| Moverse / saltar / agacharse | W A S D | Flechas |
| Puño · Patada · Bloquear | F · G · H | J · K · L |
| Especial · Agarre | R · T | I · O |

Pausa con `Esc`. Jugando solo también valen las flechas y J K L I O.

## Editar el juego

El código está en `src/`:

- `core.js`: personajes (nombres, frases, historias, golpes) y la lógica de la pelea.
- `draw.js`: dibujo de luchadores y escenarios.
- `ui.js`: menús, controles, sonido y online.
- `faces.js`: las fotos de las caras.

Después de cambiar algo, ejecuta `python3 build.py` para regenerar `index.html`.

El modo online conecta los navegadores directamente con [PeerJS](https://peerjs.com). Con wifi suele funcionar; con datos móviles algunas compañías bloquean la conexión directa.
