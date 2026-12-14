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
   y una explicación corta de qué revisó.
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
Divide el plan, construye cada parte, la prueba, la revisa y la publica,
una tras otra, sin que estés presente.

Solo se detiene si necesita algo tuyo, y en ese caso te manda un aviso
con la pregunta y su recomendación. Cuando termina te cuenta qué quedó
publicado y cómo probarlo.

### Ir paso a paso

Un chat hace un solo paso y termina con `/wrap`.

| Escribes | Claude hace esto |
|----------|------------------|
| `/align` | La entrevista. Te hace preguntas, te pide la imagen si la hay, te muestra un dibujo de lo que entendió, escribe el plan y cierra el chat |
| `/slice` | Divide el plan en partes pequeñas |
| `/build` | Construye una parte y toma la foto del "antes" |
| `/verify` | La prueba en tu aplicación y toma la foto del "después" |
| `/review-loop` | Revisa su propio trabajo y corrige los errores |
| `/ship` | Confirma que todo pasó, te muestra el antes y el después, y lo publica |
| `/wrap` | Guarda lo que hizo en el chat |
| `/prepare` | Te acompaña, paso a paso, a dejar listo lo que Claude necesita para trabajar solo |

No tienes que memorizar el orden. `/resume` siempre te dice cuál sigue.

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
  contraseña.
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

## Usarlo desde la nube

No hay nada más que instalar. Al preparar tu proyecto, los comandos
quedan guardados dentro del proyecto mismo. Por eso funcionan igual en
[claude.ai/code](https://claude.ai/code), en tu celular y en el
computador de cualquier persona de tu equipo.

1. Entra a claude.ai/code.
2. Elige tu proyecto.
3. Escribe `/resume` o `/drive`.

## Actualizar

Pega este mensaje en Claude Code:

> Actualiza el plugin flow y vuelve a correr /flow:setup.

Claude trae la versión nueva de los comandos y conserva todo lo que tú
cambiaste a mano.

## Para personas técnicas

- El plugin tiene un solo skill, `setup`; `prepare` cierra con el dueño
  lo que setup encontró pendiente. Los skills del flujo están en
  `workflow/` y `scripts/install-skills.mjs` los copia a
  `.claude/skills/` del proyecto, con un registro en
  `.claude/skills/.flow.json`. Van en el repositorio porque las sesiones
  en la nube no cargan plugins de un marketplace.
- Un skill propio del proyecto con el mismo nombre no se sobrescribe.
- Las reglas del proyecto están en `AGENTS.md`, sección "Workflow
  Adapter": comandos, zonas delicadas, qué hace un merge y cómo se
  comprueba que el sitio sigue sano. Los skills la leen primero.
- Las revisiones que frenan un merge son los tests, `verify` en la
  aplicación real, la revisión de código en dos ejes y el CI, todas
  sobre el último commit. Claude hace squash merge con `gh`.
- `/drive` corre cada paso en un subagente nuevo y maneja un plan por
  chat. Esta versión la inicia una persona. No tiene protección contra
  dos ejecuciones al mismo tiempo, así que no la programes en horario.
- Requiere git 2.38 o más nuevo y Node 18 o más nuevo.
