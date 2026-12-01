# Reporte de Auditoría de Ejemplo — Chrome Built-in AI Lifecycle Auditor

> **Prueba real de punta a punta del prompt (`lifecycle-auditor-prompt-architecture.md`)** ejecutada en modo estrictamente solo lectura sobre archivos reales de este repositorio (`demos/assets/lifecycle.js`, `demos/assets/recipes.js`, `demos/assets/lab.js`, `demos/iframe-probe.html` y `scripts/serve.py`), seguida de validación determinista real en Node.js (estática + *sandbox runtime* con *contract doubles*).

---

## 1. Resumen de Auditoría, Stack y Superficie de IA Local

- **Target auditado:** Repositorio local `web-technologies-content` (`sebastian-gomez-web-ai-content-lab`)
- **Modo de auditoría:** `Código Built-in AI existente` (en modo estrictamente solo lectura; cero archivos del repo modificados)
- **Stack / arquitectura detectada:** HTML5 multipágina estático + JavaScript vanilla (IIFE con espacio de nombres compartido `window.Lab` y motor FSM propio `Lab.createMachine`), servido localmente con servidor Python dual-origin (`scripts/serve.py` en `:8080` y `:8081`) y despliegue estático sin cabeceras HTTP personalizadas (`.nojekyll`, GitHub Pages).
- **Archivos inspeccionados (solo lectura):**
  - `demos/assets/lab.js` (325 líneas — capa compartida `available()`, `create()`, `withSession()`, `prompt()`, `sessionPool` y `pagehide`)
  - `demos/assets/lifecycle.js` (370 líneas — demos `model-concierge`, `stream-garden` e `iframe-passport`)
  - `demos/assets/recipes.js` (316 líneas — demos `voice-remix`, `release-kitchen` y `recipe-arena`)
  - `demos/iframe-probe.html` (8 líneas — sonda de política cross-origin)
  - `demos/model-concierge.html`, `demos/stream-garden.html`, `demos/iframe-passport.html`, `package.json`, `scripts/serve.py`
- **Superficie de Chrome Built-in AI observada:** `LanguageModel`, `Summarizer`, `Translator`, `LanguageDetector`, `Proofreader`, `SemanticEmbedder` (`lifecycle.js:19`, `lab.js:187-191`, `recipes.js:290,299`).
- **Límites de acceso / seguridad:** Sin bloqueos de acceso ni intentos de *Prompt Injection* en los archivos inspeccionados.

---

## 2. Matriz de los 7 Anti-Patrones de Ciclo de Vida

| # | Anti-Patrón | Estado | Severidad | Evidencia exacta (`archivo:línea`) | Impacto y corrección recomendada |
| :-: | :--- | :-: | :-: | :--- | :--- |
| **1** | **`create()` ansioso en carga** (*Eager `create()` on load*) | **PASS** | Info | `lifecycle.js:93-133` (`inspect` tras clic `#inspect`), `lifecycle.js:254` (`#live`), `recipes.js:66,194,283` (`#live`, `#compare`). | Ninguna demo llama `.create()` en carga inicial. Mantener esta disciplina al migrar a `ai-lifecycle-guard.js`. |
| **2** | **Falta de `availability()` o disparidad de opciones** | **PARTIAL** | Media | `lab.js:187-191,237-250`; `lifecycle.js:104-106`; `recipes.js:66-78,194-209,283-305`. | `lab.js:249` sí consulta `api.availability(opts)` y rechaza `'unavailable'`, pero: (a) no diferencia `'downloadable'` ni `'downloading'` frente a `'available'` en la UI ni en `sessionPool`; (b) `nativeOptions` omite defaults para `Translator`, `LanguageDetector` y `SemanticEmbedder`; (c) `recipes.js` nunca comprueba `availability()` antes del clic para degradar/informar la UI. |
| **3** | **Falta de compuerta de gesto del usuario** (`userActivation`) | **FAIL** | Alta | `lab.js:243-262` (ausencia total de `navigator.userActivation?.isActive`); **`recipes.js:289-300`** (`recipe-arena` encadena `await withSession('Summarizer', ...)` y luego `await prompt(...)`). | Cuando `availability()` devuelve `'downloadable'`/`'downloading'`, `lab.js` lanza `api.create()` sin validar `navigator.userActivation?.isActive`. Más crítico aún: en `recipes.js:289-300`, esperar a que termine `Summarizer` puede expirar la ventana transitoria de activación (~5 s) antes de `LanguageModel.create()`, disparando `NotAllowedError`. Solución: validar `userActivation.isActive` antes de crear, devolver `USER_ACTIVATION_REQUIRED` recuperable y separar la preparación del modelo o pre-verificar disponibilidad antes de encadenar APIs. |
| **4** | **Descarga sin UI de `downloadprogress`** | **PARTIAL** | Media | `lab.js:255-261` (`monitor(m)` + `downloadprogress` → `status()`); `recipes.js:285-286,296`. | `lab.js` sí escucha `downloadprogress` y calcula `Math.round(e.loaded * 100)`, pero: (a) carece de normalización defensiva (`Number.isFinite` / `e.total > 1` / clamp `0..100`); (b) solo actualiza texto en `#status` sin elemento `<progress>` ni `aria-valuenow`; (c) `recipe-arena` muestra texto estático `'Running…'` sin reflejar descarga en las tarjetas. |
| **5** | **Streaming / inferencia sin `AbortController`** | **FAIL** | Crítica | **PASS** en `stream-garden` (`lifecycle.js:211-260`). **FAIL** en `recipes.js:70,198,290,299`, `lifecycle.js:107-125` (`model-concierge`) y **`lab.js:294`** (`prompt()` no reenvía `options.signal` al 4.º parámetro de `withSession`). | `voice-remix`, `release-kitchen` y `recipe-arena` carecen por completo de `AbortController`, botón Cancel y abort en `pagehide`. En `model-concierge`, una descarga multi-GB iniciada con `[data-prepare]` no es cancelable. Además, `lab.js:294` descarta `options.signal` durante `create()`. Solución: usar `runStream()` / `withSession(..., { signal })` con botón de cancelación y propagación de `signal` a `create()` e inferencia. |
| **6** | **Fuga de memoria sin `finally { destroy() }` ni `pagehide`** | **PARTIAL** | Media | **PASS** principal en `lab.js:272-292` (`withSession` con `try/finally { session.destroy?.() }` + `pagehide`). **Brecha sutil** en `lab.js:243-275` y `lab.js:203-214`. | El patrón `withSession` + `pagehide` es sólido en el camino normal, pero existe una ventana de carrera: si `pagehide` ocurre *mientras `api.create()` aún está pendiente* (antes de `sessions.add(session)` en `lab.js:275`), `create()` no tiene un `AbortController` enlazado a `pagehide` y `sessionPool` en estado `creating` no maneja `PAGEHIDE_CLEANUP`. Solución: enlazar toda llamada `create()` a un `AbortController` global de `pagehide` y destruir inmediatamente cualquier sesión que resuelva tras `pagehide`. |
| **7** | **Delegación `Permissions-Policy` / `<iframe allow>` ausente o incompleta** | **PARTIAL** | Alta | **PASS** parcial en `lifecycle.js:4-16,341-368` (`sameOrigin`, `allow="language-model"`) y `demos/iframe-probe.html:2-7`. **Brechas** en `scripts/serve.py:10-12` (sin cabecera `Permissions-Policy`), `.nojekyll` (hosting estático sin headers), `iframe-probe.html:4` (solo sondea `language-model`) y `lab.js:7-9,237-250` (detecta `is-embedded` pero no comprueba `document.permissionsPolicy`). | Sin cabecera HTTP `Permissions-Policy` explícita en servidor/edge, la delegación cross-origin depende del comportamiento por defecto del host y puede fallar silenciosamente en despliegues con cabeceras restrictivas; además `lab.js` no distingue un bloqueo por `Permissions-Policy` (`POLICY_BLOCKED`) de `'unavailable'`. |

---

## 3. Máquina de Estados Finita (FSM) Explícita

Diseñada para unificar `model-concierge`, `stream-garden`, `recipes` (`voice-remix`, `release-kitchen`, `recipe-arena`) y el pool de sesiones (`lab.js`) sin estados imposibles ni carreras tras cancelación o `pagehide`:

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> checking : CHECK_AVAILABILITY
    checking --> unavailable : API_UNAVAILABLE_OR_BLOCKED
    checking --> downloadable : MODEL_DOWNLOADABLE
    checking --> downloading : MODEL_DOWNLOADING
    checking --> ready : MODEL_AVAILABLE
    checking --> error : CHECK_FAILED

    downloadable --> downloading : PREPARE_WITH_GESTURE
    downloadable --> error : GESTURE_MISSING_OR_FAIL

    downloading --> downloading : DOWNLOAD_PROGRESS
    downloading --> ready : SESSION_READY
    downloading --> aborted : ABORT_OR_PAGEHIDE
    downloading --> error : DOWNLOAD_FAILED

    ready --> streaming : START_INFERENCE
    ready --> checking : RECHECK
    ready --> idle : RELEASE_ALL

    streaming --> streaming : CHUNK
    streaming --> completed : COMPLETE
    streaming --> aborted : ABORT_OR_PAGEHIDE
    streaming --> error : STREAM_FAILED

    completed --> ready : RESET_READY
    completed --> streaming : START_INFERENCE
    completed --> checking : RECHECK

    aborted --> ready : RESET_READY
    aborted --> streaming : START_INFERENCE
    aborted --> checking : RECHECK

    error --> checking : RECHECK
    error --> downloadable : RETRY_PREPARE
    error --> streaming : START_INFERENCE
    unavailable --> checking : RECHECK
```

| Estado | `busy` (`aria-busy`) | Significado en la UI | Transiciones permitidas |
| :--- | :-: | :--- | :--- |
| `idle` | `false` | Estado inicial sin consulta ni descarga (`created === 0`). | `CHECK_AVAILABILITY` |
| `checking` | `true` | Consultando `availability(exactOptions)` + `document.permissionsPolicy`. | `API_UNAVAILABLE_OR_BLOCKED`, `MODEL_DOWNLOADABLE`, `MODEL_DOWNLOADING`, `MODEL_AVAILABLE`, `CHECK_FAILED` |
| `unavailable` | `false` | Navegador sin API (`not exposed`), dispositivo incompatible o bloqueado por política/Enterprise. Activa fallback progresivo. | `RECHECK` |
| `downloadable` | `false` | Modelo soportado pero pendiente de descarga. Muestra botón explícito que exige gesto del usuario (`userActivation.isActive`). | `PREPARE_WITH_GESTURE`, `GESTURE_MISSING_OR_FAIL`, `RECHECK` |
| `downloading` | `true` | Descarga en curso; actualiza `<progress>` vía `downloadprogress` (`0–100%`) y habilita botón **Cancelar**. | `DOWNLOAD_PROGRESS`, `SESSION_READY`, `ABORT_OR_PAGEHIDE`, `DOWNLOAD_FAILED` |
| `ready` | `false` | Modelo listo para inferencia (`available`). | `START_INFERENCE`, `RECHECK`, `RELEASE_ALL` |
| `streaming` | `true` | Inferencia o streaming activo con `AbortController`; botón **Cancelar** habilitado y botones de envío deshabilitados. | `CHUNK`, `COMPLETE`, `ABORT_OR_PAGEHIDE`, `STREAM_FAILED` |
| `completed` | `false` | Respuesta completa y sesión destruida en `finally` (`created === destroyed`). | `START_INFERENCE`, `RECHECK`, `RESET_READY` |
| `aborted` | `false` | Cancelación limpia vía `AbortError` o `pagehide`; salida parcial preservada y sesión liberada. | `START_INFERENCE`, `RECHECK`, `RESET_READY` |
| `error` | `false` | Fallo recuperable o de runtime; código estructurado visible sin sesiones huérfanas. | `RECHECK`, `RETRY_PREPARE`, `START_INFERENCE` |

---

## 4. Módulo Drop-in `ai-lifecycle-guard.js` (Listo para Producción)

Módulo ES autocontenido (0 dependencias externas), adaptado a las 6 APIs presentes en `demos/assets/lifecycle.js`, `demos/assets/recipes.js` y `demos/assets/lab.js`, cerrando las brechas detectadas (compuerta `userActivation`, descarga cancelable, `pagehide` sin ventana de carrera durante `create()`, propagación de `signal` y verificación `document.permissionsPolicy`):

```js
/**
 * ai-lifecycle-guard.js — Módulo drop-in de ciclo de vida en producción para Chrome Built-in AI.
 * Resuelve los 7 anti-patrones: zero eager create(), availability() con paridad de opciones,
 * compuerta userActivation, monitor downloadprogress, AbortController/AbortError,
 * try/finally { session.destroy() } + pagehide sin race conditions y verificación Permissions-Policy.
 */

export const DEFAULT_OPTIONS = Object.freeze({
  LanguageModel: Object.freeze({
    expectedInputs: [{ type: 'text', languages: ['en'] }],
    expectedOutputs: [{ type: 'text', languages: ['en'] }]
  }),
  Summarizer: Object.freeze({
    type: 'key-points',
    format: 'plain-text',
    length: 'short',
    expectedInputLanguages: ['en'],
    outputLanguage: 'en'
  }),
  Translator: Object.freeze({
    sourceLanguage: 'es',
    targetLanguage: 'en'
  }),
  LanguageDetector: Object.freeze({}),
  Proofreader: Object.freeze({
    expectedInputLanguages: ['en']
  }),
  SemanticEmbedder: Object.freeze({})
});

export const POLICY_FEATURE_MAP = Object.freeze({
  LanguageModel: 'language-model',
  Summarizer: 'summarizer',
  Translator: 'translator',
  LanguageDetector: 'language-detector',
  Proofreader: 'proofreader',
  SemanticEmbedder: 'semantic-embedder',
  Writer: 'writer',
  Rewriter: 'rewriter'
});

const activeSessions = new Set();
const activeControllers = new Set();
const destroyedSessions = new WeakSet();
const lifecycleStats = {
  createdTotal: 0,
  destroyedTotal: 0,
  abortedTotal: 0
};
let pageClosing = false;

function createStructuredError(code, message, retryable = true, cause = undefined) {
  const err = new Error(message);
  err.code = code;
  err.retryable = retryable;
  if (cause !== undefined) err.cause = cause;
  return err;
}

function mergeApiOptions(apiName, options = {}) {
  const base = DEFAULT_OPTIONS[apiName] || {};
  return { ...base, ...options };
}

function normalizeDownloadPercent(event) {
  if (!event || typeof event !== 'object') return 0;
  const loaded = Number(event.loaded);
  const total = Number(event.total);
  if (!Number.isFinite(loaded) || loaded < 0) return 0;
  let ratio = loaded;
  if (Number.isFinite(total) && total > 1) {
    ratio = loaded / total;
  } else if (loaded > 1 && loaded <= 100 && (!Number.isFinite(total) || total <= 1)) {
    ratio = loaded / 100;
  }
  return Math.max(0, Math.min(100, Math.round(ratio * 100)));
}

function safeDestroySession(session) {
  if (!session || destroyedSessions.has(session)) return false;
  destroyedSessions.add(session);
  activeSessions.delete(session);
  try {
    session.destroy?.();
  } finally {
    lifecycleStats.destroyedTotal++;
  }
  return true;
}

function linkAbortSignals(externalSignal) {
  const linked = new AbortController();
  activeControllers.add(linked);

  const onExternalAbort = () => {
    if (!linked.signal.aborted) {
      linked.abort(externalSignal?.reason ?? new DOMException('Operation aborted.', 'AbortError'));
    }
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      onExternalAbort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const cleanup = () => {
    activeControllers.delete(linked);
    externalSignal?.removeEventListener?.('abort', onExternalAbort);
  };

  return { controller: linked, signal: linked.signal, cleanup };
}

/**
 * Inspecciona la política Permissions-Policy / Feature-Policy para una API Built-in AI.
 */
export function checkPolicyAccess(apiName, doc = globalThis.document) {
  const token = POLICY_FEATURE_MAP[apiName] || null;
  const secureContext = typeof globalThis.isSecureContext === 'boolean' ? globalThis.isSecureContext : true;
  if (!token) {
    return { token: null, allowed: null, secureContext, inspectable: false };
  }
  const policy = doc?.permissionsPolicy || doc?.featurePolicy;
  if (!policy || typeof policy.allowsFeature !== 'function') {
    return { token, allowed: null, secureContext, inspectable: false };
  }
  try {
    return {
      token,
      allowed: Boolean(policy.allowsFeature(token)),
      secureContext,
      inspectable: true
    };
  } catch {
    return { token, allowed: null, secureContext, inspectable: false };
  }
}

/**
 * Consulta availability(options) sin disparar descargas ni lanzar en navegadores sin soporte.
 */
export async function checkAvailability(apiName, options = {}, { machine = null } = {}) {
  machine?.send('CHECK_AVAILABILITY', { apiName });
  const mergedOptions = mergeApiOptions(apiName, options);
  const policy = checkPolicyAccess(apiName);
  const api = globalThis[apiName];

  if (!api || typeof api.availability !== 'function') {
    const info = {
      api: apiName,
      state: 'not exposed',
      policyAllowed: policy.allowed,
      policyToken: policy.token,
      secureContext: policy.secureContext,
      requiresUserGesture: false,
      canCreate: false,
      reason: `${apiName} is not exposed in this browser.`,
      options: mergedOptions
    };
    machine?.send('API_UNAVAILABLE_OR_BLOCKED', info);
    return info;
  }

  if (policy.allowed === false) {
    const info = {
      api: apiName,
      state: 'unavailable',
      policyAllowed: false,
      policyToken: policy.token,
      secureContext: policy.secureContext,
      requiresUserGesture: false,
      canCreate: false,
      reason: `Permissions-Policy blocks "${policy.token}" in this frame.`,
      options: mergedOptions
    };
    machine?.send('API_UNAVAILABLE_OR_BLOCKED', info);
    return info;
  }

  try {
    const state = await api.availability(mergedOptions);
    const requiresUserGesture = state === 'downloadable' || state === 'downloading';
    const canCreate = state === 'available' || requiresUserGesture;
    const info = {
      api: apiName,
      state,
      policyAllowed: policy.allowed,
      policyToken: policy.token,
      secureContext: policy.secureContext,
      requiresUserGesture,
      canCreate,
      reason: state === 'unavailable' ? `${apiName} reports unavailable for these options.` : null,
      options: mergedOptions
    };

    if (state === 'available') machine?.send('MODEL_AVAILABLE', info);
    else if (state === 'downloadable') machine?.send('MODEL_DOWNLOADABLE', info);
    else if (state === 'downloading') machine?.send('MODEL_DOWNLOADING', info);
    else machine?.send('API_UNAVAILABLE_OR_BLOCKED', info);

    return info;
  } catch (err) {
    const info = {
      api: apiName,
      state: 'unavailable',
      policyAllowed: policy.allowed,
      policyToken: policy.token,
      secureContext: policy.secureContext,
      requiresUserGesture: false,
      canCreate: false,
      reason: err?.message || 'Availability check failed.',
      options: mergedOptions
    };
    machine?.send('CHECK_FAILED', info.reason);
    return info;
  }
}

/**
 * Máquina de Estados Finita explícita (10 estados) compatible con sincronización DOM/ARIA.
 */
export function createLifecycleMachine({ id = 'ai-lifecycle', host = null, onTransition = null } = {}) {
  const busyStates = new Set(['checking', 'downloading', 'streaming']);
  const states = {
    idle: {
      CHECK_AVAILABILITY: { target: 'checking', assign: (_, p) => ({ activeApi: p?.apiName ?? null, lastError: null }) },
      PREPARE_WITH_GESTURE: { target: 'downloading', assign: () => ({ downloadPercent: 0, lastError: null }) },
      START_INFERENCE: { target: 'streaming', assign: () => ({ chunks: 0, characters: 0, lastError: null }) }
    },
    checking: {
      API_UNAVAILABLE_OR_BLOCKED: { target: 'unavailable', assign: (_, info) => ({ availability: info?.state ?? 'unavailable', lastError: info?.reason ?? null }) },
      MODEL_DOWNLOADABLE: { target: 'downloadable', assign: () => ({ availability: 'downloadable', lastError: null }) },
      MODEL_DOWNLOADING: { target: 'downloading', assign: () => ({ availability: 'downloading', lastError: null }) },
      MODEL_AVAILABLE: { target: 'ready', assign: () => ({ availability: 'available', lastError: null }) },
      CHECK_FAILED: { target: 'error', assign: (_, err) => ({ lastError: String(err) }) }
    },
    unavailable: {
      CHECK_AVAILABILITY: { target: 'checking', assign: () => ({ lastError: null }) }
    },
    downloadable: {
      CHECK_AVAILABILITY: { target: 'checking', assign: () => ({ lastError: null }) },
      PREPARE_WITH_GESTURE: { target: 'downloading', assign: () => ({ downloadPercent: 0, lastError: null }) },
      GESTURE_MISSING_OR_FAIL: { target: 'error', assign: (_, err) => ({ lastError: String(err) }) }
    },
    downloading: {
      DOWNLOAD_PROGRESS: { target: 'downloading', assign: (_, pct) => ({ downloadPercent: pct }) },
      SESSION_READY: { target: 'ready', assign: () => ({ availability: 'available', downloadPercent: 100, lastError: null }) },
      START_INFERENCE: { target: 'streaming', assign: () => ({ chunks: 0, characters: 0, lastError: null }) },
      ABORT_OR_PAGEHIDE: { target: 'aborted', assign: () => ({ lastError: null }) },
      DOWNLOAD_FAILED: { target: 'error', assign: (_, err) => ({ lastError: String(err) }) }
    },
    ready: {
      CHECK_AVAILABILITY: { target: 'checking', assign: () => ({ lastError: null }) },
      START_INFERENCE: { target: 'streaming', assign: () => ({ chunks: 0, characters: 0, lastError: null }) },
      RELEASE_ALL: { target: 'idle', assign: () => ({ lastError: null }) }
    },
    streaming: {
      CHUNK: { target: 'streaming', assign: (ctx, part) => ({ chunks: ctx.chunks + 1, characters: ctx.characters + String(part || '').length }) },
      COMPLETE: { target: 'completed', assign: () => ({ lastError: null }) },
      ABORT_OR_PAGEHIDE: { target: 'aborted', assign: () => ({ lastError: null }) },
      STREAM_FAILED: { target: 'error', assign: (_, err) => ({ lastError: String(err) }) }
    },
    completed: {
      CHECK_AVAILABILITY: { target: 'checking', assign: () => ({ lastError: null }) },
      RESET_READY: { target: 'ready', assign: () => ({ lastError: null }) },
      START_INFERENCE: { target: 'streaming', assign: () => ({ chunks: 0, characters: 0, lastError: null }) }
    },
    aborted: {
      CHECK_AVAILABILITY: { target: 'checking', assign: () => ({ lastError: null }) },
      RESET_READY: { target: 'ready', assign: () => ({ lastError: null }) },
      START_INFERENCE: { target: 'streaming', assign: () => ({ chunks: 0, characters: 0, lastError: null }) }
    },
    error: {
      CHECK_AVAILABILITY: { target: 'checking', assign: () => ({ lastError: null }) },
      RETRY_PREPARE: { target: 'downloadable', assign: () => ({ lastError: null }) },
      PREPARE_WITH_GESTURE: { target: 'downloading', assign: () => ({ downloadPercent: 0, lastError: null }) },
      START_INFERENCE: { target: 'streaming', assign: () => ({ chunks: 0, characters: 0, lastError: null }) }
    }
  };

  let current = 'idle';
  let ctx = { activeApi: null, availability: null, downloadPercent: null, chunks: 0, characters: 0, lastError: null };
  const listeners = new Set();

  const getSnapshot = () => ({ id, state: current, busy: busyStates.has(current), context: { ...ctx } });

  const syncHost = snap => {
    if (!host) return;
    if (host.dataset) {
      host.dataset.machine = snap.id;
      host.dataset.state = snap.state;
    }
    host.setAttribute?.('aria-busy', snap.busy ? 'true' : 'false');
  };

  syncHost(getSnapshot());

  return {
    id,
    getState: () => current,
    getContext: () => ({ ...ctx }),
    getSnapshot,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    send(event, payload) {
      const rule = states[current]?.[event];
      if (!rule) return { ...getSnapshot(), changed: false };
      if (typeof rule.assign === 'function') {
        ctx = { ...ctx, ...rule.assign({ ...ctx }, payload) };
      }
      const prev = current;
      current = rule.target;
      const snap = getSnapshot();
      syncHost(snap);
      const meta = { event, from: prev, to: current, payload };
      onTransition?.(snap, meta);
      for (const fn of [...listeners]) fn(snap, meta);
      return { ...snap, changed: true };
    }
  };
}

/**
 * Ejecuta una operación con sesión garantizando availability(), compuerta userActivation,
 * monitor downloadprogress, AbortSignal en create() y liberación en try/finally + pagehide.
 */
export async function withSession(
  apiName,
  options = {},
  callback,
  { signal = undefined, onDownloadProgress = undefined, machine = null, requireGestureOnDownload = true } = {}
) {
  if (typeof callback !== 'function') {
    throw createStructuredError('INVALID_CALLBACK', 'withSession() requires a callback function.', false);
  }
  if (pageClosing) {
    throw new DOMException('Page is unloading; session creation aborted.', 'AbortError');
  }

  const mergedOptions = mergeApiOptions(apiName, options);
  const availability = await checkAvailability(apiName, mergedOptions, { machine });

  if (availability.state === 'not exposed') {
    throw createStructuredError('API_NOT_EXPOSED', availability.reason, false);
  }
  if (availability.policyAllowed === false) {
    throw createStructuredError('POLICY_BLOCKED', availability.reason, false);
  }
  if (availability.state === 'unavailable') {
    throw createStructuredError('MODEL_UNAVAILABLE', availability.reason, false);
  }

  if (availability.requiresUserGesture && requireGestureOnDownload) {
    const isUserGesture = Boolean(globalThis.navigator?.userActivation?.isActive);
    if (!isUserGesture) {
      const msg = `${apiName} requires an explicit user gesture (click/tap) to download the on-device model.`;
      machine?.send('GESTURE_MISSING_OR_FAIL', msg);
      throw createStructuredError('USER_ACTIVATION_REQUIRED', msg, true);
    }
    machine?.send('PREPARE_WITH_GESTURE');
  }

  const { signal: linkedSignal, cleanup } = linkAbortSignals(signal);
  let session = null;

  try {
    if (linkedSignal.aborted) {
      throw new DOMException('Session creation aborted.', 'AbortError');
    }

    const api = globalThis[apiName];
    session = await api.create({
      ...mergedOptions,
      signal: linkedSignal,
      monitor(m) {
        m.addEventListener('downloadprogress', evt => {
          const pct = normalizeDownloadPercent(evt);
          machine?.send('DOWNLOAD_PROGRESS', pct);
          onDownloadProgress?.(pct, evt);
        });
      }
    });

    lifecycleStats.createdTotal++;

    // Cierra la ventana de carrera si pagehide o abort ocurrieron mientras create() resolvía
    if (pageClosing || linkedSignal.aborted) {
      safeDestroySession(session);
      throw new DOMException('Session aborted immediately after creation.', 'AbortError');
    }

    activeSessions.add(session);
    machine?.send('SESSION_READY');

    return await callback(session, { signal: linkedSignal, availability });
  } catch (err) {
    if (err?.name === 'AbortError') {
      lifecycleStats.abortedTotal++;
      machine?.send('ABORT_OR_PAGEHIDE');
    } else if (err?.name === 'NotAllowedError') {
      machine?.send('DOWNLOAD_FAILED', err.message);
      throw createStructuredError('POLICY_OR_GESTURE_DENIED', err.message, true, err);
    } else {
      machine?.send('DOWNLOAD_FAILED', err?.message || 'Session failed.');
    }
    throw err;
  } finally {
    safeDestroySession(session);
    cleanup();
  }
}

/**
 * Ejecuta promptStreaming() con AbortController, preservación de salida parcial ante AbortError
 * y destrucción garantizada de la sesión.
 */
export async function runStream({
  apiName = 'LanguageModel',
  options = {},
  prompt,
  signal = undefined,
  onChunk = undefined,
  onDownloadProgress = undefined,
  machine = null
} = {}) {
  const internalController = new AbortController();
  const { signal: combinedSignal, cleanup } = linkAbortSignals(signal);
  const forwardAbort = () => {
    if (!internalController.signal.aborted) {
      internalController.abort(combinedSignal.reason ?? new DOMException('Stream aborted.', 'AbortError'));
    }
  };
  if (combinedSignal.aborted) forwardAbort();
  else combinedSignal.addEventListener('abort', forwardAbort, { once: true });

  let partialText = '';
  let chunkCount = 0;

  try {
    await withSession(
      apiName,
      options,
      async (session, { signal: runSignal }) => {
        machine?.send('START_INFERENCE');
        if (typeof session.promptStreaming === 'function') {
          for await (const chunk of session.promptStreaming(prompt, { signal: runSignal })) {
            if (runSignal.aborted) {
              throw new DOMException('Stream aborted.', 'AbortError');
            }
            const textPart = String(chunk ?? '');
            partialText += textPart;
            chunkCount++;
            machine?.send('CHUNK', textPart);
            onChunk?.(textPart, partialText);
          }
        } else {
          const single = await session.prompt(prompt, { signal: runSignal });
          partialText = String(single ?? '');
          chunkCount = partialText ? 1 : 0;
          machine?.send('CHUNK', partialText);
          onChunk?.(partialText, partialText);
        }
        machine?.send('COMPLETE');
      },
      { signal: internalController.signal, onDownloadProgress, machine }
    );

    return { ok: true, aborted: false, text: partialText, chunks: chunkCount };
  } catch (err) {
    if (err?.name === 'AbortError') {
      machine?.send('ABORT_OR_PAGEHIDE');
      return { ok: false, aborted: true, text: partialText, chunks: chunkCount };
    }
    machine?.send('STREAM_FAILED', err?.message || 'Streaming failed.');
    throw err;
  } finally {
    combinedSignal.removeEventListener('abort', forwardAbort);
    cleanup();
  }
}

/**
 * Aborta todos los controladores en vuelo y destruye todas las sesiones activas.
 */
export function destroyAll(reason = 'manual') {
  if (reason === 'pagehide') pageClosing = true;
  let aborted = 0;
  for (const ctrl of [...activeControllers]) {
    if (!ctrl.signal.aborted) {
      ctrl.abort(new DOMException(`Cleanup (${reason}).`, 'AbortError'));
      aborted++;
    }
  }
  activeControllers.clear();

  let destroyed = 0;
  for (const session of [...activeSessions]) {
    if (safeDestroySession(session)) destroyed++;
  }
  activeSessions.clear();
  return { aborted, destroyed };
}

export function getLifecycleStats() {
  return {
    activeSessions: activeSessions.size,
    activeControllers: activeControllers.size,
    createdTotal: lifecycleStats.createdTotal,
    destroyedTotal: lifecycleStats.destroyedTotal,
    abortedTotal: lifecycleStats.abortedTotal
  };
}

// Limpieza garantizada al abandonar la página (sin auto-create en carga)
if (typeof globalThis.addEventListener === 'function') {
  globalThis.addEventListener('pagehide', () => destroyAll('pagehide'));
}
```

### Integración idiomática en el stack detectado (HTML/JS vanilla + `demos/assets/recipes.js`)

Cómo reemplazar la llamada sin cancelación y el encadenamiento sensible a `userActivation` en `demos/assets/recipes.js` (`recipe-arena`, líneas 283–305):

```js
import { checkAvailability, createLifecycleMachine, withSession, runStream } from './ai-lifecycle-guard.js';

// 1. Al abrir la vista: solo availability() (sin create() ansioso)
const summarizerInfo = await checkAvailability('Summarizer');
const promptInfo = await checkAvailability('LanguageModel');
// TODO(ai-lifecycle): Conectar con #compare y etiquetas de estado en demos/assets/recipes.js:215-217

// 2. En el clic del usuario: un único AbortController cancelable para ambos pasos
let arenaController = null;
const arenaFsm = createLifecycleMachine({ id: 'recipe-arena-guard', host: document.querySelector('#app') });

async function runCompareWithCancel(sourceText, onProgress) {
  arenaController?.abort();
  arenaController = new AbortController();
  const { signal } = arenaController;

  // Paso A: Summarizer con monitor downloadprogress y destroy() en finally
  const summary = await withSession(
    'Summarizer',
    {},
    (s, { signal: runSignal }) => s.summarize(sourceText, { signal: runSignal }),
    { signal, onDownloadProgress: pct => onProgress('summarizer', pct), machine: arenaFsm }
  );

  // Paso B: Si LanguageModel aún requiere descarga, solicitar segundo gesto explícito en vez de fallar por expiración de userActivation
  const lmAvail = await checkAvailability('LanguageModel');
  if (lmAvail.requiresUserGesture && !navigator.userActivation?.isActive) {
    return { summary, custom: null, needsSecondGestureForLanguageModel: true };
  }

  const customStream = await runStream({
    apiName: 'LanguageModel',
    prompt: `Summarize the following SOURCE into three concise English bullet points.\nSOURCE:\n${sourceText}`,
    signal,
    onDownloadProgress: pct => onProgress('language-model', pct),
    machine: arenaFsm
  });

  return { summary, custom: customStream.text, aborted: customStream.aborted };
}
```

---

## 5. Configuración de `Permissions-Policy`, `<iframe allow>` y Seguridad Cross-Origin

### 5.1 Cabecera HTTP `Permissions-Policy` (servidor local `scripts/serve.py` y producción)

En `scripts/serve.py:10-12` actualmente solo se envía `Cache-Control: no-cache`. Para probar delegación completa de las 6 APIs entre `:8080` y `:8081` (sin comodín `*`):

```http
Permissions-Policy: language-model=(self "http://localhost:8081" "http://127.0.0.1:8081"), summarizer=(self "http://localhost:8081" "http://127.0.0.1:8081"), translator=(self), language-detector=(self), proofreader=(self), semantic-embedder=(self)
```

En `scripts/serve.py` (`Handler.end_headers`):

```python
self.send_header(
    'Permissions-Policy',
    'language-model=(self "http://localhost:8081" "http://127.0.0.1:8081"), '
    'summarizer=(self), translator=(self), language-detector=(self), '
    'proofreader=(self), semantic-embedder=(self)'
)
```

> **Nota sobre despliegue estático (`.nojekyll` / GitHub Pages):** GitHub Pages no permite definir cabeceras HTTP `Permissions-Policy` personalizadas. Si se publica el lab detrás de Cloudflare Pages (`_headers`), Netlify (`netlify.toml`), Vercel (`vercel.json`) o Nginx, declara la cabecera con los orígenes HTTPS exactos de producción (o `language-model=(self)` en vistas que no embeben iframes cross-origin).

### 5.2 Delegación segura en `<iframe allow="...">` (sin comodines `*`)

```html
<!-- Delegación explícita hacia segundo origen confiable (demos/assets/lifecycle.js:353-358) -->
<iframe
  id="probe"
  src="http://localhost:8081/demos/iframe-probe.html?lang=es"
  allow="language-model"
  title="Permissions-Policy probe"
></iframe>

<!-- Bloqueo explícito cuando el iframe NO debe acceder a IA local -->
<iframe
  id="probe-denied"
  src="http://localhost:8081/demos/iframe-probe.html?lang=es"
  allow="language-model 'none'"
  title="Permissions-Policy probe (denied)"
></iframe>
```

### 5.3 Sonda extendida multi-API (`demos/iframe-probe.html`) y verificación `postMessage`

- Extender `demos/iframe-probe.html:2-5` para sondear las 6 políticas (`language-model`, `summarizer`, `translator`, `language-detector`, `proofreader`, `semantic-embedder`) mediante `document.permissionsPolicy?.allowsFeature?.(token)`.
- Conservar la verificación estricta de `demos/assets/lifecycle.js:4-16` y `362-368`: exigir `event.source === frame.contentWindow`, validar el origen con `Origin.from(event)` / `new URL(event.origin)` rechazando `origin === 'null'`, y jamás publicar con `postMessage(data, '*')`.

---

## 6. Resultado de Validación Determinista y Plan de Pruebas

### 6.1 Ejecución real del validador determinista (`validateLifecycleAudit.mjs` en Node.js v24.15.0)

El módulo `ai-lifecycle-guard.js` (sección 4) y el snippet combinado de `Permissions-Policy` + `<iframe allow="language-model">` (sección 5) fueron extraídos directamente de este reporte y validados con Node.js v24.15.0 mediante:
1. `node --check` sobre ambos archivos ESM extraídos (**PASS**, 0 errores de sintaxis).
2. `validateLifecycleAudit(guardSource, policySnippet)` definido en [`lifecycle-auditor-prompt-architecture.md`](./lifecycle-auditor-prompt-architecture.md) (**PASS · 18/18 verificaciones**: `11/11` estáticas + `7/7` dinámicas en sandbox con *contract doubles*).
3. **Prueba negativa de control** (guard roto con `LanguageModel.create()` dentro de `DOMContentLoaded`, sin `destroy()` y con `<iframe allow="language-model *">`): correctamente **rechazado** (`ok: false`, `2/11` estáticas, `16` errores detectados incluyendo `no_eager_create_static`, `valid_permissions_policy_snippet` y `runtime_zero_eager_create`).
4. **Verificador rápido de 1 comando** de [`GIST-READY-built-in-ai-lifecycle-auditor.md`](./GIST-READY-built-in-ai-lifecycle-auditor.md): **7/7 PASS** (`exit code 0`).

| Suite | Verificación | Estado | Evidencia exacta de ejecución |
| :--- | :--- | :-: | :--- |
| **Sintaxis ESM** | `node --check` (validador + guard) | **PASS** | `0 SyntaxError` en ambos ES Modules extraídos |
| **Estática (1/11)** | `syntax_valid` | **PASS** | Sintaxis ES Module / JS válida |
| **Estática (2/11)** | `zero_external_deps` | **PASS** | Cero dependencias externas |
| **Estática (3/11)** | `has_availability_states` | **PASS** | Verifica `availability()` y los 4 estados oficiales |
| **Estática (4/11)** | `has_user_gesture_gate` | **PASS** | Incluye compuerta `navigator.userActivation.isActive` |
| **Estática (5/11)** | `has_downloadprogress_monitor` | **PASS** | Conecta `monitor(m)` y evento `downloadprogress` (`e.loaded`) |
| **Estática (6/11)** | `has_abort_controller` | **PASS** | Usa `AbortController`, propaga `signal` y distingue `AbortError` |
| **Estática (7/11)** | `has_finally_destroy` | **PASS** | Libera sesiones en bloque `finally` con `destroy()` |
| **Estática (8/11)** | `has_pagehide_cleanup` | **PASS** | Registra limpieza de sesiones y aborts en `pagehide` |
| **Estática (9/11)** | `no_eager_create_static` | **PASS** | Sin llamadas ansiosas a `create()` en eventos de carga |
| **Estática (10/11)** | `has_explicit_fsm` | **PASS** | FSM detectada con `10/10` estados (`idle` → `error`) |
| **Estática (11/11)** | `valid_permissions_policy_snippet` | **PASS** | Tokens oficiales válidos y cero comodines inseguros (`*`) |
| **Runtime (1/7)** | `runtime_zero_eager_create` | **PASS** | Sesiones creadas al cargar módulo (+ `DOMContentLoaded`/`load`): `0` |
| **Runtime (2/7)** | `runtime_progressive_fallback` | **PASS** | Sin API=`"not exposed"`, `unavailable`=`"unavailable"` (0 excepciones) |
| **Runtime (3/7)** | `runtime_user_gesture_gate` | **PASS** | Rechazo sin gesto=`"USER_ACTIVATION_REQUIRED"`, sesiones creadas=`0` |
| **Runtime (4/7)** | `runtime_downloadprogress` | **PASS** | Eventos `downloadprogress` recibidos: `[25, 50, 100]` |
| **Runtime (5/7)** | `runtime_finally_destroy` | **PASS** | `created=2, destroyed=2` (tras éxito y excepción simulada) |
| **Runtime (6/7)** | `runtime_abort_stream` | **PASS** | `aborted=true`, `chunks=2`, `fsm=aborted`, `created=3, destroyed=3` |
| **Runtime (7/7)** | `runtime_pagehide_cleanup` | **PASS** | `listenerPagehide=true`, `destroyedOnPagehide=true`, `created=4, destroyed=4` |

```json
{
  "ok": true,
  "staticPassed": 11,
  "staticTotal": 11,
  "runtimePassed": 7,
  "runtimeTotal": 7,
  "errors": []
}
```

### 6.2 Plan de pruebas recomendado para producción (Unit + Playwright con `scripts/native-contracts.mjs`)

1. **Invariante de fuga cero en E2E (`window.__created === window.__destroyed`):** reutilizar `contractDoubles` (`scripts/native-contracts.mjs`) para comprobar que tras ejecutar `#live`, cancelar con `#cancel` en mitad del stream y disparar `pagehide`, `window.__created === window.__destroyed`.
2. **Prueba de compuerta `userActivation` en `recipe-arena`:** simular `Summarizer.availability() === 'available'` y `LanguageModel.availability() === 'downloadable'` con `navigator.userActivation.isActive = false` tras el primer `await`, verificando que la UI solicita el segundo gesto explícito (`USER_ACTIVATION_REQUIRED`) en lugar de fallar con `NotAllowedError`.
3. **Prueba cross-origin de dos orígenes (`:8080` → `:8081`):** validar con Playwright que `iframe-passport` reporta `languageModelPolicyAllowed: false` sin `allow="language-model"` y `true` cuando el host delega explícitamente el origen permitido (con cabecera HTTP `Permissions-Policy` verificada).
4. **Prueba de degradación progresiva:** cargar todas las demos con `LanguageModel = undefined` y comprobar 0 errores en `pageerror`/`console.error` y botones en estado accesible claro.

