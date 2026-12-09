# flow

Una forma ordenada de construir tu producto con Claude.

Primero le cuentas a Claude qué quieres y él lo deja por escrito. Después
lo construye por partes pequeñas, y cada parte queda probada antes de
pasar a la siguiente. Todo queda guardado en tu proyecto, así que mañana
Claude sabe dónde quedó hoy sin que tengas que explicarle de nuevo.

No necesitas saber programar para usarlo.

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
encuentra cómo está hecho, cómo se prueba y qué partes son delicadas, por
ejemplo los pagos o el inicio de sesión.

Al terminar te cuenta en palabras sencillas qué encontró y qué preparó.
Si estás de acuerdo, respóndele **"acéptalo"**. Te deja un botón de
"Merge" en GitHub. Lo presionas y queda listo.

Durante esa preparación Claude no cambia tu producto ni toca tus datos.
Solo agrega documentos de organización.

## Usarlo todos los días

Empieza cada chat escribiendo `/resume`. Claude te dice dónde quedó todo
y qué recomienda hacer. Termina cada chat con `/wrap`, para que guarde lo
que hizo.

Entre esos dos, un chat hace un solo paso:

| Escribes | Claude hace esto |
|----------|------------------|
| `/align` | Te hace preguntas sobre tu idea, una a la vez, y escribe el plan |
| `/slice` | Divide el plan en partes pequeñas |
| `/build` | Construye una parte |
| `/verify` | La prueba en tu aplicación y guarda la evidencia |
| `/review-loop` | Revisa su propio trabajo y corrige los errores |
| `/ship` | Confirma que todo pasó y te la deja lista para aprobar |

No tienes que memorizar el orden. `/resume` siempre te dice cuál sigue.

Si Claude encuentra algo que solo tú puedes decidir, por ejemplo qué debe
ver un cliente, no adivina. Anota la pregunta con su recomendación y te
la muestra la próxima vez que escribas `/resume`.

Tú apruebas cada cambio con el botón "Merge" de GitHub. Claude nunca lo
aprueba por ti.

## Usarlo desde la nube

No hay nada más que instalar. Al preparar tu proyecto, los comandos
quedan guardados dentro del proyecto mismo. Por eso funcionan igual en
[claude.ai/code](https://claude.ai/code), en tu celular y en el
computador de cualquier persona de tu equipo.

1. Entra a claude.ai/code.
2. Elige tu proyecto.
3. Escribe `/resume`.

La única condición es haber presionado "Merge" después de `/flow:setup`.

## Que Claude trabaje solo

El siguiente nivel es que Claude tome la lista de pendientes, construya,
pruebe y apruebe los cambios sin que estés presente. Para eso tu proyecto
necesita cuatro cosas:

- Una copia de prueba de tus datos, para que Claude pruebe sin tocar los
  datos reales de tus clientes.
- Un usuario de prueba, para que Claude entre a tu aplicación sin usar
  tu contraseña.
- Un lugar seguro donde abrir la aplicación para probarla.
- Revisiones automáticas que corren cada vez que algo cambia.

`/flow:setup` revisa cuáles ya tienes. Las que falten quedan anotadas
como un plan en tu lista de pendientes, y Claude te ayuda a montarlas con
los mismos pasos de arriba.

El comando que hace trabajar a Claude solo todavía no está incluido.
Llega en la siguiente versión.

## Actualizar

Pega este mensaje en Claude Code:

> Actualiza el plugin flow y vuelve a correr /flow:setup.

Claude trae la versión nueva de los comandos y conserva todo lo que tú
cambiaste a mano.

## Para personas técnicas

- El plugin tiene un solo skill, `setup`. Los skills del flujo están en
  `workflow/` y `scripts/install-skills.mjs` los copia a
  `.claude/skills/` del proyecto, con un registro en
  `.claude/skills/.flow.json`. Van en el repositorio porque las sesiones
  en la nube no cargan plugins de un marketplace.
- Un skill propio del proyecto con el mismo nombre no se sobrescribe.
- Las reglas del proyecto están en `AGENTS.md`, sección "Workflow
  Adapter". Los skills la leen primero y la siguen.
- Requiere git 2.38 o más nuevo y Node 18 o más nuevo.
