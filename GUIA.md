# Guía de flow en español

Esta guía explica cada comando con calma y traduce las palabras en inglés
que vas a ver en tu proyecto. Para instalar y empezar, mira el
[README](README.md).

Los nombres de los comandos (`/align`, `/build`…) se quedan en inglés a
propósito: así funcionan en todos los proyectos y nada se rompe. Claude te
habla en tu idioma.

## Los comandos, uno por uno

### `/resume` — ¿dónde quedamos?

- **Para qué:** empezar cualquier chat sin tener que recordar nada.
- **Cuándo:** al abrir cada chat nuevo.
- **Qué hace Claude:** lee el tablero, los planes y el trabajo a medio
  camino. Te cuenta cómo va todo y qué recomienda hacer.
- **Qué te pregunta:** una sola cosa: seguir con lo que va, escoger otro
  plan o traer algo nuevo o urgente. Si traes algo nuevo, lo pone en la
  lista sin que se pierda lo demás.

### `/ux-audit` — ¿se entiende cómo usarlo?

Prueba con `/ux-audit toda la aplicación` o escribe una meta como
`/ux-audit quiero cambiar mi reserva y comprobar la nueva fecha`.

Claude empieza donde empezaría esa persona. Te muestra qué vio primero,
dónde se escondía una acción, qué pasos sobraban y cómo supo que terminó.
Si una página cumple dos funciones que compiten, te explica quién gana y
quién pierde al darle más espacio a una. Separa lo que comprobó en la
aplicación de lo que dedujo del código y de lo que falta probar con gente.

Si hay dos formas razonables de organizar el trabajo, prepara dos bocetos
que puedes probar con el mismo ejemplo. Te recomienda uno o conservar lo
que tienes. Tú eliges la dirección. La revisión termina ahí, sin cambiar
la aplicación.

Al trabajar con `/align`, Claude ya tiene en cuenta la tarea afectada.
Un arreglo pequeño lleva una comprobación corta. Cuando cambia el
recorrido, comparan las opciones antes de construir. Al final ves cuánto
trabajo le toma a la persona y cómo sabe que terminó.

### `/align` — la entrevista

- **Para qué:** ponerse de acuerdo antes de construir, una sola vez y por
  escrito.
- **Cuándo:** cuando tienes una idea, un cambio o un error que arreglar y
  todavía no hay plan.
- **Qué hace Claude:** te hace preguntas, una a la vez, con su
  recomendación. Si tienes una imagen en la cabeza, te la pide o la dibuja
  contigo. Al final escribe el plan.
- **Qué te pregunta:** lo que deben ver tus usuarios, las reglas de tu
  negocio, el dinero, los riesgos y si puede publicar solo. Nada técnico.
- **Al terminar:** cierra el chat y te pide abrir uno nuevo. No construye
  nada.

### `/slice` — dividir el plan

- **Para qué:** partir el plan en pedazos pequeños que se pueden construir
  y mostrar uno por uno.
- **Qué te pregunta:** nada. Si quieres otro orden, se lo dices después.

### `/build` — construir una parte

- **Para qué:** construir un solo pedazo del plan.
- **Qué hace Claude:** primero escribe las pruebas, después el cambio, y
  toma la foto del "antes". Deja el trabajo guardado en una rama aparte,
  sin publicar.

### `/verify` — probarlo en tu aplicación

- **Para qué:** comprobar que el pedazo hace lo que el plan prometió, en
  la aplicación de verdad.
- **Qué hace Claude:** revisa cada punto del plan y anota la prueba de
  cada uno (una foto, un enlace, un resultado). Toma la foto del
  "después".
- **Ojo:** lo que no pudo probar queda marcado **BLOCKED** (bloqueado). No
  lo da por bueno.

### `/review-loop` — revisar su propio trabajo

- **Para qué:** que Claude lea su propio código como lo haría otra
  persona, y corrija lo que esté mal.
- **Qué hace Claude:** revisa dos cosas: si el código sigue las reglas del
  proyecto y si cumple el plan. Clasifica cada hallazgo y arregla solo lo
  importante. Máximo tres rondas.

### El probador — otro Claude intenta romperlo

- **Para qué:** que alguien que no vio cómo se construyó pruebe el
  pedazo, como lo haría un usuario.
- **Qué hace:** abre tu aplicación con la base de datos de prueba,
  revisa cada punto del plan, intenta romperlo y anota PASS (pasó), FAIL
  (falló) o BLOCKED (no se pudo probar) con la prueba de cada uno. No
  arregla nada: solo cuenta lo que vio.
- No es un comando que escribas: `/drive` lo llama antes de publicar.

### `/ship` — publicar

- **Para qué:** cerrar el pedazo y publicarlo.
- **Qué hace Claude:** confirma que todas las revisiones pasaron, te
  muestra el antes y el después, lo publica y comprueba que tu aplicación
  siga funcionando. Si después de publicar algo falla en producción,
  deshace su propia publicación.
- **Las pruebas no se pagan dos veces:** si lo que se publica es
  exactamente lo que ya pasó las pruebas, no se repiten. Si otro cambio
  entró en el medio, se corren completas en ese momento, sobre los dos
  cambios juntos. Si ahí fallan, Claude lo arregla antes de publicar
  cualquier otra cosa y te cuenta qué dos cambios chocaron.
- **Cuándo se detiene:** si falta algo que solo tú puedes hacer o ver, o
  si todavía no hay luz verde. Puedes darla escribiendo "publícalo" o
  "merge".

### `/wrap` — cerrar el chat

- **Para qué:** que mañana Claude sepa dónde quedó hoy.
- **Qué hace Claude:** anota lo que se hizo en el plan, actualiza el
  tablero, guarda y sube el trabajo, y te dice máximo tres cosas que
  esperan por ti. Termina pidiéndote abrir un chat nuevo con `/resume`.

### `/park` — dejar algo en espera

- **Para qué:** cuando Claude encuentra una pregunta que solo tú puedes
  responder, no adivina.
- **Qué hace Claude:** anota la pregunta, su recomendación y qué pasaría
  con cada respuesta. Te manda un aviso y sigue con otro plan. La pregunta
  te aparece la próxima vez que escribas `/resume`.
- Casi nunca lo escribes tú: los otros comandos lo usan solos.

### `/drive` — que Claude haga todo

- **Para qué:** no tener que ir paso a paso.
- **Qué hace Claude:** toma el primer plan de la lista y hace dividir,
  construir, probar, revisar, pasar por el probador y publicar una fase,
  sin que estés en el chat. Cada chat hace una sola fase: al terminar te
  pide abrir un chat nuevo y escribir `/drive` para la siguiente. Así no
  se acumula todo en un chat y gasta muchos menos tokens. Antes de empezar revisa que tenga lo
  que necesita; si falta algo, te lo dice y te da opciones.
- **Cuándo se detiene:** al terminar su fase, cuando el plan termina o
  cuando necesita algo tuyo.
- **Para ensayar:** `/drive dry run` solo te dice qué plan tomaría y por
  qué, sin hacer nada.

### `/prepare` — dejar listo lo que Claude necesita

- **Para qué:** que Claude pueda trabajar solo y sin riesgo.
- **Qué hace Claude:** te acompaña a montar lo que falta: acceso a
  GitHub desde tu computador y desde la nube, una base de datos de
  desarrollo, un usuario de prueba con el que Claude entra solo (también
  desde la nube, sin ver la contraseña), un lugar seguro para abrir la
  aplicación y, si tu producto cambia la estructura de la base de datos
  real, un botón para aprobar esos cambios desde el celular. También te
  propone los arreglos para que las revisiones automáticas no gasten de
  más.
- **Qué te pide:** solo lo que necesita tus manos (crear una cuenta,
  presionar "instalar", pegar una clave donde él no la ve), con los pasos
  exactos. Después de cada paso revisa que haya funcionado.

### `/flow:setup` — preparar el proyecto

- **Para qué:** dejar tu proyecto listo para usar los comandos. Se hace
  una vez.
- **Qué hace Claude:** lee el proyecto y escribe los documentos de
  organización. No cambia tu producto ni toca tus datos. Puedes correrlo
  otra vez para actualizar: conserva lo que cambiaste a mano.

## Glosario: las palabras en inglés que vas a ver

Los documentos que flow crea en tu proyecto usan algunos títulos en
inglés. Esto es lo que significan.

### El tablero (`docs/plans/README.md`)

| En inglés | Qué significa |
|-----------|---------------|
| Plans | Planes. El tablero con todo el trabajo |
| Now | Ahora. La fila de lo que se está haciendo, en orden |
| To try | Para probar. Lo que ya se publicó y te toca probar a ti, con pasos |
| Next | Después. Lo que se quiere hacer, sin orden todavía |
| Loose ends | Cabos sueltos. Cosas pequeñas que no necesitan plan |
| Parked | En espera. Lo que se decidió no hacer por ahora, con la razón |
| Done | Terminado |
| Next step | Siguiente paso |

### Dentro de un plan

| En inglés | Qué significa |
|-----------|---------------|
| Plan status | Estado del plan, en una línea |
| Overview | Resumen |
| Current State | Cómo está hoy |
| Goals / Non-Goals | Qué se busca y qué queda por fuera |
| The picture | La imagen de cómo debe verse |
| Decisions | Lo que tú decidiste en la entrevista, con fecha |
| What the agent decides alone, and where it stops | Qué decide Claude solo y dónde se detiene |
| Acceptance criteria | Cómo se comprueba que funciona |
| Test seams | Dónde se conectan las pruebas (técnico) |
| Implementation Plan / Phase | Las partes del plan / una parte |
| Owner checks | Lo que tú tienes que revisar |
| Open questions | Preguntas sin responder |
| Phase Log | Diario de lo que se hizo en cada parte |
| Merge | Si Claude puede publicar solo |

### Estados y revisiones

| En inglés | Qué significa |
|-----------|---------------|
| BLOCKED | Bloqueado: no se pudo probar, falta algo |
| Must-fix | Hay que arreglarlo sí o sí |
| Should-fix | Conviene arreglarlo ya, es barato |
| Acceptable-as-is | Se deja así, con la razón escrita |
| Ignore | No aplica |
| Declined / parked | No se arregla ahora: espera tu respuesta |

### Otros documentos

| En inglés | Qué significa |
|-----------|---------------|
| `AGENTS.md` → Workflow Adapter | Las reglas de tu proyecto que siguen los comandos |
| Sensitive areas | Zonas delicadas: pagos, inicio de sesión, datos |
| Ready for /drive | Lo que falta para que `/drive` trabaje sin riesgo |
| Paid runs | Lo que se cobra cada vez que corre en tu proyecto (previews, minutos de CI) |
| `DECISIONS.md` | Registro de decisiones que no se vuelven a discutir |
| `REVIEW_TRIAGE_LOG.md` | Registro de lo que se encontró en cada revisión |
| `context/` | Documentos que explican cómo funciona hoy cada parte |

### Palabras de programación que Claude puede mencionar

| En inglés | Qué significa |
|-----------|---------------|
| Branch (rama) | Una copia aparte del proyecto donde se trabaja sin tocar lo publicado |
| Commit | Guardar un cambio con una nota |
| Push | Subir lo guardado a GitHub |
| PR (pull request) | La solicitud para unir una rama con lo principal |
| Merge | Unir la rama con lo principal; casi siempre eso lo publica |
| CI | Revisiones automáticas que corren en GitHub en cada cambio |
| Deploy | Publicar la aplicación en internet |
| Preview | Una versión de prueba de la aplicación, con su propio enlace; en algunos hostings cada una se cobra |
