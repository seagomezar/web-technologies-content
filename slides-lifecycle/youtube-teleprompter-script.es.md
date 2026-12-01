# Guion para Teleprompter · Video de YouTube: IA local en producción en Chrome (V2)

- **Formato:** Charla técnica grabada desde cero a producción (20 slides) + 3 demos en vivo.
- **Duración estimada grabada:** ~20 a 24 minutos (lectura a ~135 palabras/min + pausas en los 3 demos).
- **Convenciones para teleprompter:**
  - Todo lo que va entre `[CORCHETES EN MAYÚSCULAS]` **NO se lee en voz alta**: son señales de slide, demo, clic, pausa o acción en pantalla.
  - Los saltos de línea cortos facilitan la lectura cómoda a distancia en el teleprompter.
- **URL para grabar:** `http://localhost:8080/slides-lifecycle/index.html?lang=es` (o publicado en `https://seagomezar.github.io/web-technologies-content/slides-lifecycle/index.html?lang=es`).

---

## Preparación antes de presionar REC (no leer)

- [ ] **Servidor de dos orígenes obligatorio para Demo 03 (`iframe-passport`):** ejecuta `npm run serve` en la raíz del proyecto. Eso levanta `http://localhost:8080` (padre) y `http://localhost:8081` (sonda cross-origin). Nunca grabes Demo 03 desde `file://`.
- [ ] **Versión de Chrome:** Chrome **148+** en escritorio (`LanguageModel` estable en la web con **0 flags**; Chrome **149+** agrega 5 idiomas: `en`, `es`, `ja`, `de`, `fr`). `Summarizer`, `Translator` y `LanguageDetector` son estables con **0 flags** desde Chrome 138.
- [ ] **Flags opcionales para mostrar las 2 APIs en Developer Trial en Demo 01:**
  - `chrome://flags/#proofreader-api` (Chrome 150+, solo inglés: `{ expectedInputLanguages: ['en'] }`).
  - `chrome://flags/#semantic-embedder-api` (Canary 153+).
  - `chrome://flags/#summarizer-api-performance-preference` (opcional para preferencia de velocidad en Summarizer).
  - *(No busques los viejos flags pre-148 `#optimization-guide-on-device-model` ni `#prompt-api-for-gemini-nano`: ya se graduaron.)*
- [ ] **Diagnóstico rápido pre-grabación:** abre `chrome://on-device-internals` → pestaña **Broker State** y confirma que Gemini Nano está listo (y revisa `chrome://components` → *Optimization Guide On Device Model*).
- [ ] **Presentación limpia:** abre `http://localhost:8080/slides-lifecycle/index.html?lang=es`, pulsa `F` para pantalla completa y `C` para ocultar la barra inferior de controles.
- [ ] **Pestañas listas:** ten listos los 3 demos desde las slides 09, 12 y 16 (`model-concierge.html`, `stream-garden.html`, `iframe-passport.html`).

---

## ACTO 1 · Fundamentos desde cero (Slides 01–04)

`[SLIDE 01 · PORTADA — CÁMARA + DIAPOSITIVAS]`

Quiero arrancar con una pregunta simple:
**¿y si el modelo de lenguaje ya viviera dentro del navegador de tu usuario?**

Soy Sebastián Gómez, Google Developer Expert en Web Technologies.
Si es la primera vez que escuchas sobre Chrome Built-in AI, hoy empezamos desde cero:
qué es un LLM dentro del navegador, cómo Chrome descarga y comparte Gemini Nano sin engordar tu bundle de JavaScript, y qué flags necesitas —spoiler: para las APIs estables de Chrome 148, cero flags.

Y enseguida damos el salto que casi ningún tutorial cubre: llevar IA local a producción con ciclo de vida de sesiones, `AbortController`, `Permissions-Policy`, tres demos en vivo y un prompt auditor de regalo al final.

`[SLIDE 02 · MEME + HOLA MUNDO: ¿QUÉ ES UN LLM DENTRO DEL NAVEGADOR?]`

Mira las dos mitades de la pantalla.
A la izquierda tienes cómo integramos IA hoy en la web:
tu navegador manda el texto por red a una API en la nube, esperas latencia, administras llaves y pagas por cada token que entra y sale.

`[CLIC 1 · APARECE "POR QUÉ IMPORTA EN TU WEB"]`

Chrome Built-in AI invierte esa arquitectura.
El propio navegador incluye un modelo compacto en el dispositivo —Gemini Nano— detrás de APIs estándar de JavaScript.
Tus datos nunca salen del equipo, el costo por token es cero y la inferencia sigue funcionando sin conexión una vez descargado el modelo.

`[CLIC 2 · APARECE HOLA MUNDO EN 3 LÍNEAS]`

Y así de simple es el "Hola mundo" en Chrome 148:
consultas `LanguageModel.availability()`, creas la sesión con `create()` y llamas a `session.prompt()`.
Tres líneas. Todo lo que sigue en este video es cómo convertir esas tres líneas en código que sobreviva a usuarios reales.

`[SLIDE 03 · ANIMACIÓN: CÓMO DESCARGA Y COMPARTE CHROME EL MODELO]`

La primera pregunta de cualquier desarrollador web es lógica:
"Sebas, ¿tengo que subir un modelo de varios gigabytes a mi CDN o meterlo en mi bundle?"

La respuesta es no. Tu aplicación sigue enviando apenas un par de kilobytes de JavaScript.

`[CLIC 1 · APARECE "SIN EMPACAR PESOS EN TU CDN"]`

Como ves en la animación, Chrome descarga, actualiza y guarda Gemini Nano una sola vez en una caché compartida del navegador.
A diferencia de empacar tus propios pesos con WebGPU, si otro sitio usa Built-in AI mañana, reutiliza ese mismo modelo local al instante sin bajar nada otra vez.

`[CLIC 2 · APARECE "6 APIS Y UN CICLO DE 4 PASOS"]`

Sobre ese motor hoy tienes seis APIs:
`LanguageModel` para prompts abiertos, más cinco APIs enfocadas en tareas: `Summarizer`, `Translator`, `LanguageDetector`, `Proofreader` y `SemanticEmbedder`.
Y todas siguen exactamente el mismo ciclo de cuatro pasos: `availability()`, `create()`, inferir y liberar con `destroy()`.

`[SLIDE 04 · DIAGRAMA INTERACTIVO: FLAGS, REQUISITOS Y DIAGNÓSTICO EN CHROME]`

Aclaremos de una vez qué tienes que activar en Chrome hoy.
Las cuatro APIs estables —`LanguageModel` desde Chrome 148 (con 5 idiomas en escritorio desde 149), más `Summarizer`, `Translator` y `LanguageDetector` desde Chrome 138— corren con **cero flags** en escritorio elegible sobre HTTPS o `localhost`.

`[CLIC 1 · APARECE "2. TRIALS Y HARDWARE" CON BOTONES COPIABLES]`

Solo necesitas flags para los dos Developer Trials:
`chrome://flags/#proofreader-api` en Chrome 150 o superior —recuerda que Proofreader hoy es solo inglés— y `chrome://flags/#semantic-embedder-api` en Canary 153+.
En hardware, los modelos fundacionales corren en escritorio con al menos 22 gigabytes libres en disco —Chrome borra el modelo automáticamente si bajas de 10 gigabytes— y GPU de más de 4 gigas de VRAM o 16 gigas de RAM con 4 núcleos.

`[CLIC 2 · APARECE "3. DIAGNÓSTICO OFICIAL"]`

Y cuando necesites saber exactamente por qué un equipo reporta `unavailable`, abre `chrome://on-device-internals` en la pestaña **Broker State**, revisa `chrome://components`, prueba la extensión **Web AI Studio** en DevTools e instala `@types/dom-chromium-ai` para tus tipos.

---

## ACTO 2 · Disponibilidad, gestos y Demo 01 (Slides 05–09)

`[SLIDE 05 · MEME: ¿POR QUÉ create() AL CARGAR ROMPE PRODUCCIÓN?]`

Ahora sí entramos a producción.
El error número uno al pasar del Hola mundo a tu app es pegar `await LanguageModel.create()` al cargar la página.
En tu laptop donde el modelo ya está en disco parece funcionar, pero en la máquina de un usuario real cae como esa caja encima del navegador.

`[CLIC 1 · APARECE "EXIGE GESTO REAL PARA DESCARGAR"]`

Cuando el modelo está en `downloadable`, Chrome prohíbe descargas silenciosas en segundo plano: sin un clic real activo (`navigator.userActivation.isActive`), `create()` rechaza de inmediato con `NotAllowedError`.

`[CLIC 2 · APARECE "FALLBACK OBLIGATORIO"]`

Y todo visitante en móvil, en otro navegador o con menos de 22 gigas libres recibe `unavailable`.
Tu aplicación necesita mantener la interfaz normal o un *fallback* en servidor sin romper la página.

`[SLIDE 06 · ANIMACIÓN: availability() ES UNA FSM DE 4 ESTADOS]`

Por eso la disponibilidad nunca es un booleano:
es una máquina de estados de cuatro valores exactos: `unavailable`, `downloadable`, `downloading` y `available`.
`availability()` jamás dispara una descarga por sí sola.

`[CLIC 1 · APARECE "MISMAS OPCIONES EN AMBOS PASOS"]`

Regla clave: pasa exactamente el mismo objeto de opciones a `availability()` y a `create()`.
Por ejemplo, `Proofreader` exige `{ expectedInputLanguages: ['en'] }` —si le pasas español devuelve `unavailable`—, y `Translator` responde a propósito `downloadable` en pares aún no creados por tu origen para evitar *fingerprinting*.

`[CLIC 2 · APARECE "CÓMO EMITE CHROME downloadprogress"]`

Y un detalle real sacado directo del código de Chromium:
`downloadprogress` pasa por tres fases.
Primero se queda unos segundos en `0%` verificando el componente —ahí muestra un *shimmer* animado, nunca una barra congelada—; luego transfiere de `0%` a `90%`; hace una pausa breve en `90%` mientras descomprime y carga pesos en VRAM; y salta a `100%` justo antes de resolver `create()`.

`[SLIDE 07 · CÓDIGO #1: SONDEO SEGURO CON availability()]`

Veamos el Patrón 1 en código.
Declaras `opts` una sola vez con `expectedInputs` y `expectedOutputs` (5 idiomas desde Chrome 149: `en`, `es`, `ja`, `de`, `fr`).

`[CLIC 1 · RESALTA feature detection + availability(opts)]`

Compruebas `'LanguageModel' in self` —recuerda, nunca `window.ai`— y esperas `LanguageModel.availability(opts)`.
Si da `unavailable`, entras limpio a tu *fallback*.

`[CLIC 2 · RESALTA RAMA downloadable]`

Si da `downloadable`, pintas un botón explícito para que el usuario autorice la descarga.
Hasta aquí: cero bytes descargados.

`[SLIDE 08 · CÓDIGO #2: GESTO HUMANO Y downloadprogress]`

En el Patrón 2 ocurre un bug sutil que encontramos depurando `Proofreader`.
Dentro del *handler* del clic compruebas `navigator.userActivation.isActive` y llamas a `create()` **directamente**, sin meter otro `await availability()` antes.
¿Por qué? Porque Blink ya hace un viaje asíncrono interno antes de consumir la activación transitoria del clic, y un `await` extra puede expirar el gesto y lanzar `NotAllowedError`.

`[CLIC 1 · RESALTA create({ ...opts, signal })]`

Reutilizas el mismo `opts` del sondeo —en `Proofreader`, `{ expectedInputLanguages: ['en'] }`— y pasas un `AbortSignal` por si el usuario cancela.

`[CLIC 2 · RESALTA monitor(m) Y normalización]`

Dentro de `monitor(m)`, normalizas con `e.total > 0 ? e.loaded / e.total : e.loaded`.
Por privacidad Chrome nunca expone bytes reales y siempre dispara al menos `0` y `1`.

`[CLIC 3 · RESALTA catch (err)]`

Y en `catch` separas `NotAllowedError` de `NetworkError` o `InvalidStateError` para dar una guía accionable al usuario.

`[SLIDE 09 · DEMO 01 EN VIVO — MODEL CONCIERGE]`

Probémoslo en el Demo 01: Model Concierge.

`[DEMO 01 · CLIC EN "ABRIR DEMO 01 ↗" PARA ABRIR model-concierge.html]`

Mira la pantalla apenas carga: cero sesiones creadas, cero descargas automáticas, y arriba tienes el cajón de **Chrome Flags & Docs** con píldoras que copias en un clic y enlaces directos a la documentación oficial.

`[ACCIÓN: ABRIR EL CAJÓN DE FLAGS, COPIAR UNA PÍLDORA Y PULSAR "Check Browser APIs" (#inspect)]`

Pulso **Check Browser APIs** para sondear las seis APIs con sus opciones exactas (`Proofreader` en inglés, `Translator` español→inglés).

`[ACCIÓN: PULSAR "Create Session" EN LanguageModel O Proofreader Y MOSTRAR LA BARRA INLINE]`

Ahora pulso **Create Session**: la barra *inline* en la fila muestra el progreso real (`0%` shimmer → `90%` cargando en memoria → `100%`), actualiza la insignia a `available` y libera la sesión en `finally` dejando cero fugas.

---

## ACTO 3 · Streaming, AbortController y Demo 02 (Slides 10–12)

`[SLIDE 10 · MEME: STREAMING SIN FRENO = FUGA DE VRAM Y CUOTA]`

Pasemos al Acto 3. Ya sabes crear sesiones limpiamente; ahora toca sobrevivir al *streaming* en producción.

`[CLIC 1 · APARECE "RESPUESTA ETERNA SIN STOP"]`

En IA local cada token corre en la GPU o CPU del usuario.
Si el modelo tomó mal el rumbo y no existe un botón Cancelar conectado a `AbortController`, el usuario queda esperando mientras se quema su `contextWindow`.

`[CLIC 2 · APARECE "ESPERAR AL GC CUESTA GPU"]`

Y nunca confíes en el *garbage collector* para liberar VRAM: cada sesión abierta retiene memoria hasta que llames `session.destroy()`, o terminarás chocando con `OperationError`.

`[SLIDE 11 · CÓDIGO #3: promptStreaming, AbortController Y finally]`

El Patrón 3 resuelve streaming, cuota y memoria en trece líneas.
Creas un `AbortController` nuevo por turno y pasas su `signal` tanto a `create()` como a `promptStreaming()`.

`[CLIC 1 · RESALTA for await Y textContent += chunk]`

`promptStreaming()` entrega un `ReadableStream` de deltas incrementales.
Para texto plano usa `out.textContent += chunk`.
Jamás hagas `innerHTML += chunk`: reparsea en O(n²) y abre huecos de XSS cuando una etiqueta maliciosa llega partida entre chunks. Si renderizas Markdown en vivo, combina `streaming-markdown` con la Sanitizer API o `DOMPurify` sobre el buffer acumulado.

`[CLIC 2 · RESALTA AbortError Y CUOTA]`

Cuando abortas con `signal`, Chrome corta la generación al instante y revierte ese turno del historial, protegiendo tu `contextUsage` frente a `contextWindow`.
En el `catch` ignoras `AbortError` como alerta roja y dejas visible el texto parcial.

`[CLIC 3 · RESALTA pagehide Y finally { session?.destroy(); }]`

`finally` siempre ejecuta `session?.destroy()`, `pagehide` —nunca `unload`— te protege sin romper el *Back/Forward Cache*, y si repites el mismo *system prompt* puedes pre-calentar una sola `baseSession`, clonar con `baseSession.clone({ signal })` por tarea y destruir cada clon en `finally`.

`[SLIDE 12 · DEMO 02 EN VIVO — STREAM GARDEN]`

Veámoslo en vivo en el Demo 02: Stream Garden.

`[DEMO 02 · CLIC EN "ABRIR DEMO 02 ↗" PARA ABRIR stream-garden.html]`

`[ACCIÓN: PULSAR "Streaming con LanguageModel" Y LUEGO "Cancelar (AbortController)" A MITAD DE FRASE]`

Arranco el stream directamente contra `LanguageModel.promptStreaming()`, vemos latir el osciloscopio chunk por chunk y pulso **Cancelar (AbortController)** justo a mitad de frase.
Tres resultados claros: la onda se congela marcando el chunk del corte, el texto parcial sigue intacto sin banner rojo de error, y el libro de higiene confirma `finally { session.destroy() }` con cero sesiones activas.

---

## ACTO 4 · Fronteras Cross-Origin y Demo 03 (Slides 13–16)

`[SLIDE 13 · MEME: "EN MI PESTAÑA FUNCIONA… EN EL IFRAME NO."]`

Acto 4, el clásico bug al llevar un componente de IA a un portal, un CMS o un micro-frontend:
en tu pestaña todo anda bien, pero dentro de un `iframe` de otro origen desaparece.

`[CLIC 1 · APARECE "BLOQUEO SILENCIOSO POR DISEÑO"]`

Todas las APIs de Built-in AI usan `Permissions-Policy` con *allowlist* `self` por defecto.
Un `iframe` *cross-origin* queda fuera por seguridad.

`[CLIC 2 · APARECE "DOS SEÑALES EN EL IFRAME HIJO"]`

Y el síntoma engaña: dentro del hijo, `availability()` devuelve `unavailable` sin lanzar error, y `create()` rechaza con `NotAllowedError`.

`[SLIDE 14 · ANIMACIÓN: DELEGACIÓN CROSS-ORIGIN CON Permissions-Policy]`

Cada API tiene su propio token: `language-model`, `summarizer`, `translator`, `language-detector` y `proofreader`.

`[CLIC 1 · APARECE "INTERSECCIÓN ESTRICTA"]`

El permiso efectivo siempre es la intersección entre la cabecera HTTP `Permissions-Policy` del host y el atributo `allow` en la etiqueta `<iframe>` —nunca uses comodín `*` en producción.

`[CLIC 2 · APARECE "¿POR QUÉ NO HAY WEB WORKERS?"]`

Esta misma regla responde por qué todavía no existe Built-in AI en Web Workers: hoy los workers no tienen un documento responsable para evaluar `Permissions-Policy`.

`[SLIDE 15 · CÓDIGO #4: CABECERA HTTP, allow E INSPECCIÓN]`

Aquí tienes las tres capas juntas:
primero, la cabecera HTTP del host listando `self` y el origen exacto;

`[CLIC 1 · RESALTA <iframe allow="language-model">]`

segundo, `allow="language-model"` en el `<iframe>` del padre;

`[CLIC 2 · RESALTA allowsFeature()]`

y tercero, la inspección defensiva en JavaScript —`document.permissionsPolicy || document.featurePolicy`— llamando `allowsFeature('language-model')` para diagnosticar permisos sin descargar un solo byte.

`[SLIDE 16 · DEMO 03 EN VIVO — IFRAME PASSPORT]`

Probémoslo con dos orígenes reales en el Demo 03: Iframe Passport (`localhost:8080` → `localhost:8081`).

`[DEMO 03 · CLIC EN "ABRIR DEMO 03 ↗" PARA ABRIR iframe-passport.html]`

`[ACCIÓN: CARGAR SONDA SIN DELEGACIÓN → MOSTRAR SELLO DENIED Y false; LUEGO MARCAR allow="language-model" Y RECARGAR]`

Sin `allow`, el sello aduanero marca **DENIED** y el JSON verificado por `postMessage` devuelve `languageModelPolicyAllowed: false`.
Marco `allow="language-model"` y recargo: el sello pasa a **ALLOWED** y el JSON cambia a `true` con `inferenceRequested: false`. Cero descargas.

---

## ACTO 5 · Checklist, regalo y cierre (Slides 17–20)

`[SLIDE 17 · CHECKLIST DE 7 PUNTOS, 3 DEMOS Y DOCS OFICIALES]`

Aquí queda tu resumen antes de pasar cualquier feature de IA local a producción:
los siete controles del guard —`availability()`, `userActivation`, `downloadprogress`, `AbortController`, `destroy()` con `pagehide`, salida sanitizada y `Permissions-Policy`—, los siete *presets* de `samplingMode` en Chrome 148+, el diagnóstico rápido `chrome://on-device-internals`, los QR de los tres demos y las guías oficiales de Chrome.

`[SLIDE 18 · REGALO: PROMPT AUDITOR DE IA LOCAL + QR GRANDE]`

Sé lo que estás pensando:
"¿Tengo que auditar esos siete controles archivo por archivo a mano en mi repositorio?"

`[CLIC 1 · REVELA BOTÓN Y QR GIGANTE DEL AUDITOR]`

No. Te regalo el **Prompt Auditor de Ciclo de Vida para Chrome Built-in AI**.
Pausa el video o escanea este QR grande: lo pegas en Antigravity, Gemini o Claude Code con tu repo o URL, audita los siete anti-patrones en solo lectura, dibuja tu FSM y genera un módulo drop-in `ai-lifecycle-guard.js` validado con Node.js más tus cabeceras `Permissions-Policy`.

`[SLIDE 19 · CIERRE Y REDES SOCIALES]`

¡Muchas gracias por acompañarme!
Aquí quedan los QR de mi sitio web, LinkedIn, X y GitHub para seguir conversando.

`[SLIDE 20 · PREGUNTA PARA EL PÚBLICO / COMENTARIOS]`

Y antes de cortar, una pregunta rápida —respóndela en los comentarios antes de ver la respuesta—:
Tu widget con `LanguageModel` funciona en tu pestaña, pero en el `<iframe>` de un partner `availability()` da `unavailable` y `create()` lanza `NotAllowedError`. ¿Qué lo corrige?
A: `sandbox="allow-scripts"`.
B: `allow="language-model"`.
C: `userActivation.isActive = true`.
D: `create({ crossOrigin: true })`.

`[PAUSA 3s — CLIC 1 REVELA RESPUESTA CORRECTA B]`

Exacto: la **B**, `allow="language-model"`, acompañada de una cabecera HTTP `Permissions-Policy` compatible en el host.
Todos los enlaces a las slides, los tres demos y el Prompt Auditor quedan abajo en la descripción. ¡Nos vemos en el próximo video!

`[FIN DE GRABACIÓN — MANTENER SONRISA 2 SEGUNDOS ANTES DE CORTAR]`

---

## Material listo para copiar en la descripción de YouTube

### Capítulos (ajusta los tiempos exactos al editar)
```txt
00:00 Introducción: ¿y si el LLM ya viviera dentro del navegador?
01:30 Qué es Chrome Built-in AI (Nube vs. Gemini Nano) y Hola mundo en 3 líneas
03:00 Cómo descarga y comparte Chrome el modelo (~2 KB JS y 6 APIs)
04:30 Flags en Chrome 148+ (0 flags estables), hardware y chrome://on-device-internals
06:00 El salto a producción: por qué create() al cargar rompe UX
07:00 availability() como FSM de 4 estados y fases reales de downloadprogress (0%/90%/100%)
08:30 Patrón 1: Sondeo seguro con availability()
10:00 Patrón 2: Gesto humano (sin await extra), Proofreader ['en'] y downloadprogress
12:00 Demo 01: Model Concierge (6 APIs, flags copiables y progreso inline)
14:30 Streaming sin freno: fugas de VRAM y cuota de contexto
15:30 Patrón 3: promptStreaming, AbortController, XSS/Sanitizer, finally y clone()
18:00 Demo 02: Stream Garden (corte limpio en vivo y 0 fugas)
20:30 "En mi pestaña funciona… en el iframe no": allowlist self
21:30 Delegación cross-origin con Permissions-Policy (y por qué no hay Web Workers)
23:00 Patrón 4: Cabecera HTTP, <iframe allow> y allowsFeature()
24:30 Demo 03: Iframe Passport (:8080 vs :8081 en vivo)
26:30 Checklist de 7 puntos, 3 demos y Prompt Auditor de regalo
29:00 Pregunta final y cierre
```

### Enlaces para la descripción
- Presentación interactiva (20 slides, ES/EN): https://seagomezar.github.io/web-technologies-content/slides-lifecycle/index.html?lang=es
- Demo 01 (Model Concierge · 6 APIs, flags y progreso): https://seagomezar.github.io/web-technologies-content/demos/model-concierge.html?lang=es
- Demo 02 (Stream Garden · AbortController): https://seagomezar.github.io/web-technologies-content/demos/stream-garden.html?lang=es
- Demo 03 (Iframe Passport · Permissions-Policy): https://seagomezar.github.io/web-technologies-content/demos/iframe-passport.html?lang=es
- Regalo · Prompt Auditor de Ciclo de Vida: https://github.com/seagomezar/web-technologies-content/blob/main/output/lifecycle-auditor/GIST-READY-built-in-ai-lifecycle-auditor.md
- Get started with Built-in AI: https://developer.chrome.com/docs/ai/get-started
- Built-in AI: Do's and Don'ts: https://developer.chrome.com/docs/ai/built-in-ai-dos-donts
- The Prompt API (Chrome 148+): https://developer.chrome.com/docs/ai/prompt-api
- Proofreader API: https://developer.chrome.com/docs/ai/proofreader-api
- Session Management: https://developer.chrome.com/docs/ai/session-management
- Render Streamed LLM Responses: https://developer.chrome.com/docs/ai/render-llm-responses
- Permissions-Policy: https://developer.chrome.com/docs/privacy-security/permissions-policy
