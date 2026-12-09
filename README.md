# flow

Un workflow para construir software con Claude Code. Primero se acuerda
por escrito qué se va a construir. Después Claude lo construye por fases,
una fase por chat, sin volver a preguntar lo que ya quedó escrito.

Todo vive en el repositorio: los planes, las decisiones y la evidencia de
cada prueba. Un chat nuevo lee esos archivos y sigue donde quedó el
anterior.

## Requisitos

- [Claude Code](https://claude.com/claude-code)
- Un proyecto en git con al menos un commit
- git 2.38 o más nuevo y Node 18 o más nuevo
- Recomendado: el repositorio en GitHub y `gh` instalado, para abrir pull requests

## Instalación

Dentro de Claude Code, en la carpeta de tu proyecto:

```
/plugin marketplace add <usuario>/flow
/plugin install flow@flow
```

Después, una sola vez por proyecto:

```
/flow:setup
```

`/flow:setup` no te entrevista. Lee tu código y encuentra el stack, los
comandos, los tests, dónde se despliega y qué partes son delicadas
(autenticación, pagos, base de datos). Con eso escribe:

| Archivo | Para qué sirve |
|---------|----------------|
| `AGENTS.md`, sección "Workflow Adapter" | Las reglas de tu proyecto que leen todos los pasos |
| `docs/plans/README.md` | El tablero: qué se hace ahora, qué sigue, qué está parado |
| `docs/decisions/DECISIONS.md` | Por qué el código hace lo que hace |
| `REVIEW_TRIAGE_LOG.md` | Qué se decidió sobre cada hallazgo de revisión |
| `context/` | Cómo funciona hoy cada parte del proyecto |

Lo deja en la rama `docs/flow-setup`, sin hacer push, para que lo leas
antes de aceptarlo. No cambia código y no arranca tu aplicación.

## Uso diario

Cada chat hace un solo paso y termina con `/flow:wrap`. El chat siguiente
empieza con `/flow:resume`.

| Paso | Comando | Qué hace |
|------|---------|----------|
| Empezar | `/flow:resume` | Dice dónde quedó todo y recomienda qué hacer |
| 1 | `/flow:align` | Te entrevista sobre una idea y escribe el plan |
| 2 | `/flow:slice` | Parte el plan en fases de un chat cada una |
| 3 | `/flow:build` | Construye una fase, con los tests primero, y abre un PR borrador |
| 4 | `/flow:verify` | Comprueba cada criterio en la aplicación real y guarda la evidencia |
| 5 | `/flow:review-loop` | Revisa el cambio, decide cada hallazgo y arregla lo que toca |
| 6 | `/flow:ship` | Comprueba todo, deja el PR listo y te dice cómo probarlo |
| Terminar | `/flow:wrap` | Guarda lo hecho en el plan y hace push |

Cuando Claude encuentra una pregunta que solo tú puedes responder, usa
`/flow:park`: escribe la pregunta con su recomendación en el plan y sigue
con otra cosa. `/flow:resume` te la muestra primero.

En este nivel tú haces el merge de cada PR. Claude nunca lo hace.

## Nivel autónomo

En el nivel autónomo Claude toma la cola del tablero, construye, prueba y
hace el merge sin que estés en el chat. Necesita una base de datos de
pruebas, cuentas de prueba, un lugar seguro donde correr la aplicación y
CI. `/flow:setup` revisa cuáles de esas piezas ya tienes y escribe un plan
con las que faltan (`docs/plans/autonomous-readiness.md`).

Los skills de ese nivel (`drive`, el merge propio y el agente `tester`)
todavía no están en este plugin.

## Actualizar

```
/plugin marketplace update flow
```

Volver a correr `/flow:setup` es seguro. Actualiza lo que escribió y
conserva lo que editaste a mano.
