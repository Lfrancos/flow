# flow

Una forma ordenada de construir tu producto con Claude.

Tú decides qué quieres. Claude lo escribe, lo construye, lo prueba, te
muestra que funciona y lo publica. Todo queda guardado en tu proyecto,
así que mañana Claude sabe dónde quedó hoy sin que le expliques de nuevo.

No necesitas saber programar para usarlo.

## La idea en un minuto

1. **Una entrevista.** Le cuentas tu idea a Claude. Él te hace preguntas,
   una a la vez, hasta que los dos tienen claro qué se va a construir.
   Si tienes una imagen en la cabeza, se la muestras. Puedes dibujar
   encima de una foto de tu aplicación, pegar un boceto hecho a mano, o
   pedirle a Claude que la dibuje y corregirlo hasta que sea esa.
   Al final Claude te cuenta lo que entendió y te muestra un dibujo de
   lo que se está imaginando: "voy a poner esta tarjeta aquí, cambiar
   esta página y crear esta otra", con un dibujo por cada pantalla que
   toca (uno solo si es una sola), o un diagrama del proceso si es algo
   que no se ve. Si tú te imaginabas otra cosa, lo
   corriges sobre el dibujo hasta que sea eso.
2. **Un plan escrito.** Claude deja por escrito lo que acordaron: qué se
   construye, qué queda por fuera, y cómo se va a comprobar que funciona.
3. **Claude construye, por partes.** Cada parte se prueba en tu
   aplicación antes de pasar a la siguiente.
4. **Claude te muestra que funciona.** Con fotos del antes y el después,
   y una explicación corta de qué revisó. Además, un probador que no vio
   cómo se construyó intenta romperlo en tu aplicación antes de publicar.
5. **Claude lo publica.** No te pide permiso para cosas técnicas que no
   tienes por qué entender. Revisar que el código esté bien es trabajo de
   él.

## Cuándo te pregunta Claude y cuándo no

Claude solo te detiene cuando tu respuesta cambia algo.

**Te pregunta:**

- Qué deben ver o poder hacer tus usuarios.
- Reglas de tu negocio, dinero, y riesgos para los datos reales.
- Si va a tocar una zona delicada, como los pagos o el inicio de sesión.
  Te lo pregunta una sola vez, durante la entrevista, y te explica qué
  podría salir mal.

**No te pregunta:**

- Cómo construirlo, qué herramienta usar o cómo organizar el código. Lo
  decide él y deja anotada la razón.
- Si puede publicar un cambio normal que ya pasó todas las revisiones.

## Qué puede frenar una publicación

Solo tres cosas:

1. **Una revisión falló.** Eso lo arregla Claude. No te lo pasa a ti.
2. **Falta algo que solo tú puedes hacer o ver.** Por ejemplo, una clave
   que solo tú tienes, un pago real que hay que probar, o un diseño que
   solo tú puedes juzgar. Claude te dice qué es, por qué no puede hacerlo
   él y qué tienes que hacer exactamente. Siempre algo que puedes hacer
   desde el celular: responder, aprobar con un toque o pegar una clave.

### Cambios en tu base de datos real, aprobados desde el celular

Cuando una parte nueva necesita cambiar la estructura de tu base de
datos real (por ejemplo, una tabla nueva), Claude no te pide que
corras nada en tu computador. Te cuenta qué se agrega y por qué, y tú
respondes "dale" desde el celular. Con eso Claude lanza el cambio en
GitHub, revisa que haya funcionado y sigue. Si tu plan de GitHub lo
permite, en vez de escribir "dale" tocas **Aprobar** en la app de
GitHub.

Ese botón protege tus datos solo: rechaza cualquier cambio que borre o
cambie lo que ya existe, y la clave que usa no puede borrar la base de
datos. La clave la guardas tú una sola vez en GitHub, donde Claude no
la ve. `/prepare` te guía para montarlo.
3. **Todavía no hay luz verde.** La luz verde queda acordada en la
   entrevista. También puedes darla en cualquier momento escribiendo
   "publícalo" o "merge".

Si escribes "publícalo" y todo está en orden, Claude lo publica. Si falta
algo de los puntos 1 o 2, te explica qué falta en una o dos frases.

Después de publicar, Claude revisa que tu aplicación siga funcionando. Si
algo se rompió, lo devuelve a como estaba y te avisa.

## Qué necesitas

- Claude Code, en la aplicación de escritorio o en la terminal.
- Tu proyecto abierto en Claude Code.
- Tu proyecto guardado en GitHub. Si no lo está, pídeselo a Claude:
  "sube este proyecto a GitHub".

## Instalarlo, una sola vez

Abre tu proyecto en Claude Code y pega este mensaje:

> Instala el plugin flow desde el repositorio Lfrancos/flow de GitHub.

Claude hace la instalación. Si te pide permiso para ejecutar un comando,
acepta. Después cierra ese chat y abre uno nuevo.

Si trabajas desde la nube (claude.ai/code o el celular), donde los
plugins no se instalan, pega esto en su lugar:

> Clona github.com/Lfrancos/flow en una carpeta temporal y sigue las
> instrucciones de su skills/setup/SKILL.md para preparar este proyecto.

<details>
<summary>Si prefieres escribir los comandos tú</summary>

```
claude plugin marketplace add Lfrancos/flow
claude plugin install flow@flow
```

</details>

## Prepararlo en tu proyecto, una sola vez

En un chat nuevo escribe:

```
/flow:setup
```

Claude lee tu proyecto completo. No te hace un cuestionario. Él solo
encuentra cómo está hecho, cómo se prueba, cómo se publica y qué zonas
son delicadas.

Al terminar te cuenta en palabras sencillas qué encontró y qué preparó.
Si estás de acuerdo, respóndele **"acéptalo"**. Claude lo guarda en tu
proyecto. No tienes que presionar nada en GitHub.

Durante esa preparación Claude no cambia tu producto ni toca tus datos.
Solo agrega documentos de organización y los comandos de abajo.

## Los comandos

Empieza cada chat con `/resume`. Claude te dice dónde quedó todo y qué
recomienda hacer.

Hay dos formas de trabajar.

### Dejar que Claude haga todo: `/drive`

La entrevista termina en su propio chat: Claude guarda el plan y te pide
abrir un chat nuevo. Ahí escribes `/drive` y Claude se encarga del resto.
Divide el plan, construye una parte, la prueba, la revisa y la publica,
sin que estés presente.

Cada chat de `/drive` hace una sola parte (una fase) y se detiene. Al
final te deja una línea: abre un chat nuevo y escribe `/drive` otra vez
para la parte siguiente. Así cada chat empieza liviano y no arrastra todo
lo anterior, que es lo que más gasta.

Solo se detiene si necesita algo tuyo, y en ese caso te manda un aviso
con la pregunta y su recomendación. Cuando termina te cuenta qué quedó
publicado y cómo probarlo.

### Ir paso a paso

Un chat hace un solo paso y termina con `/wrap`.

| Escribes | Claude hace esto |
|----------|------------------|
| `/ux-audit` | Recorre la aplicación o una tarea, señala posibles tropiezos y compara dos caminos cuando hay una decisión de diseño. No cambia el producto |
| `/align` | La entrevista. Te hace preguntas, te pide la imagen si la hay, te muestra un dibujo de lo que entendió, escribe el plan y cierra el chat |
| `/slice` | Divide el plan en partes pequeñas |
| `/build` | Construye una parte y toma la foto del "antes" |
| `/verify` | La prueba en tu aplicación y toma la foto del "después" |
| `/review-loop` | Revisa su propio trabajo y corrige los errores |
| (el probador) | Otro Claude, que no vio cómo se construyó, prueba la parte en tu aplicación e intenta romperla |
| `/ship` | Confirma que todo pasó, te muestra el antes y el después, y lo publica |
| `/wrap` | Guarda lo que hizo en el chat |
| `/prepare` | Te acompaña, paso a paso, a dejar listo lo que Claude necesita para trabajar solo |

Prueba con `/ux-audit ¿Puede alguien que llega por primera vez cambiar
la fecha de una reserva y saber si quedó guardada?` También puedes pedir
una revisión de toda la aplicación. En los cambios de pantalla habituales,
`/align` ya incluye la revisión de la tarea. No tienes que pedirla aparte.

No tienes que memorizar el orden. `/resume` siempre te dice cuál sigue.

Cada comando explicado con calma, y lo que significan las palabras en
inglés que vas a ver en tu proyecto, están en la [guía en español](GUIA.md).

### Cuando Claude necesita algo tuyo

Si en medio del trabajo aparece una pregunta que solo tú puedes
responder, Claude no adivina. La anota con su recomendación y sigue con
otra cosa. Te la muestra la próxima vez que escribas `/resume`.

## Qué necesita `/drive` para funcionar bien

Para trabajar solo y sin riesgo, Claude necesita estas cosas:

- **Acceso a tu proyecto en GitHub**, desde tu computador y desde la
  nube. Si tu proyecto está en la cuenta de tu empresa o en una segunda
  cuenta, Claude también necesita permiso en esa cuenta.
- **Una base de datos de desarrollo**: una copia aparte, con datos
  inventados, para no tocar los datos reales de tus clientes.
- **Un usuario de prueba**, para entrar a tu aplicación sin usar tu
  contraseña. Claude entra con él solo, también desde la nube: si la
  contraseña está guardada en GitHub, donde Claude no la ve, un robot de
  GitHub entra por él, hace la prueba y le cuenta qué vio. Así Claude no
  te pide que entres tú a probar.
- **Un lugar seguro donde abrir la aplicación.**
- **Un botón de aprobación para tu base de datos real**, si tu producto
  cambia su estructura. Así esos cambios no esperan tu computador.

`/flow:setup` revisa cuáles ya tienes. Para las que falten escribe
`/prepare`: Claude hace él mismo todo lo que puede, y a ti solo te pide
lo que necesita tus manos (crear una cuenta, presionar "instalar",
pegar una clave en un lugar donde él no la ve), con los pasos exactos.
Después de cada paso revisa que haya funcionado.

`/drive` también lo revisa antes de empezar, mientras estás en el chat.
Si falta algo, no lo intenta a ciegas: te dice qué falta y te da tres
opciones:

1. **Montarlo ahora con Claude** (lo recomendado).
2. **Trabajar sobre la base de datos real de tu proyecto, bajo tu
   propio riesgo.** Se puede, pero no lo recomendamos. Si lo eliges,
   Claude solo lee y agrega filas marcadas como prueba, nunca cambia ni
   borra lo que ya estaba, no cambia la estructura de la base sin
   preguntarte, y al final borra sus filas de prueba.
3. **Seguir sin eso.** Claude construye igual, pero se detiene antes de
   publicar lo que no pudo probar.

## Lo que cuesta plata

Algunas cosas se cobran cada vez que corren: construir una versión de
prueba de tu aplicación (un preview) en el hosting, y los minutos de las
revisiones automáticas en GitHub cuando el repositorio es privado y se
pasa de lo gratis del mes. Claude las corre solo cuando una revisión las
necesita:

- **Un preview por tanda de cambios**, nunca uno por cada ajuste
  pequeño. En Vercel, `/prepare` deja puesto que se construya uno solo
  cuando Claude lo pide para revisar algo o para mostrártelo.
- **Los cambios a un PR listo se suben juntos**, una vez, porque cada
  subida vuelve a correr las revisiones.
- **Nada se repite sobre código que ya pasó.** Si un PR ya pasó las
  pruebas y entra igual a la rama principal, no se vuelven a correr. Si
  otro PR entró en el medio, sí corren, completas y en ese mismo
  momento: dos cambios que pasan solos y se rompen juntos se detectan
  al publicar, nunca al día siguiente.
- **Los arreglos pequeños de un mismo chat van en un solo PR**, porque
  cada PR paga su propia revisión y su propia publicación.

`/flow:setup` anota en el Workflow Adapter qué cuesta plata en tu
proyecto (la línea "Paid runs") y qué le falta a tu CI para no
gastar de más. `/prepare` te propone los arreglos en un pull request.

## Usarlo desde la nube

No hay nada más que instalar. Al preparar tu proyecto, los comandos
quedan guardados dentro del proyecto mismo. Por eso funcionan igual en
[claude.ai/code](https://claude.ai/code), en tu celular y en el
computador de cualquier persona de tu equipo.

1. Entra a claude.ai/code.
2. Elige tu proyecto.
3. Escribe `/resume` o `/drive`.

## Actualizar

No tienes que hacer nada. `/flow:setup` deja en tu proyecto una tarea
de GitHub que una vez por semana revisa si flow tiene una versión nueva.
Si la hay, abre una propuesta de cambio (un pull request) con los
comandos nuevos, y la próxima vez que escribas `/resume` Claude te dice
que está lista. Respondes "dale" y Claude la publica.

Así, una mejora que hagas al flow mientras trabajas en un proyecto
llega sola a todos los demás.

Para que GitHub deje abrir esa propuesta, el proyecto necesita activado
"Allow GitHub Actions to create and approve pull requests" (Settings,
Actions, General). `/flow:setup` te avisa si falta.

Si quieres la versión nueva ya, pega en Claude Code:

> Actualiza el plugin flow y vuelve a correr /flow:setup.

Claude trae la versión nueva de los comandos y conserva todo lo que tú
cambiaste a mano.

## Mejorar el flow

El flow vive en este repositorio y en ningún otro lado. Cada proyecto
tiene una copia de los comandos que se actualiza sola, y sus reglas
propias (comandos, zonas delicadas, cómo se publica) en la sección
"Workflow Adapter" de su `AGENTS.md`.

Cuando algo del flow se pueda hacer mejor, el cambio se hace aquí, con
un pull request a este repositorio, y no en la copia de un proyecto: una
copia editada a mano deja de recibir actualizaciones. Lo que solo
aplica a un proyecto va en su Workflow Adapter.

## Para personas técnicas

- El plugin tiene un solo skill, `setup`; `prepare` cierra con el dueño
  lo que setup encontró pendiente. Los skills del flujo están en
  `workflow/`, el agente `tester` en `agents/`, y
  `scripts/install-skills.mjs` los copia a `.claude/skills/` y
  `.claude/agents/` del proyecto, con un registro en
  `.claude/skills/.flow.json`. Van en el repositorio porque las sesiones
  en la nube no cargan plugins de un marketplace.
- Un skill propio del proyecto con el mismo nombre no se sobrescribe,
  salvo con `--adopt <nombres>`: así un proyecto que copió el flujo a
  mano pasa a recibir las actualizaciones (git guarda el texto viejo).
- `.github/workflows/flow-update.yml` (plantilla en
  `skills/setup/templates/`) corre el instalador cada semana y abre un
  PR `chore/flow-update` cuando hay cambios.
- `workflow/prepare/scripts/ci-scope.mjs` es la regla de CI compartida:
  decide si un PR es solo documentación y si un push a la rama principal
  trae exactamente el código que su PR ya pasó (compara el hash del
  árbol de git, guardado como estado del commit). Ante cualquier duda
  corre todo. Sus pruebas: `node --test tests/ci-scope.test.mjs`, que
  también corren solas en cada PR de este repositorio
  (`.github/workflows/test.yml`; gratis, el repositorio es público).
- Pasos por tamaño: `slice` marca cada fase `small` o `full`; una fase
  pequeña se salta `verify` y el probador es su prueba real.
- Después de su propio merge, `ship` revisa producción (el deploy y los
  errores de la hora anterior contra los de después) y deshace el
  merge si algo se rompió: rollback instantáneo donde el adapter lo
  permite, y siempre un PR que revierte.
- Las reglas del proyecto están en `AGENTS.md`, sección "Workflow
  Adapter": comandos, zonas delicadas, qué hace un merge y cómo se
  comprueba que el sitio sigue sano. Los skills la leen primero.
- Las revisiones que frenan un merge son los tests, `verify` en la
  aplicación real, la revisión de código en dos ejes y el CI, todas
  sobre el último commit. Claude hace squash merge con `gh`.
- `/drive` corre cada paso en un subagente nuevo y hace una sola fase
  por chat; la fase siguiente empieza en un chat nuevo, para que el
  contexto (y el gasto de tokens) no crezca fase tras fase. Normalmente la inicia una persona. Solo se puede programar en
  horario si el adapter nombra un chequeo de arranque ("Unattended
  runs") que impida dos ejecuciones al mismo tiempo.
- Requiere git 2.38 o más nuevo y Node 18 o más nuevo.
