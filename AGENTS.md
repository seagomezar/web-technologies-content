# Web AI Content Studio — Reglas del Repositorio

Estas reglas aplican a todas las charlas (`slides*/`), demos (`demos/`), scripts (`scripts/`) y activos editoriales (`output/`) de este repositorio.

## 1. Pedagogía y Diseño de Diapositivas (`slides*/`)

- **Empieza siempre desde los fundamentos (Foundations-First):** La audiencia son desarrolladores web que pueden estar viendo estas APIs por primera vez. Antes de entrar en errores, guardrails o arquitectura avanzada, el Acto 1 (Slides 1–4) debe responder: qué es la tecnología (contraste claro Cloud vs. Local), un ejemplo mínimo de 3 líneas (*Hello World*), cómo funciona la descarga/caché del navegador y qué flags/docs oficiales se necesitan.
- **Cero ruido interno en pantalla:** En diapositivas para audiencia está prohibido mostrar:
  - Etiquetas de metadatos sobre ventanas de código (`codeLabel` como `Chrome 148+ · Prompt API · ...` o rutas internas como `demos/assets/*.js`).
  - Enlaces a archivos de código fuente del repositorio.
  - Botones de pausa/play en animaciones de flujo o GIFs del deck.
- **Activos visuales claros y localizables:**
  - Todas las ilustraciones/memes generados deben ser **100 % *zero-text*** (sin letras, números ni marcas de agua); los textos y captions van en HTML/CSS bilingüe (ES/EN).
  - Las animaciones explicativas heredan los tokens de `slides/theme.css`, usan solo micro-etiquetas técnicas de 1–2 palabras y se exportan a GIF `< 5 MB` (`1280×720`, `loop=0`) copiado dentro de `slides-<topic>/assets/` para garantizar funcionamiento 100 % offline (`file://`).
  - Todo enlace de demo, regalo (Auditor Prompt) y red social lleva un **QR vectorial SVG local** verificado por decodificación (OpenCV / `jsQR`).
- **Tono `clarity` desde el primer borrador:** Usar la skill `clarity` al redactar slides, teleprompter y artículos. Cero *AI slop*, frases naturales hablables en voz alta y terminología real de devs en español (p. ej. *scrapear*, no *raspar*).
- **Microinteracciones seguras:** Incluir microinteracciones limpias en slides (pills copiables `chrome://...` que detienen propagación para no avanzar de slide, entradas escalonadas, elevación táctil en tarjetas/QRs, pulso en respuesta del quiz) siempre con fallback `@media (prefers-reduced-motion: reduce)`.

## 2. Demos de Chrome Built-in AI y WebMCP (`demos/`)

- **Verifica contratos actuales de Chrome antes de codificar:** Nunca cites flags retiradas (`#optimization-guide-on-device-model`, `#prompt-api-for-gemini-nano`, `#proofreader-api-for-gemini-nano`) ni la API deprecada `window.ai`. Verifica siempre en `developer.chrome.com` / Chromium `about_flags.cc`.
- **Opciones obligatorias consistentes en `availability()` y `create()`:** Pasa el mismo objeto de opciones a ambos métodos (en particular `Proofreader: { expectedInputLanguages: ['en'] }` y `Translator: { sourceLanguage, targetLanguage }`).
- **Preserva `userActivation` transitorio:** Al iniciar una sesión desde un clic del usuario, invoca `api.create({ ...opts, signal, monitor })` **de forma síncrona dentro del manejador de clic** — nunca antepongas un `await api.availability()` extra que pueda expirar el gesto del usuario (`NotAllowedError`).
- **`downloadprogress` real en 3 fases conectado a la FSM:**
  - Envía cada evento `downloadprogress` directamente a la máquina de estados (`Lab.createMachine`) para que el re-render de UI nunca resetee la barra a `0%`.
  - Representa explícitamente las 3 fases de Chromium: **Fase 0 (`0%`)** *shimmer* animado mientras verifica el componente; **Fase 1 (`1%–89%`)** progreso normalizado (`e.total > 0 ? e.loaded / e.total : e.loaded`); **Fase 2 (`≥89%` y `<100%`)** pulso de descompresión/carga en memoria; **Fase 3 (`100%`)** liberación limpia (`finally { session.destroy() }`) + re-sondeo de `availability()` para actualizar `downloadable` → `available`.
  - Mantén `monitor` estrictamente progresivo para que los *contract doubles* de `scripts/native-contracts.mjs` (que no disparan `monitor`) sigan pasando al 100 %.
- **Cajón de Flags y Docs + Microinteracciones:** Todo demo actualizado debe incluir un cajón desplegable (`<details>`) con pills copiables en 1 clic (`chrome://flags/...`, `chrome://on-device-internals`, `chrome://components`), enlaces clicables a `developer.chrome.com/docs/ai/...`, aviso automático al abrir por `file://` cuando requiera HTTP/doble origen, y microinteracciones con `prefers-reduced-motion`.
- **Invariantes de prueba innegociables:** Cero creación automática de modelos al cargar la página, `window.__created === window.__destroyed`, `0px` de desbordamiento horizontal en `1440×1000` y `390×844` (EN y ES), y `#probe-result` en `iframe-passport` estrictamente JSON puro (`JSON.parse`-able).

## 3. Aislamiento, Verificación y Seguridad de Publicación

- **Aislamiento entre charlas:** Al crear o iterar una charla nueva (`slides-<topic>/`), no modifiques las presentaciones terminadas (`slides/` de WebMCP ni `slides-trustable-ai/`).
- **Verificación visual y automatizada obligatoria:**
  - En Windows ejecuta los scripts Python de compilación con `PYTHONUTF8=1` (`build-locales.py`, `build-pages.py`, `build-*-contact-sheets.py`).
  - Ejecuta `npm test`, `verify-languages.mjs`, `verify-slide-code.mjs` y el verifier específico del deck tras cada cambio.
  - Inspecciona visualmente con `read_file` cada PNG de Stitch, fotograma clave de GIF y hoja de contacto de slides antes de darlo por terminado.
  - Mantén sincronizados los contratos EGM `README.md` de los paquetes modificados.
- **Límites de publicación externa:**
  - Nunca hagas `git push` a `origin` ni modifiques borradores remotos sin confirmación explícita del usuario.
  - En artículos de blog (`output/blog-posts/`), **nunca inventes anécdotas ni métricas personales** (usa `[TK: pregunta concreta]` y `provenance-note.md`) y guarda en Hygraph **únicamente como `DRAFT`** (nunca `Publish`).
  - En `.github/workflows/deploy-pages.yml` mantén siempre 2 jobs separados (`build` y `deploy` con `needs: build`, acciones Node 24) para evitar la condición de carrera `#451`.
