# Guion para Teleprompter · Video de YouTube: IA local en producción en Chrome

- **Formato:** Charla técnica grabada con diapositivas (20 slides) + 3 demos en vivo.
- **Duración estimada grabada:** ~20 a 24 minutos (lectura a ~135 palabras/min + pausas en los 3 demos).
- **Convenciones para teleprompter:**
  - Todo lo que va entre `[CORCHETES EN MAYÚSCULAS]` **NO se lee en voz alta**: son señales de slide, demo, clic, pausa o acción en pantalla.
  - Los saltos de línea cortos facilitan la lectura cómoda a distancia en el teleprompter.
- **URL para grabar:** `http://localhost:8080/slides-lifecycle/index.html?lang=es` (o publicado en `https://seagomezar.github.io/web-technologies-content/slides-lifecycle/index.html?lang=es`).

---

## Preparación antes de presionar REC (no leer)

- [ ] **Servidor de dos orígenes obligatorio para Demo 03 (`iframe-passport`):** ejecuta `npm run serve` en la raíz del proyecto. Eso levanta en paralelo `http://localhost:8080` (host padre) y `http://localhost:8081` (sonda cross-origin). Nunca grabes Demo 03 desde `file://`.
- [ ] **Versión de Chrome:** Chrome **148+** en escritorio (`LanguageModel` ya es estable en la web; **Chrome 149+** agrega soporte oficial de 5 idiomas: `en`, `es`, `ja`, `de`, `fr`). `Summarizer`, `Translator` y `LanguageDetector` son estables desde Chrome 138.
- [ ] **Flags opcionales para mostrar las 6 APIs en Demo 01:**
  - Si tu equipo no supera los requisitos de hardware para pruebas locales: `chrome://flags/#optimization-guide-on-device-model` → **Enabled BypassPerfRequirement**.
  - Para incluir las APIs en Developer Trial en Demo 01: `chrome://flags/#proofreader-api` y (en Canary 153+) `chrome://flags/#semantic-embedder-api`.
- [ ] **Diagnóstico rápido pre-grabación:** abre `chrome://on-device-internals` → pestaña **Broker State** y confirma que Gemini Nano está `available` (evita descargar varios gigabytes en plena grabación).
- [ ] **Presentación limpia:** abre `http://localhost:8080/slides-lifecycle/index.html?lang=es`, pulsa `F` para pantalla completa y `C` para ocultar la barra inferior de controles.
- [ ] **Pestañas listas:** ten abiertos o listos para abrir desde las slides 06, 10 y 14 los 3 demos (`model-concierge.html`, `stream-garden.html`, `iframe-passport.html`).

---

## ACTO 1 · Antes del primer token (Slides 01–06)

`[SLIDE 01 · PORTADA — CÁMARA + DIAPOSITIVAS]`

Si ya probaste las APIs de inteligencia artificial integrada de Chrome, sabes que el "Hola mundo" ocupa tres líneas de JavaScript.
`Summarizer`, `Translator` y `LanguageDetector` llevan estables desde Chrome 138, y la Prompt API —`LanguageModel`— llegó a estable en la web en Chrome 148.

Pero llevar IA local a producción empieza mucho antes del primer token.
Llamar a `prompt()` es la parte fácil.
Producción es manejar descargas de varios gigabytes sin congelar la experiencia, dejar que el usuario aborte una respuesta a mitad de frase sin dejar fugas de VRAM, y configurar permisos cuando tu aplicación corre dentro de un `iframe` de otro origen.

Soy Sebastián Gómez, Google Developer Expert en Web Technologies.
En los próximos minutos vamos a recorrer esos tres pilares con cuatro patrones de código ejecutables, tres demos en vivo y, al final, un prompt auditor de regalo para que revises tu propio repositorio.

`[SLIDE 02 · MEME: ¿POR QUÉ create() AL CARGAR ROMPE PRODUCCIÓN?]`

Este es el error número uno cuando un equipo pasa del tutorial a su aplicación real:
pegar `await LanguageModel.create()` dentro de `DOMContentLoaded` o de un `useEffect` al montar la página.

En tu laptop donde Gemini Nano ya está en disco parece que todo va bien.
En la computadora de un usuario real cae como esa caja gigante encima del navegador.

`[CLIC 1 · APARECE "SIN GESTO DEL USUARIO FALLA"]`

Primero: cuando el modelo todavía no está descargado, Chrome no permite iniciar una descarga multi-giga en segundo plano.
Si llamas a `create()` sin que exista un gesto real activo —`navigator.userActivation.isActive`—, Chrome rechaza la promesa de inmediato con `NotAllowedError`.

`[CLIC 2 · APARECE "REQUISITOS ESTRICTOS DE HARDWARE"]`

Segundo: hoy los modelos fundacionales de Chrome corren únicamente en escritorio.
Piden al menos 22 gigabytes libres en disco para descargar —y Chrome borra el modelo automáticamente si el espacio libre baja de 10 gigabytes—, además de una GPU con más de 4 gigas de VRAM o 16 gigas de RAM con 4 núcleos de CPU.

Tu aplicación no puede asumir que el modelo existe.
Tiene que degradar con elegancia y ofrecer un camino alterno en móvil, en otros navegadores o en equipos sin soporte.

`[SLIDE 03 · ANIMACIÓN: availability() ES UNA FSM DE 4 ESTADOS]`

Por eso la disponibilidad en Built-in AI no es un booleano.
Es una máquina de estados explícita de cuatro valores exactos:
`unavailable`, `downloadable`, `downloading` y `available`.

Como muestra la animación, el flujo correcto siempre arranca sondeando con `availability()`.
Ese método jamás dispara descargas ni bloquea la pantalla.

`[CLIC 1 · APARECE "MISMAS OPCIONES EN AMBOS PASOS"]`

Aquí va una regla que ahorra dolores de cabeza:
pasa exactamente el mismo objeto de opciones a `availability()` y luego a `create()`.
Si consultas disponibilidad para texto en inglés y luego creas la sesión pidiendo español o audio, el estado real puede no coincidir.

`[CLIC 2 · APARECE "PRIVACIDAD EN TRANSLATOR"]`

Y un detalle importante en la API de traducción:
`Translator.availability()` reporta a propósito `downloadable` en pares de idiomas que tu origen todavía no ha creado, incluso si otro sitio ya bajó ese paquete antes.
Chrome hace eso para evitar que una página use los idiomas instalados del usuario para hacer *fingerprinting*.

`[SLIDE 04 · CÓDIGO #1: SONDEO SEGURO CON availability()]`

Veamos el primer patrón de código.
Arriba declaras tus opciones base una sola vez: `expectedInputs` y `expectedOutputs`.
Desde Chrome 149 tanto `LanguageModel` como `Summarizer` soportan oficialmente cinco idiomas en escritorio: inglés, español, japonés, alemán y francés.

`[CLIC 1 · RESALTA feature detection + availability(opts) + fallback]`

Primero verificas `'LanguageModel' in self` —recuerda que el antiguo `window.ai` quedó atrás— y consultas `LanguageModel.availability(opts)`.
Si el resultado es `unavailable`, sea por hardware, por móvil o por política de seguridad, entras directo a tu *fallback* sin lanzar errores en consola.

`[CLIC 2 · RESALTA RAMA downloadable]`

Si el estado es `downloadable`, pintas un botón claro para que el usuario decida activar la IA local.
Solo si ya está en `available` o `downloading` preparas el panel.
Hasta aquí no hemos descargado un solo byte.

`[SLIDE 05 · CÓDIGO #2: GESTO DE USUARIO Y downloadprogress]`

Ahora supongamos que el usuario hace clic en tu botón "Habilitar IA local".
Lo primero dentro del *handler* del clic es comprobar `navigator.userActivation.isActive`.
Ten cuidado de no encadenar varios `await` lentos antes de llamar a `create()`, porque la ventana de activación transitoria del navegador expira.

`[CLIC 1 · RESALTA create({ ...opts, signal })]`

Llamas a `LanguageModel.create()` reutilizando exactamente las mismas `opts` del sondeo y pasando un `signal` de `AbortController`, para que el usuario pueda cancelar incluso si la descarga tarda.

`[CLIC 2 · RESALTA monitor(m) Y downloadprogress]`

El callback `monitor(m)` te entrega el evento `downloadprogress`.
Por privacidad, Chrome nunca expone el tamaño exacto en bytes: `e.loaded` viene normalizado de `0` a `1` y `e.total` siempre vale `1`.
Así que el porcentaje siempre es `Math.round(e.loaded * 100)`.
Y la especificación garantiza al menos dos eventos —`0` y `1`— incluso cuando el modelo ya estaba en disco.

`[CLIC 3 · RESALTA catch (err)]`

En el `catch` distingues dos casos concretos:
`NotAllowedError` si faltó gesto o lo bloqueó `Permissions-Policy`, y `NetworkError` si se cayó la red a mitad de descarga.

`[SLIDE 06 · DEMO 01 EN VIVO — MODEL CONCIERGE]`

Probemos estos dos patrones en vivo con el Demo 01: Model Concierge.

`[DEMO 01 · CLIC EN "ABRIR DEMO 01 ↗" PARA ABRIR model-concierge.html]`

Fíjate en dos cosas apenas abre la pestaña.
La página ya cargó y el contador de sesiones creadas está en cero.
No lanzamos ninguna descarga sorpresa.

`[ACCIÓN: PULSAR "Check Browser APIs" (#inspect) Y SEÑALAR LAS 6 FILAS DEL TABLERO]`

Ahora pulso **Check Browser APIs**.
El tablero consulta `availability()` sobre las seis APIs de Chrome Built-in AI:
`LanguageModel`, `Summarizer`, `LanguageDetector`, `Translator` pidiendo el par español a inglés, `Proofreader` y `SemanticEmbedder`.
Cada fila muestra el estado exacto de este navegador sin descargar nada.

`[ACCIÓN: PULSAR "Create Session" EN LA FILA DE LanguageModel Y SEÑALAR EL RESULTADO]`

Ahora hago clic explícito en **Create Session** sobre `LanguageModel`.
Como viene de un gesto real, Chrome crea la sesión, comprobamos el contrato y el bloque `finally` la destruye de inmediato.
Sesiones creadas igual a sesiones destruidas: cero fugas.

---

## ACTO 2 · Streaming, AbortController y memoria (Slides 07–10)

`[SLIDE 07 · MEME: STREAMING SIN FRENO = FUGA DE VRAM Y CUOTA]`

Pasemos al segundo gran problema en producción.
Ya creaste tu sesión correctamente y comenzaste a hacer *streaming* de tokens.
¿Qué ocurre si olvidas el interruptor rojo de la pared?

`[CLIC 1 · APARECE "RESPUESTA ETERNA SIN STOP"]`

Primero: en IA local la inferencia corre directo en la GPU o CPU del usuario.
Si el modelo arrancó por un camino equivocado y no hay un botón de cancelar conectado a `AbortController`, el usuario queda atrapado viendo tokens inútiles que además consumen su `contextWindow`.

`[CLIC 2 · APARECE "ESPERAR AL GC CUESTA GPU"]`

Segundo: nunca dependas del *garbage collector* para liberar memoria de video.
Cada sesión abierta retiene recursos en GPU o RAM hasta que ejecutes explícitamente `session.destroy()`.
Si abres una sesión nueva cada vez que abren un modal sin destruir la anterior, terminas acumulando sesiones zombis hasta chocar con `OperationError`.

`[SLIDE 08 · CÓDIGO #3: promptStreaming, AbortController Y finally]`

Este bloque resuelve los dos problemas de una sola vez.
Creas un `AbortController` nuevo por cada turno y pasas su `signal` tanto a `LanguageModel.create()` como a `session.promptStreaming()`.

`[CLIC 1 · RESALTA for await (const chunk of stream)]`

`promptStreaming()` devuelve de forma síncrona un `ReadableStream` de texto.
Cada `chunk` es un delta incremental, así que lo vas sumando a `out.textContent`.
Nunca sobrescribas todo el texto ni hagas `innerHTML += chunk`.

`[CLIC 2 · RESALTA catch Y err.name !== 'AbortError']`

Aquí hay un detalle muy bien diseñado en la especificación de la Prompt API:
cuando abortas con `signal`, Chrome corta la generación al instante y además revierte ese par de prompt y respuesta del historial de la sesión, protegiendo tu cuota de `contextWindow`.
En tu `catch`, si el error es `AbortError`, no muestras una alerta roja: conservas el texto parcial que ya apareció en pantalla y sigues adelante.

`[CLIC 3 · RESALTA pagehide Y finally { session?.destroy(); }]`

Y dos piezas que cierran toda fuga posible:
`finally { session?.destroy(); }` garantiza liberar VRAM haya éxito, cancelación o fallo.
Y enlazar `ctrl.abort()` al evento `pagehide` —jamás al viejo `unload`— limpia todo al salir de la página sin romper el *Back/Forward Cache* de Chrome.

`[SLIDE 09 · DIAGRAMA: HIGIENE DE SESIÓN Y RENDERIZADO SEGURO]`

Antes del segundo demo, tres decisiones de arquitectura que conviene tener claras.

Primera: el patrón de sesión base con `clone()`.
`LanguageModel` conserva historial entre llamadas.
Cuando el usuario entra a tu espacio de IA, pre-calientas una sola `baseSession` limpia con tus `initialPrompts`, clonas para cada tarea independiente con `base.clone({ signal })` y destruyes cada clon en `finally`.
Las APIs de tarea única como `Summarizer` o `Translator` no guardan historial, así que puedes reutilizar la misma instancia mientras el panel esté abierto.

`[CLIC 1 · APARECE "2. CUOTA DE CONTEXTO"]`

Segunda: actualiza los nombres de cuota si vienes de prototipos anteriores.
En `LanguageModel` web ya no existe `inputQuota`:
hoy lees `session.contextUsage` y `session.contextWindow`, mides con `measureContextUsage()` y escuchas el evento `contextoverflow`.
Si un solo prompt rebasa la ventana completa, Chrome lanza `QuotaExceededError` exponiendo `.requested` y `.contextWindow`.

`[CLIC 2 · APARECE "3. SALIDA SIN XSS"]`

Tercera: trata siempre la salida de un modelo local como texto no confiable.
Hacer `innerHTML += chunk` reparsea todo el HTML en cada token y abre puertas a XSS cuando una etiqueta maliciosa llega partida en dos chunks.
Para texto plano usa `textContent`; para Markdown en vivo combina `streaming-markdown` con la Sanitizer API o `DOMPurify` sobre el texto acumulado.

`[SLIDE 10 · DEMO 02 EN VIVO — STREAM GARDEN]`

Veamos esto funcionando en el Demo 02: Stream Garden.

`[DEMO 02 · CLIC EN "ABRIR DEMO 02 ↗" PARA ABRIR stream-garden.html]`

Tenemos el camino nativo con `LanguageModel.promptStreaming()` y un modo de ensayo determinista para repetir el corte exacto cuando quieras.

`[ACCIÓN: INICIAR EL STREAM Y, TRAS APARECER LAS PRIMERAS PALABRAS, PULSAR "Cancel (AbortController)"]`

Arranco el stream… empiezan a entrar los deltas… y pulso **Cancelar** justo a mitad de la frase.

`[PAUSA 2s — SEÑALAR TEXTO PARCIAL, ESTADO ABORTED Y CONTADOR DE SESIONES]`

Mira los tres resultados en pantalla:
el texto que el usuario ya leyó se conserva intacto;
la máquina de estados pasó a `aborted` con `AbortSignal.aborted` en `true`, sin banner rojo de error;
y el bloque `finally` corrió `destroy()`, dejando cero sesiones activas.

---

## ACTO 3 · Fronteras entre orígenes (Slides 11–14)

`[SLIDE 11 · MEME: "EN MI PESTAÑA FUNCIONA… EN EL IFRAME NO."]`

Tercer acto, y el problema que más sorprende cuando llevas un componente de IA a producción real:
en tu pestaña principal todo corre sin problemas, pero en cuanto un portal corporativo, un CMS o un micro-frontend incrusta tu app en un `iframe` de otro origen, la IA desaparece.

`[CLIC 1 · APARECE "BLOQUEO SILENCIOSO POR DISEÑO"]`

No es un bug de tu JavaScript.
Todas las APIs de Built-in AI nacen con una política de permisos predeterminada de `self`:
solo la pestaña principal y los `iframe` del mismo origen tienen pase.
Un `iframe` *cross-origin* queda parado en la puerta por seguridad.

`[CLIC 2 · APARECE "DOS SEÑALES CLARAS EN EL HIJO"]`

Y el síntoma confunde muchísimo si no lo esperas:
dentro del `iframe`, `availability()` devuelve simplemente `unavailable` —igual que si el equipo no tuviera GPU— y llamar a `create()` rechaza con `NotAllowedError`.

`[SLIDE 12 · ANIMACIÓN: DELEGACIÓN CROSS-ORIGIN CON Permissions-Policy]`

Para abrir esa puerta de forma controlada existe `Permissions-Policy`.
Cada API tiene su propio token: `language-model`, `summarizer`, `translator`, `language-detector` y `proofreader`.
Así puedes permitir traducción en un widget sin darle acceso completo al Prompt API.

`[CLIC 1 · APARECE "INTERSECCIÓN ESTRICTA"]`

Como ves en la animación, el permiso efectivo siempre es la intersección de dos capas:
la cabecera HTTP `Permissions-Policy` del servidor anfitrión y el atributo `allow` en la etiqueta `<iframe>`.
Un `iframe` nunca puede concederse un permiso que el documento padre no tiene autorizado.

`[CLIC 2 · APARECE "¿Y LOS WEB WORKERS?"]`

Y esta misma arquitectura responde una duda muy frecuente:
¿por qué todavía no podemos usar Built-in AI dentro de Web Workers?
Porque hoy los Web Workers no tienen un documento responsable sobre el cual Chrome pueda evaluar `Permissions-Policy`.

`[SLIDE 13 · CÓDIGO #4: CABECERA HTTP, allow E INSPECCIÓN]`

Veamos las tres capas en un solo bloque.
Primero, en la respuesta HTTP del host, declaras `Permissions-Policy: language-model=(self "https://widget.example")`.
Nombra siempre el origen exacto; evita usar comodín `*` en producción.

`[CLIC 1 · RESALTA <iframe allow="language-model">]`

Segundo, en el HTML del padre delegas explícitamente el token en `<iframe allow="language-model">`.
Si necesitas varias APIs las separas con punto y coma, y si quieres revocar el permiso incluso a un `iframe` de tu mismo origen escribes `allow="language-model 'none'"`.

`[CLIC 2 · RESALTA document.permissionsPolicy || document.featurePolicy]`

Tercero, dentro del `iframe` puedes diagnosticar el permiso sin descargar ningún modelo.
En Chrome estable el objeto disponible hoy es `document.featurePolicy`, mientras `document.permissionsPolicy` avanza detrás de flags experimentales.
Con ese *fallback* defensivo llamas a `allowsFeature('language-model')` y distingues en un milisegundo un bloqueo de política de un límite de hardware.

`[SLIDE 14 · DEMO 03 EN VIVO — IFRAME PASSPORT]`

Probémoslo con dos orígenes reales en el Demo 03: Iframe Passport.

`[DEMO 03 · CLIC EN "ABRIR DEMO 03 ↗" PARA ABRIR iframe-passport.html EN localhost:8080]`

Recuerda que al correr `npm run serve` tenemos dos orígenes activos en paralelo:
la página padre en `localhost:8080` y la sonda embebida en `localhost:8081`.

`[ACCIÓN: PULSAR "Load Cross-Origin Probe" SIN MARCAR LA CASILLA DE DELEGACIÓN]`

Cargo la sonda en `:8081` sin el atributo `allow`.
El `iframe` consulta `allowsFeature('language-model')` y nos responde por `postMessage` —y nuestra página padre valida siempre `event.source` y `event.origin`—.
Mira el JSON: `languageModelPolicyAllowed: false`.

`[ACCIÓN: MARCAR LA CASILLA allow="language-model" Y VOLVER A CARGAR LA SONDA]`

Ahora activo la casilla para agregar `allow="language-model"` y recargo el `iframe`.
El JSON cambia al instante a `languageModelPolicyAllowed: true`, con `inferenceRequested: false`.
Validamos toda la frontera de seguridad *cross-origin* sin descargar un solo megabyte.

---

## ACTO 4 · Checklist, regalo y cierre (Slides 15–20)

`[SLIDE 15 · DIAGRAMA: CHECKLIST DE PRODUCCIÓN Y DIAGNÓSTICO EN CHROME]`

Para tu día a día, guarda este mapa en tres columnas.

Primera: diagnóstico oficial en Chrome.
Cuando `availability()` te diga `unavailable` y necesites saber exactamente por qué, abre `chrome://on-device-internals` en la pestaña **Broker State**, revisa `Optimization Guide On Device Model` en `chrome://components` y usa la extensión oficial **Web AI Studio** en DevTools.

`[CLIC 1 · APARECE "2. CONTRATOS 2026"]`

Segunda: contratos actuales de Chrome 148 y 149.
Instala `@types/dom-chromium-ai` para autocompletado en TypeScript —sabiendo que solo aporta tipos, no runtime— y usa los siete *presets* web de `samplingMode` en vez de `topK` y `temperature`, que quedan solo para extensiones.

`[CLIC 2 · APARECE "3. GUARD DE 7 PUNTOS"]`

Tercera: la lista de siete puntos para cualquier *pull request*:
`availability()`, `userActivation`, `downloadprogress`, `AbortController`, `finally { destroy() }` más `pagehide`, salida sanitizada y `Permissions-Policy`.

`[SLIDE 16 · DEMOS Y DOCUMENTACIÓN OFICIAL]`

Aquí tienes los tres demos con su código QR para probarlos esta misma semana en Chrome 148 o superior, junto con los cinco enlaces oficiales de `developer.chrome.com` que respaldan todo lo que vimos hoy.

`[SLIDE 17 · MEME: ¿REVISAR LOS 7 BUGS A MANO? LLÉVATE EL AUDITOR]`

Sé lo que muchos están pensando:
"Sebas, todo esto tiene sentido, ¿pero tengo que auditar los siete anti-patrones archivo por archivo en mi repositorio?"

`[CLIC 1 · APARECE "EL CRITERIO SIGUE SIENDO TUYO" Y ENLACE AL AUDITOR]`

Para ahorrarte ese trabajo repetitivo te preparé el **Prompt Auditor de Ciclo de Vida para Chrome Built-in AI**.
Lo pegas en Antigravity, Gemini o Claude Code con tu repositorio o URL, audita en modo solo lectura los siete anti-patrones, te dibuja la máquina de estados y genera un módulo `ai-lifecycle-guard.js` junto con tus cabeceras `Permissions-Policy`.
La IA escribe el *boilerplate*; tú revisas y apruebas la arquitectura.

`[SLIDE 18 · QR GIGANTE DEL PROMPT AUDITOR]`

Pausa el video o saca tu celular y escanea este QR:
te lleva directo al prompt completo listo para copiar y pegar, más un comando de Node.js para verificar tu guard en un segundo.

`[SLIDE 19 · CIERRE Y REDES SOCIALES]`

¡Muchas gracias por acompañarme!
Aquí quedan los códigos QR de mi sitio web, LinkedIn, X y GitHub para seguir conversando sobre IA en el navegador.

`[SLIDE 20 · PREGUNTA PARA EL PÚBLICO / COMENTARIOS]`

Antes de cortar, te dejo una pregunta rápida —si estás en YouTube respóndela en los comentarios antes de ver la solución—:

Tu widget con `LanguageModel` funciona perfecto en tu pestaña, pero dentro del `iframe` de un partner `availability()` devuelve `unavailable` y `create()` lanza `NotAllowedError`.
¿Cuál de estas cuatro opciones lo corrige?
A: `sandbox="allow-scripts"`.
B: `allow="language-model"`.
C: `userActivation.isActive = true`.
D: `create({ crossOrigin: true })`.

`[PAUSA 3s — CLIC 1 PARA REVELAR RESPUESTA CORRECTA B]`

Exacto: la opción **B**, `allow="language-model"`, acompañada de una cabecera HTTP `Permissions-Policy` compatible en el documento padre.
Porque las APIs de Built-in AI traen `self` por defecto y requieren delegación explícita para cruzar orígenes.

Todos los enlaces a los tres demos, las diapositivas y el Prompt Auditor están abajo en la descripción.
¡Nos vemos en el próximo video!

`[FIN DE GRABACIÓN — MANTENER SONRISA 2 SEGUNDOS ANTES DE CORTAR]`

---

## Material listo para copiar en la descripción de YouTube

### Capítulos (ajusta los tiempos exactos al editar)
```txt
00:00 Introducción: por qué la IA local empieza antes del primer token
01:30 Por qué llamar create() al cargar rompe producción
03:00 availability() como FSM de 4 estados (y privacidad en Translator)
05:00 Patrón 1: Sondeo seguro con availability()
07:00 Patrón 2: Gesto de usuario (userActivation) y downloadprogress
09:00 Demo 01: Model Concierge (6 APIs sin auto-descarga)
11:30 Streaming sin freno: fugas de VRAM y cuota de contexto
13:00 Patrón 3: promptStreaming, AbortController, finally y pagehide
15:00 Higiene de sesión: baseSession.clone(), contextWindow y XSS
16:30 Demo 02: Stream Garden (corte limpio en vivo)
19:00 "En mi pestaña funciona… en el iframe no": Permissions-Policy
20:30 Patrón 4: Cabecera HTTP, <iframe allow> y allowsFeature()
22:00 Demo 03: Iframe Passport (:8080 vs :8081 en vivo)
24:00 Diagnóstico en Chrome, contratos 2026 y Prompt Auditor de regalo
25:30 Pregunta final y cierre
```

### Enlaces para la descripción
- Presentación interactiva (20 slides, ES/EN): https://seagomezar.github.io/web-technologies-content/slides-lifecycle/index.html?lang=es
- Demo 01 (Model Concierge · 6 APIs): https://seagomezar.github.io/web-technologies-content/demos/model-concierge.html?lang=es
- Demo 02 (Stream Garden · AbortController): https://seagomezar.github.io/web-technologies-content/demos/stream-garden.html?lang=es
- Demo 03 (Iframe Passport · Permissions-Policy): https://seagomezar.github.io/web-technologies-content/demos/iframe-passport.html?lang=es
- Regalo · Prompt Auditor de Ciclo de Vida: https://github.com/seagomezar/web-technologies-content/blob/main/output/lifecycle-auditor/GIST-READY-built-in-ai-lifecycle-auditor.md
- Built-in AI: Do's and Don'ts: https://developer.chrome.com/docs/ai/built-in-ai-dos-donts
- The Prompt API (Chrome 148+): https://developer.chrome.com/docs/ai/prompt-api
- Session Management: https://developer.chrome.com/docs/ai/session-management
- Render Streamed LLM Responses: https://developer.chrome.com/docs/ai/render-llm-responses
- Permissions-Policy: https://developer.chrome.com/docs/privacy-security/permissions-policy
