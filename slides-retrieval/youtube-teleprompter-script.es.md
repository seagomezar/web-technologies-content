# Guion para Teleprompter · Video de YouTube: RAG 100 % en el navegador con SemanticEmbedder y LanguageModel

- **Formato:** Charla técnica grabada desde cero a producción (20 slides · `30.0 min` en vivo) + 3 demos interactivos.
- **Duración estimada grabada:** ~22 a 26 minutos (lectura natural a ~135 palabras/min + pausas en los 3 demos).
- **Convenciones para teleprompter:**
  - Todo lo que va entre `[CORCHETES EN MAYÚSCULAS]` **NO se lee en voz alta**: son señales de slide, clic, demo, pausa o acción en pantalla.
  - Los párrafos cortos facilitan la lectura cómoda a distancia en el teleprompter.
- **URL para grabar:** `http://localhost:8080/slides-retrieval/index.html?lang=es` (o publicado en `https://seagomezar.github.io/web-technologies-content/slides-retrieval/index.html?lang=es`).

---

## Preparación antes de presionar REC (no leer)

- [ ] **Servidor local:** ejecuta `npm run serve` en la raíz del proyecto (`http://localhost:8080`). No grabes demos desde `file://`.
- [ ] **Versión de Chrome:**
  - **Chrome Canary `153.0.7979.0+`** en escritorio para **`SemanticEmbedder`** (Developer Trial). Activa `chrome://flags/#semantic-embedder-api` y reinicia el navegador.
  - **`LanguageModel` (Prompt API)** corre con **0 flags** desde Chrome `148+` estable en escritorio (`5` idiomas desde `149+`: `en`, `es`, `ja`, `de`, `fr`).
  - *(Nunca busques los flags retirados `#optimization-guide-on-device-model` ni `#prompt-api-for-gemini-nano` ni `window.ai`.)*
- [ ] **Diagnóstico rápido pre-grabación:** abre `chrome://on-device-internals` → pestaña **Broker State** y confirma `embeddinggemma-300m` + Gemini Nano listos (y revisa `chrome://components` → *Optimization Guide On Device Model*). Verifica ≥ 22 GB libres en disco (`< 10 GB` borra modelos automáticamente).
- [ ] **Presentación limpia:** abre `http://localhost:8080/slides-retrieval/index.html?lang=es`, pulsa `F` para pantalla completa y `C` para ocultar la barra inferior de controles.
- [ ] **Pestañas listas:** abre o ten a mano los 3 demos desde las slides 09, 12 y 16 (`meaning-compass.html`, `duplicate-constellation.html`, `evidence-window.html`).

---

## ACTO 1 · Fundamentos desde cero (Slides 01–04 · 00:00–06:00)

`[SLIDE 01 · PORTADA — CÁMARA + DIAPOSITIVAS]`

Arranco con una pregunta directa:
**¿qué pasa si quieres búsqueda semántica y RAG sobre las notas privadas de tus usuarios, pero sin levantar una base vectorial ni sacar un solo párrafo del navegador?**

Soy Sebastián Gómez, Google Developer Expert en Web Technologies.
Si es la primera vez que escuchas sobre `SemanticEmbedder` o RAG en el dispositivo, empezamos desde cero: qué es un embedding local, cómo Chrome descarga y comparte `embeddinggemma-300m` una sola vez y qué flags necesitas hoy.

Después bajamos directo a producción con cuatro patrones ejecutables, tres demos en vivo, un Prompt Auditor de regalo y nuestra pregunta con premio al cierre.

`[SLIDE 02 · MEME + HOLA MUNDO: ¿QUÉ ES UN EMBEDDING LOCAL EN EL NAVEGADOR?]`

Partamos de lo esencial.
A la izquierda ves el modelo clásico en la nube: cada documento y cada pregunta viaja por red a un proveedor externo, pagas por token, mantienes una base de datos vectorial y asumes latencia de red.

`[CLIC 1 · APARECE "SIGNIFICADO COMO COORDENADAS"]`

Un *embedding* es simplemente un vector de números decimales —en JavaScript un `Float32Array`— que ubica el significado de una frase en el espacio: ideas parecidas caen cerca aunque no compartan palabras exactas.
Con Chrome Built-in AI ese cálculo ocurre directo en el dispositivo, sin API keys y 100 % offline después de la descarga inicial.

`[CLIC 2 · APARECE HOLA MUNDO EN 3 LÍNEAS]`

Y mira el Hola mundo en tres líneas:
consultas `SemanticEmbedder.availability()`, creas el embedder con `create()` y llamas `embed(text, { taskType })`.
El resto de la charla trata de cómo pasar de esas tres líneas a código que no desordene resultados ni alucine en producción.

`[SLIDE 03 · ANIMACIÓN: CÓMO CONVIERTE CHROME TEXTO EN VECTORES]`

La primera duda práctica de cualquier dev web siempre es el tamaño del *bundle*:
"Sebas, ¿tengo que subir un modelo de 300 megas a mi CDN?"
La respuesta es no. Tu app sigue sirviendo apenas un par de kilobytes de JavaScript.

`[CLIC 1 · APARECE "SIN EMPACAR 300 MB EN TU CDN"]`

Como ves en la animación, Chrome descarga y actualiza `embeddinggemma-300m` una sola vez y lo comparte en caché entre sitios web.
Dos frases con la misma intención caen cerca en el espacio vectorial —un coseno alrededor de `0.91`— mientras que un tema sin relación queda lejos, cerca de `0.08`, con cero bytes enviados a tu servidor.

`[CLIC 2 · APARECE "LÍMITE DE 2048 TOKENS Y CICLO LIMPIO"]`

Dos reglas desde el minuto uno: el modelo tiene una ventana de 2048 tokens, así que tu código divide textos largos en pasajes antes de llamar `embed()`.
Y toda sesión sigue el mismo ciclo de cuatro pasos: `availability()`, `create()`, `embed()` y `destroy()`.

`[SLIDE 04 · DIAGRAMA INTERACTIVO: FLAGS, PERMISOS Y DIAGNÓSTICO EN CHROME]`

Dejemos clarísimo qué necesitas en Chrome hoy.
Del lado generativo, `LanguageModel` ya es estable en la web desde Chrome 148 con **cero flags**, y desde Chrome 149 soporta cinco idiomas en escritorio incluyendo español.
En hardware exige escritorio con al menos 22 gigabytes libres en disco y GPU de más de 4 gigas o 16 gigas de RAM.

`[CLIC 1 · APARECE "2. SEMANTICEMBEDDER TRIAL" CON BOTÓN COPIABLE]`

`SemanticEmbedder` está hoy en Developer Trial desde Chrome Canary `153.0.7979.0`.
Puedes copiar directo `chrome://flags/#semantic-embedder-api` con un clic en la píldora.
Y si embebes RAG dentro de un `<iframe>` de otro origen, recuerda delegar ambos tokens en `Permissions-Policy`: `semantic-embedder` y `language-model`.

`[CLIC 2 · APARECE "3. DIAGNÓSTICO OFICIAL"]`

Si algo reporta `unavailable`, no adivines: abre `chrome://on-device-internals` en la pestaña **Broker State**, revisa `chrome://components`, apóyate en la extensión **Web AI Studio** en DevTools y usa `@types/dom-chromium-ai` para tus tipos.

---

## ACTO 2 · Búsqueda semántica, asimetría de `taskType` y Demo 01 (Slides 05–09 · 06:00–14:30)

`[SLIDE 05 · MEME: POR QUÉ BUSCAR PALABRAS EXACTAS FALLA]`

Entremos al Acto 2 con el punto ciego clásico de cualquier buscador local en frontend: buscar coincidencias exactas de palabras.

`[CLIC 1 · APARECE "EL PUNTO CIEGO LÉXICO"]`

Tu documentación dice *"AbortController cancellation"*, pero el usuario escribe *"¿cómo paro una respuesta a mitad?"*.
No comparten ni un solo sustantivo, así que un buscador por solapamiento léxico puntúa el documento correcto casi en cero.

`[CLIC 2 · APARECE "PROXIMIDAD POR INTENCIÓN"]`

Con embeddings locales dejamos de contar letras repetidas y medimos ángulos entre vectores de intención.
Aunque no coincida ninguna palabra clave, el pasaje correcto sube directo al puesto número uno.

`[SLIDE 06 · ANIMACIÓN: ASIMETRÍA DE taskType]`

Aquí viene un detalle que separa un prototipo de un buscador serio: recuperar información es asimétrico.
Una pregunta corta y el párrafo que la responde no se vectorizan igual.

`[CLIC 1 · APARECE "PREFIJOS REALES EN CHROMIUM"]`

Si revisas el código fuente de Chromium, el navegador antepone prefijos distintos antes de pasar el texto a `embeddinggemma-300m`:
para `retrieval-document` antepone `"title: none | text: "`, y para `retrieval-query` antepone `"task: search result | query: "`.
Así la consulta se alinea con la respuesta y no con otras preguntas parecidas.

`[CLIC 2 · APARECE "EN embed(), NUNCA EN create()"]`

Regla de oro: `taskType` siempre va en cada llamada a `embed()`, jamás en `SemanticEmbedder.create()`.
Si pasas el tipo equivocado, JavaScript no lanza ninguna excepción, pero tu ranking se cae en silencio.

`[SLIDE 07 · CÓDIGO #1: PATRÓN 1 — INDEXAR Y CONSULTAR CON taskType ASIMÉTRICO]`

Veamos el primer patrón ejecutable.
Antes del clic descubres el `embeddingSpace` activo con `SemanticEmbedder.params?.()` y consultas `availability(opts)` sin descargar un solo byte.
Si regresa `unavailable`, mantienes tu buscador léxico funcionando sin romper la pantalla.

`[CLIC 1 · FOCO EN create() Y embed() ASIMÉTRICO]`

Ya dentro del clic del usuario llamas directo a `create({ ...opts, signal, monitor })` para conservar `userActivation` y mostrar `downloadprogress`.
Vectorizas los documentos en un solo lote con `retrieval-document` y la consulta con `retrieval-query`.

`[CLIC 2 · FOCO EN finally { emb?.destroy(); }]`

Y siempre cierras con `emb?.destroy()` dentro de `finally` para liberar memoria del dispositivo pase lo que pase.

`[SLIDE 08 · CÓDIGO #2: PATRÓN 2 — SIMILITUD COSENO BLINDADA CONTRA NaN]`

El segundo patrón es la función de similitud coseno en producción.
El primer seguro ni siquiera es matemática: antes de multiplicar un solo float, confirmas que `a.embeddingSpace` coincida con `b.embeddingSpace`.

`[CLIC 1 · FOCO EN VALIDACIÓN DE LONGITUD]`

Después validas que ambos `Float32Array` existan y tengan igual longitud, sin hardcodear nunca 256 ni 768.

`[CLIC 2 · FOCO EN Number.isFinite]`

Dentro del ciclo verificas `Number.isFinite` en cada número; un solo `NaN` leído desde IndexedDB arruinaría el ordenamiento entero.

`[CLIC 3 · FOCO EN NORMA CERO Y CLAMP [-1, 1]]`

Y al cierre evitas el clásico `0 / 0 = NaN` devolviendo `0` si una norma es nula, y acotas el cociente entre `-1` y `1` para que una deriva de punto flotante nunca rompa tus barras ni tus umbrales.

`[SLIDE 09 · DEMO 01: MEANING COMPASS — CAMBIAR A PESTAÑA DEL DEMO]`

Vamos al Demo 01: **Meaning Compass**.

`[DEMO 01 · EJECUTAR EN VIVO]`

1. Muestro arriba el cajón desplegable con el flag `#semantic-embedder-api` copiable en un clic y los enlaces oficiales.
2. Corro primero el baseline léxico determinístico con la consulta sobre detener generación: la nota correcta sobre `AbortController` queda hundida porque no comparte las palabras exactas.
3. Ahora disparo **SemanticEmbedder nativo**: una sola llamada en lote `retrieval-document` sobre los 6 pasajes y una llamada `retrieval-query` para la pregunta.
4. Observa el salto inmediato al puesto #1, la barra de progreso y el recibo de higiene en verde: cero sesiones fugadas (`created === destroyed`).

`[REGRESAR A LAS DIAPOSITIVAS]`

---

## ACTO 3 · Trampa de re-indexado, deduplicación simétrica y Demo 02 (Slides 10–12 · 14:30–19:30)

`[SLIDE 10 · MEME: MISMA DIMENSIÓN ≠ MISMO ESPACIO VECTORIAL]`

Entremos al Acto 3 con el error más silencioso cuando guardas embeddings en IndexedDB u OPFS.

`[CLIC 1 · APARECE "EL ERROR MÁS SILENCIOSO EN RAG"]`

Dos versiones del modelo pueden devolver exactamente 768 floats cada una.
Si solo validas `x.length === y.length`, JavaScript no lanza ningún error, pero los ejes latentes rotaron: la flecha que antes daba en el blanco ahora choca contra un muro de ladrillos.

`[CLIC 2 · APARECE "GUARDA ESPACIO Y RE-INDEXA"]`

Persiste siempre `embeddingSpace` junto a cada vector guardado.
Si ese espacio cambia —o el usuario edita las notas— invalida los puntajes viejos y re-indexa completo.

`[SLIDE 11 · CÓDIGO #3: PATRÓN 3 — DEDUPLICACIÓN SIMÉTRICA E INVALIDACIÓN]`

Aquí pasamos de búsqueda asimétrica a detectar notas duplicadas o paráfrasis.
Fíjate primero en `onCorpusEdit()`: apenas cambia el corpus, vacías `pairs` y marcas estado `stale` para nunca mostrar puntajes vencidos.

`[CLIC 1 · FOCO EN taskType: 'semantic-similarity']`

Como comparas nota contra nota en igualdad de roles, usamos `taskType: 'semantic-similarity'` en un solo lote `O(N)`.

`[CLIC 2 · FOCO EN MATRIZ n(n-1)/2 Y FILTRO EN VIVO]`

Calculas los `n(n-1)/2` pares con `safeCosine` en microsegundos y los ordenas una vez.
Cuando el usuario mueve el control del umbral, filtras en JavaScript con cero llamadas al modelo.

`[CLIC 3 · FOCO EN finally { emb?.destroy(); }]`

Y `finally` cierra el embedder apenas termina el lote.

`[SLIDE 12 · DEMO 02: DUPLICATE CONSTELLATION — CAMBIAR A PESTAÑA DEL DEMO]`

Probémoslo en el Demo 02: **Duplicate Constellation**.

`[DEMO 02 · EJECUTAR EN VIVO]`

1. Calculo los 6 pares iniciales de 4 notas con `SemanticEmbedder` usando `taskType: 'semantic-similarity'`.
2. Deslizo el umbral en vivo: los enlaces duplicados se filtran al instante en memoria sin re-inferir.
3. Agrego una quinta nota: observa que los puntajes previos se invalidan al momento y la UI pide recalcular antes de mostrar los 10 pares nuevos. Cero caché obsoleta, cero fugas.

`[REGRESAR A LAS DIAPOSITIVAS]`

---

## ACTO 4 · RAG con compuerta de umbral, citas y Demo 03 (Slides 13–16 · 19:30–26:30)

`[SLIDE 13 · MEME: SI NO HAY EVIDENCIA, ABSTENTE ANTES DEL LLM]`

En el Acto 4 conectamos `SemanticEmbedder` con `LanguageModel` para cerrar el círculo de RAG completo dentro del navegador.

`[CLIC 1 · APARECE "SEPARA RECUPERACIÓN DE GENERACIÓN"]`

Nunca escondas lo que recuperaste: muestra primero los pasajes y su similitud coseno antes de redactar nada.

`[CLIC 2 · APARECE "LA MEJOR DEFENSA ES ABSTENERSE"]`

Si ningún pasaje supera el piso de evidencia, no le pases ruido a `LanguageModel` esperando un milagro.
Bloquea la generación y abstente: cero llamadas al LLM, cero alucinaciones y cero GPU quemada.

`[SLIDE 14 · ANIMACIÓN: RAG CON COMPUERTA DE UMBRAL Y AUDITORÍA DE CITAS]`

Así corre el pipeline completo en el dispositivo.
Primero los pasajes `A` a `F` se evalúan contra el umbral `floor`.
Si nada cruza la línea, el candado cierra `LanguageModel` con `ABSTAIN` y cero llamadas generativas.

`[CLIC 1 · APARECE "AUDITORÍA DETERMINÍSTICA DE CITAS"]`

Cuando sí hay evidencia, solo el Top-3 (`[A]`, `[B]`, `[C]`) entra al prompt de `LanguageModel`.
Luego una comprobación determinística revisa las marcas `[A]`–`[F]` en la salida: si el modelo inventa un ID fuera de la ventana o no cita nada, levantamos `citation_warning`.

`[CLIC 2 · APARECE "TRAZABILIDAD ≠ VERDAD LÓGICA"]`

Un principio de honestidad técnica: comprobar que la respuesta incluye `[B]` garantiza trazabilidad de fuente, no verdad lógica absoluta.
Por eso mantenemos los pasajes visibles al lado del borrador para revisión humana inmediata.

`[SLIDE 15 · CÓDIGO #4: PATRÓN 4 — COMPUERTA, CITAS Y DOBLE LIMPIEZA]`

Veamos el cuarto y último bloque ejecutable.
Las primeras dos líneas aplican la compuerta dura: filtras el Top-3 por encima de `floor` y, si `eligible` queda vacío, sales con `abstain()` sin crear sesión de `LanguageModel`.

`[CLIC 1 · FOCO EN AbortController + pagehide + prompt()]`

Si hay evidencia real, creas `AbortController`, conectas `pagehide` —nunca `unload` para no romper BFCache— y pasas el mismo `signal` a `LanguageModel.create()` y `session.prompt()`.

`[CLIC 2 · FOCO EN REGEX [A-F] Y textContent]`

Auditas todas las citas `[A]`–`[F]` contra los IDs elegibles y escribes el texto con `out.textContent` para evitar cualquier superficie XSS.

`[CLIC 3 · FOCO EN finally { session?.destroy(); }]`

Y destruyes `LanguageModel` en su propio `finally`. En RAG local corren dos sesiones independientes —embedder y modelo de lenguaje— y ambas deben cerrarse.

`[SLIDE 16 · DEMO 03: EVIDENCE WINDOW — CAMBIAR A PESTAÑA DEL DEMO]`

Cerramos los demos en vivo con **Demo 03: Evidence Window**.

`[DEMO 03 · EJECUTAR EN VIVO]`

1. Escribo `"zzzznotaword"` y pulso recuperar: 0 pasajes superan el piso, la FSM entra en `insufficient_evidence` y el botón de redactar queda deshabilitado. Cero llamadas al LLM.
2. Cambio a una pregunta real sobre la documentación: aparecen los pasajes con su coseno y se desbloquea el borrador.
3. Disparo `LanguageModel`: revisamos la insignia de auditoría sobre `[A]`–`[F]` y confirmamos el libro de higiene en verde — 2 sesiones creadas, 2 destruidas.

`[REGRESAR A LAS DIAPOSITIVAS]`

---

## ACTO 5 · Checklist, Regalo, Redes y Premio (Slides 17–20 · 26:30–30:00)

`[SLIDE 17 · CHECKLIST DE 7 PUNTOS, 3 DEMOS Y DOCS OFICIALES]`

Aquí tienes el resumen en una sola pantalla para tu próximo pull request:
1. `availability()` con gesto real y `downloadprogress`.
2. `taskType` asimétrico siempre en `embed()`.
3. `embeddingSpace` versionado con re-indexado automático.
4. `safeCosine` blindado contra `NaN` y vectores nulos.
5. Compuerta de abstención antes de tocar el LLM.
6. Auditoría `[A]`–`[F]` con `textContent`.
7. Doble `destroy()` más `pagehide`.

Tienes los tres QR de los demos, la documentación oficial y el acceso rápido a `chrome://on-device-internals`.

`[SLIDE 18 · REGALO: PROMPT AUDITOR DE EMBEDDINGS Y RAG LOCAL]`

Sé lo que estás pensando: *"¿tengo que auditar estos siete fallos archivo por archivo a mano?"*

`[CLIC 1 · REVELA EL QR GRANDE DEL PROMPT AUDITOR]`

Por eso te dejo este regalo: el **Prompt Auditor de Embeddings y RAG Local**.
Escanea el QR o abre el enlace en la descripción: lo pegas en Antigravity, Gemini o Claude Code sobre cualquier repositorio, audita los siete modos de fallo en modo solo lectura y genera un módulo `ai-rag-guard.js` listo para usar con pruebas determinísticas en Node.js.

`[SLIDE 19 · CIERRE Y REDES SOCIALES]`

¡Muchas gracias por acompañarme!
Aquí quedan mis códigos QR —sitio web, LinkedIn, X y GitHub— para seguir la conversación.
Y si estás viendo esto en vivo o en YouTube, quédate diez segundos más para el reto final.

`[SLIDE 20 · PREGUNTA CON PREMIO PARA EL PÚBLICO]`

Pregunta rápida para cerrar:
Indexaste 500 documentos locales con `embed(docs, { taskType: 'retrieval-document' })`.
Ahora llega una pregunta del usuario: **¿qué llamada es correcta y qué haces si Chrome cambia `embeddingSpace`?**
Opción A, B, C o D — pausa un segundo y piénsalo.

`[PAUSA DE 3 SEGUNDOS — CLIC 1 REVELA OPCIÓN B]`

La respuesta correcta es la **B**: `embed(q, { taskType: 'retrieval-query' })` y **re-indexar el corpus** si cambia `embeddingSpace`.
Porque la búsqueda es asimétrica en `embed()` —jamás en `create()`— y compartir dimensión nunca garantiza que los ejes sigan alineados.

¡Déjame en los comentarios qué caso de uso privado construirías con RAG 100 % en el navegador y nos vemos en el próximo video!

---

## Capítulos y enlaces listos para la descripción de YouTube (no leer)

```text
00:00 Introducción: RAG 100 % en el navegador sin vector DB
01:30 ¿Qué es un embedding local? + Hola mundo en 3 líneas
03:00 Cómo descarga y comparte Chrome embeddinggemma-300m
04:30 Flags, permisos (Permissions-Policy) y diagnóstico en Chrome
06:00 Por qué buscar palabras exactas falla
07:00 Asimetría de taskType en Chromium (retrieval-document vs retrieval-query)
08:30 Patrón 1: Indexar y consultar con SemanticEmbedder
10:00 Patrón 2: Similitud coseno blindada contra NaN y espacio
12:00 Demo 01: Meaning Compass (léxico vs semántico en vivo)
14:30 Trampa de re-indexado: misma dimensión ≠ mismo espacio vectorial
15:30 Patrón 3: Deduplicación simétrica (semantic-similarity) e invalidación
17:30 Demo 02: Duplicate Constellation (matriz por pares en vivo)
19:30 Compuerta de abstención antes de LanguageModel
20:30 Pipeline completo de RAG con umbral y auditoría [A]–[F]
22:00 Patrón 4: Compuerta, citas, textContent y doble destroy()
24:00 Demo 03: Evidence Window (RAG con compuerta en vivo)
26:30 Checklist de 7 guardrails, 3 demos y docs oficiales
28:00 Regalo: Prompt Auditor de Embeddings y RAG Local
29:00 Cierre, redes y pregunta reto final
```

- **Demo 01 (Meaning Compass):** https://seagomezar.github.io/web-technologies-content/demos/meaning-compass.html
- **Demo 02 (Duplicate Constellation):** https://seagomezar.github.io/web-technologies-content/demos/duplicate-constellation.html
- **Demo 03 (Evidence Window):** https://seagomezar.github.io/web-technologies-content/demos/evidence-window.html
- **Regalo (Prompt Auditor RAG):** https://github.com/seagomezar/web-technologies-content/blob/main/output/retrieval-auditor/GIST-READY-retrieval-auditor.md
- **Explainer Semantic Embedder API:** https://github.com/explainers-by-googlers/embedding-api
- **EmbeddingGemma Docs:** https://ai.google.dev/gemma/docs/embeddinggemma
- **Prompt API (Chrome 148+):** https://developer.chrome.com/docs/ai/prompt-api
