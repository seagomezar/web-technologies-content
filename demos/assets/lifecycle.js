(() => {
  const { $, $$, esc, id, app, status, result, run, createMachine, available, withSession, machines } = Lab;
  const isEs = I18N.lang === 'es';
  const t = (en, es) => (isEs ? es : en);
  const isFileProtocol = location.protocol === 'file:';
  const copyTimers = new Set();

  function getPoolStats() {
    return machines.get('ai-session-pool')?.getContext() || {
      activeCount: 0,
      createdTotal: 0,
      destroyedTotal: 0,
      downloadPercent: null,
      lastApi: null
    };
  }

  function fileBannerHtml() {
    if (!isFileProtocol) return '';
    return `<div class="lc-file-banner full" role="note"><strong>${t('Local file:// origin detected.', 'Origen local file:// detectado.')}</strong> ${t('Chrome Built-in AI and cross-origin iframe tests require a Secure Context. Run', 'Chrome Built-in AI y las pruebas de iframe entre orígenes requieren un contexto seguro. Ejecuta')} <code>npm run serve</code> ${t('and open', 'y abre')} <code>http://localhost:8080</code>.</div>`;
  }

  function sameOrigin(event, trustedHref) {
    try {
      if ('Origin' in globalThis) {
        let sender;
        try { sender = Origin.from(event); } catch { sender = Origin.from(event.origin); }
        return sender.isSameOrigin(Origin.from(trustedHref));
      }
      const candidateUrl = new URL(event.origin);
      const trustedUrl = new URL(trustedHref);
      return candidateUrl.origin !== 'null' && candidateUrl.origin === trustedUrl.origin;
    } catch {
      return false;
    }
  }

  function triggerOneShot(el, className) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
  }

  function ensureCopyToast() {
    let toast = $('#lc-copy-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'lc-copy-toast';
      toast.className = 'lc-copy-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.hidden = true;
      document.body.append(toast);
    }
    return toast;
  }

  let toastTimer = null;
  function showCopyToast(value) {
    const toast = ensureCopyToast();
    const isChromeUrl = String(value).startsWith('chrome://');
    toast.textContent = isChromeUrl
      ? t(`✓ Copied ${value} — paste it in Chrome's address bar`, `✓ Copiado ${value} — pégalo en la barra de Chrome`)
      : t(`✓ Copied to clipboard: ${value}`, `✓ Copiado al portapapeles: ${value}`);
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2200);
    copyTimers.add(toastTimer);
  }

  async function writeClipboard(value) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch { /* fallback below */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = value;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  function bindCopyDelegation(root) {
    root.addEventListener('click', event => {
      const btn = event.target.closest('[data-copy]');
      if (!btn) return;
      event.preventDefault();
      event.stopPropagation();
      const value = btn.dataset.copy;
      if (!value) return;
      const badge = btn.querySelector('[data-copy-label]') || btn;
      if (!btn.dataset.defaultLabel) btn.dataset.defaultLabel = badge.textContent;
      btn.dataset.copied = 'true';
      badge.textContent = t('✓ Copied', '✓ Copiado');
      showCopyToast(value);
      writeClipboard(value);
      clearTimeout(Number(btn.dataset.copyTimerId || 0));
      const tid = setTimeout(() => {
        delete btn.dataset.copied;
        badge.textContent = btn.dataset.defaultLabel || t('Copy', 'Copiar');
        copyTimers.delete(tid);
      }, 1800);
      btn.dataset.copyTimerId = String(tid);
      copyTimers.add(tid);
    });
  }

  function setupDrawerHtml({ themeClass, title, badge, intro, flags, docs }) {
    const flagItems = flags.map(f => `<button type="button" class="lc-flag-pill" data-copy="${esc(f.value)}" title="${esc(t('Copy to clipboard', 'Copiar al portapapeles'))}">
      <span class="lc-flag-pill-main">
        <code data-original>${esc(f.value)}</code>
        <small>${esc(f.note)}</small>
      </span>
      <span class="lc-flag-copy-badge" data-copy-label>${t('Copy', 'Copiar')}</span>
    </button>`).join('');

    const docItems = docs.map(d => `<a class="lc-doc-link" href="${esc(d.href)}" target="_blank" rel="noreferrer">${esc(d.label)} ↗</a>`).join('');

    return `<details class="lc-setup-drawer ${themeClass} full" id="lc-setup-drawer">
      <summary class="lc-setup-summary">
        <span class="lc-setup-summary-left">
          <span class="lc-setup-icon" aria-hidden="true">⚙</span>
          <strong>${esc(title)}</strong>
          <span class="lc-setup-badge">${esc(badge)}</span>
        </span>
        <span class="lc-setup-toggle-hint">${t('Flags & Docs', 'Flags y Docs')} <span class="lc-setup-chevron" aria-hidden="true">▾</span></span>
      </summary>
      <div class="lc-setup-body">
        <p class="lc-setup-intro">${esc(intro)}</p>
        <div class="lc-flag-grid">${flagItems}</div>
        <div class="lc-docs-strip">
          <span class="lc-docs-label">${t('OFFICIAL DOCS:', 'DOCS OFICIALES:')}</span>
          <div class="lc-docs-links">${docItems}</div>
        </div>
      </div>
    </details>`;
  }

  addEventListener('pagehide', () => {
    for (const tid of copyTimers) clearTimeout(tid);
    copyTimers.clear();
  });

  /* =========================================================================
     DEMO 01 · model-concierge — Light Editorial Aviation Departure Board (V2)
     ========================================================================= */
  if (id === 'model-concierge') {
    const API_SPECS = [
      {
        name: 'LanguageModel',
        code: 'LM',
        opts: { expectedInputs: [{ type: 'text', languages: ['en'] }], expectedOutputs: [{ type: 'text', languages: ['en'] }] },
        displayOpts: '{ expectedInputs: ["en"], expectedOutputs: ["en"] }',
        channel: 'Chrome 148+ Stable',
        flag: null,
        doc: 'https://developer.chrome.com/docs/ai/prompt-api'
      },
      {
        name: 'Summarizer',
        code: 'SM',
        opts: { type: 'key-points', format: 'plain-text', length: 'short', expectedInputLanguages: ['en'], outputLanguage: 'en' },
        displayOpts: '{ type: "key-points", length: "short", outputLanguage: "en" }',
        channel: 'Chrome 138+ Stable',
        flag: 'chrome://flags/#summarizer-api-performance-preference',
        doc: 'https://developer.chrome.com/docs/ai/summarizer-api'
      },
      {
        name: 'LanguageDetector',
        code: 'LD',
        opts: {},
        displayOpts: '{}',
        channel: 'Chrome 138+ Stable',
        flag: null,
        doc: 'https://developer.chrome.com/docs/ai/language-detection'
      },
      {
        name: 'Translator',
        code: 'TR',
        opts: { sourceLanguage: 'es', targetLanguage: 'en' },
        displayOpts: '{ sourceLanguage: "es", targetLanguage: "en" }',
        channel: 'Chrome 138+ Stable',
        flag: null,
        doc: 'https://developer.chrome.com/docs/ai/translator-api'
      },
      {
        name: 'Proofreader',
        code: 'PR',
        opts: { expectedInputLanguages: ['en'] },
        displayOpts: '{ expectedInputLanguages: ["en"] }',
        channel: 'Developer Trial (150+)',
        flag: 'chrome://flags/#proofreader-api',
        doc: 'https://developer.chrome.com/docs/ai/proofreader-api'
      },
      {
        name: 'SemanticEmbedder',
        code: 'SE',
        opts: {},
        displayOpts: '{}',
        channel: 'Canary 153+ Trial',
        flag: 'chrome://flags/#semantic-embedder-api',
        doc: 'https://github.com/explainers-by-googlers/embedding-api'
      }
    ];

    let prepController = null;
    let currentRows = API_SPECS.map(spec => ({ ...spec, state: 'unchecked' }));

    const conciergeDrawer = setupDrawerHtml({
      themeClass: 'lc-setup-light',
      title: t('Chrome Setup · Copyable Flags & Official Docs', 'Configurar Chrome · Flags copiables y Docs oficiales'),
      badge: t('0 flags for Stable Chrome 148+ · 2 trial flags', '0 flags en Chrome 148+ estable · 2 flags de prueba'),
      intro: t(
        'LanguageModel (148+), Summarizer, Translator & LanguageDetector (138+) work with 0 flags on eligible desktop Chrome (≥22 GB free disk). For developer trials, copy a chrome:// URL into Chrome’s address bar and relaunch.',
        'LanguageModel (148+), Summarizer, Translator y LanguageDetector (138+) funcionan con 0 flags en Chrome de escritorio compatible (≥22 GB libres). Para pruebas de desarrollador, copia el flag en la barra de direcciones de Chrome y reinicia.'
      ),
      flags: [
        { value: 'chrome://flags/#proofreader-api', note: t('Proofreader API (Chrome 150+ English-only)', 'Proofreader API (Chrome 150+ solo inglés)') },
        { value: 'chrome://flags/#semantic-embedder-api', note: t('SemanticEmbedder (Canary 153+)', 'SemanticEmbedder (Canary 153+)') },
        { value: 'chrome://flags/#summarizer-api-performance-preference', note: t('Summarizer speed specialist trial', 'Prueba de especialista speed de Summarizer') },
        { value: 'chrome://on-device-internals', note: t('Broker State, eligibility & model size', 'Broker State, elegibilidad y tamaño del modelo') },
        { value: 'chrome://components', note: t('Optimization Guide On Device Model', 'Componente Optimization Guide On Device Model') }
      ],
      docs: [
        { label: t('Get Started', 'Primeros pasos'), href: 'https://developer.chrome.com/docs/ai/get-started' },
        { label: "Do's & Don'ts", href: 'https://developer.chrome.com/docs/ai/built-in-ai-dos-donts' },
        { label: 'Prompt API', href: 'https://developer.chrome.com/docs/ai/prompt-api' },
        { label: 'Proofreader API', href: 'https://developer.chrome.com/docs/ai/proofreader-api' },
        { label: 'Translator API', href: 'https://developer.chrome.com/docs/ai/translator-api' }
      ]
    });

    app.innerHTML = `${fileBannerHtml()}
      <div class="lc-mc-ribbon full" aria-label="${t('Availability state legend and session telemetry', 'Leyenda de estados de disponibilidad y telemetría de sesiones')}">
        <div class="lc-mc-legend">
          <span class="lc-mc-legend-title">${t('FSM STATES:', 'ESTADOS FSM:')}</span>
          <span class="lc-mc-chip tone-available"><i aria-hidden="true"></i><code>available</code> <span>(${t('ready locally', 'listo en local')})</span></span>
          <span class="lc-mc-chip tone-downloadable"><i aria-hidden="true"></i><code>downloadable</code> <span>(${t('user gesture', 'gesto humano')})</span></span>
          <span class="lc-mc-chip tone-downloading"><i aria-hidden="true"></i><code>downloading</code> <span>(${t('active progress', 'en progreso')})</span></span>
          <span class="lc-mc-chip tone-unavailable"><i aria-hidden="true"></i><code>unavailable</code> <span>(${t('blocked', 'bloqueado')})</span></span>
        </div>
        <div class="lc-mc-ribbon-pills">
          <span id="mc-zero-bytes" class="lc-mc-pill tone-teal">${t('0 bytes downloaded by availability()', '0 bytes descargados por availability()')}</span>
          <span id="mc-fsm-pill" class="lc-mc-pill tone-fsm">FSM: idle</span>
          <span id="mc-pool-pill" class="lc-mc-pill tone-neutral">ai-session-pool · 0 ${t('active', 'activas')} · 0 ${t('leaks', 'fugas')}</span>
        </div>
      </div>

      ${conciergeDrawer}

      <section class="panel lc-mc-panel lc-mc-board-panel">
        <div class="lc-mc-panel-head">
          <div class="lc-mc-head-left">
            <span class="lc-mc-gate" data-original>GATE 01</span>
            <div>
              <h2>${t('API Availability Check', 'Tablero de APIs del Navegador (6 interfaces)')}</h2>
              <p class="lc-mc-sub">${t('Query static', 'Consulta estática')} <code>availability()</code> ${t('across 6 Chrome Built-in AI interfaces with identical create() options and live inline downloadprogress.', 'en las 6 APIs de Chrome Built-in AI con opciones idénticas para create() y barra downloadprogress inline.')}</p>
            </div>
          </div>
          <button type="button" id="inspect" class="lc-mc-inspect-btn">${t('Check Browser APIs', 'Comprobar APIs del navegador')}</button>
        </div>

        <div id="board" class="lc-mc-board" aria-live="polite"></div>

        <div class="lc-mc-board-foot">
          <span>${t('* Static async checks never call create() or initiate model downloads.', '* Las comprobaciones estáticas nunca llaman a create() ni descargan modelos.')}</span>
          <span class="lc-mc-hw" data-original>Chrome 148+ / 138+ · Desktop</span>
        </div>
      </section>

      <section class="panel lc-mc-panel lc-mc-pass-panel">
        <div class="lc-mc-pass-top">
          <span class="lc-mc-pass-eyebrow" data-original>BOARDING PASS · AI PROTOCOL</span>
          <span id="mc-pass-badge" class="lc-mc-pass-badge is-idle">${t('Waiting for user gesture', 'Esperando gesto del usuario')}</span>
        </div>

        <h2>${t('Session Lifecycle', 'Ciclo de Vida de Sesión')}</h2>
        <p class="lc-mc-sub">${t('Transactional', 'Control transaccional mediante')} <code>withSession()</code> ${t('with synchronous gesture capture,', 'con captura síncrona del gesto,')} <code>AbortController</code> ${t('and', 'y')} <code>destroy()</code>.</p>

        <div id="mc-activation-card" class="lc-mc-box lc-mc-activation">
          <div>
            <div class="lc-mc-box-label">${t('Human Activation Gate', 'Gesto de Activación Humana')}</div>
            <code>navigator.userActivation.isActive</code>
          </div>
          <span id="mc-activation-pill" class="lc-mc-state-pill tone-neutral" data-original>false</span>
        </div>

        <div id="mc-progress-box" class="lc-mc-box lc-mc-progress-box" data-phase="idle">
          <div class="lc-mc-progress-head">
            <code>downloadprogress</code>
            <span id="mc-progress-label" class="lc-mc-progress-pct">${t('0% (idle)', '0% (inactivo)')}</span>
          </div>
          <div class="lc-mc-track lc-mc-pass-track">
            <span id="mc-progress-fill" class="lc-mc-fill" style="width:0%"></span>
          </div>
          <progress id="mc-progress" class="sr-only" max="100" value="0" aria-label="${t('Model download progress', 'Progreso de descarga del modelo')}"></progress>
          <div class="lc-mc-progress-foot">
            <code id="mc-progress-loaded" data-original>e.loaded: — · monitor(m)</code>
            <button type="button" id="mc-abort" class="secondary lc-mc-abort-btn" disabled>${t('Cancel download', 'Cancelar descarga')}</button>
          </div>
        </div>

        <ol id="mc-steps" class="lc-mc-steps">
          <li data-step="1"><span class="lc-mc-step-num">1</span><div><code>availability(opts)</code><small>${t('Passive cache check with identical options', 'Inspección pasiva con opciones idénticas')}</small></div></li>
          <li data-step="2"><span class="lc-mc-step-num">2</span><div><code>create({ monitor, signal })</code><small>${t('Synchronous gesture-safe creation + 3-phase progress', 'Creación síncrona en clic + progreso en 3 fases')}</small></div></li>
          <li data-step="3"><span class="lc-mc-step-num">3</span><div><code>withSession() callback</code><small>${t('Scoped execution while session is active', 'Ejecución acotada mientras la sesión está activa')}</small></div></li>
          <li data-step="4"><span class="lc-mc-step-num">4</span><div><code>finally { session.destroy() }</code><small>${t('Deterministic VRAM/RAM release (0 leaks)', 'Liberación determinista de VRAM/RAM (0 fugas)')}</small></div></li>
        </ol>

        <div id="mc-receipt" class="lc-mc-receipt">
          <div class="lc-mc-receipt-head">
            <span class="lc-mc-receipt-title">${t('RELEASE CERTIFICATE', 'CERTIFICADO DE LIBERACIÓN')}</span>
            <span class="result-label lc-mc-mode-label" id="mode-label">Ready</span>
          </div>
          <div id="result" class="output lc-mc-output" aria-live="polite">Run an action to inspect the output.</div>
        </div>

        <div class="lc-mc-kpis">
          <div class="lc-mc-kpi">
            <span>${t('CREATED', 'CREADAS')}</span>
            <strong id="mc-kpi-created">0</strong>
          </div>
          <div class="lc-mc-kpi">
            <span>${t('DESTROYED', 'DESTRUIDAS')}</span>
            <strong id="mc-kpi-destroyed">0</strong>
          </div>
          <div class="lc-mc-kpi is-clean" id="mc-kpi-active-card">
            <span>${t('ACTIVE', 'ACTIVAS')}</span>
            <strong id="mc-kpi-active">0</strong>
          </div>
        </div>

        <p class="lc-mc-rule"><strong>${t('Architecture rule:', 'Regla de arquitectura:')}</strong> ${t('Availability is a 4-state machine, never a boolean. Chrome holds back the final 10% (90% → 100%) while loading weights into memory.', 'La disponibilidad es una máquina de estados de 4 valores, nunca un booleano. Chrome retiene el último 10% (90% → 100%) mientras carga los pesos en memoria.')}</p>
      </section>`;

    bindCopyDelegation(app);

    const conciergeMachine = createMachine({
      id: 'model-concierge',
      initial: 'idle',
      host: app,
      context: {
        statuses: {},
        availableCount: 0,
        activeApi: null,
        lastVerifiedApi: null,
        downloadPercent: null,
        downloadRatio: null,
        downloadPhase: 'idle',
        userActivated: false,
        lastError: null
      },
      states: {
        idle: {
          on: {
            INSPECT: 'checking'
          }
        },
        checking: {
          busy: true,
          on: {
            INSPECT_DONE: {
              target: 'ready',
              assign: (_, p) => ({
                statuses: p.statuses,
                availableCount: p.availableCount,
                lastError: null
              })
            },
            INSPECT_FAIL: {
              target: 'error',
              assign: (_, lastError) => ({ lastError })
            }
          }
        },
        ready: {
          on: {
            INSPECT: 'checking',
            UPDATE_STATUS: {
              target: 'ready',
              assign: (ctx, p) => {
                const statuses = { ...ctx.statuses, [p.api]: p.state };
                const availableCount = Object.values(statuses).filter(s => !['unavailable', 'not exposed'].includes(s)).length;
                return { statuses, availableCount };
              }
            },
            PREPARE_SESSION: {
              target: 'preparing_session',
              assign: (_, p) => ({
                activeApi: typeof p === 'string' ? p : p.api,
                userActivated: typeof p === 'object' ? Boolean(p.userActivated) : false,
                downloadPercent: 0,
                downloadRatio: 0,
                downloadPhase: 'starting',
                lastError: null
              })
            }
          }
        },
        preparing_session: {
          busy: true,
          on: {
            DOWNLOAD_PROGRESS: {
              target: 'preparing_session',
              assign: (_, p) => {
                if (typeof p === 'number') {
                  const ratio = Math.max(0, Math.min(1, p / 100));
                  return {
                    downloadPercent: p,
                    downloadRatio: ratio,
                    downloadPhase: ratio <= 0 ? 'starting' : ratio >= 1 ? 'ready' : ratio >= 0.89 ? 'loading' : 'downloading'
                  };
                }
                return {
                  downloadPercent: p.pct,
                  downloadRatio: p.ratio,
                  downloadPhase: p.phase
                };
              }
            },
            SESSION_RELEASED: {
              target: 'session_verified',
              assign: ctx => ({
                lastVerifiedApi: ctx.activeApi,
                activeApi: null,
                downloadPercent: 100,
                downloadRatio: 1,
                downloadPhase: 'ready',
                lastError: null
              })
            },
            SESSION_ABORTED: {
              target: 'aborted',
              assign: () => ({ activeApi: null, downloadPhase: 'aborted', lastError: null })
            },
            SESSION_ERROR: {
              target: 'error',
              assign: (_, lastError) => ({ activeApi: null, downloadPhase: 'error', lastError })
            }
          }
        },
        session_verified: {
          on: {
            INSPECT: 'checking',
            UPDATE_STATUS: {
              target: 'session_verified',
              assign: (ctx, p) => {
                const statuses = { ...ctx.statuses, [p.api]: p.state };
                const availableCount = Object.values(statuses).filter(s => !['unavailable', 'not exposed'].includes(s)).length;
                return { statuses, availableCount };
              }
            },
            PREPARE_SESSION: {
              target: 'preparing_session',
              assign: (_, p) => ({
                activeApi: typeof p === 'string' ? p : p.api,
                userActivated: typeof p === 'object' ? Boolean(p.userActivated) : false,
                downloadPercent: 0,
                downloadRatio: 0,
                downloadPhase: 'starting',
                lastError: null
              })
            }
          }
        },
        aborted: {
          on: {
            INSPECT: 'checking',
            PREPARE_SESSION: {
              target: 'preparing_session',
              assign: (_, p) => ({
                activeApi: typeof p === 'string' ? p : p.api,
                userActivated: typeof p === 'object' ? Boolean(p.userActivated) : false,
                downloadPercent: 0,
                downloadRatio: 0,
                downloadPhase: 'starting',
                lastError: null
              })
            }
          }
        },
        error: {
          on: {
            INSPECT: 'checking',
            PREPARE_SESSION: {
              target: 'preparing_session',
              assign: (_, p) => ({
                activeApi: typeof p === 'string' ? p : p.api,
                userActivated: typeof p === 'object' ? Boolean(p.userActivated) : false,
                downloadPercent: 0,
                downloadRatio: 0,
                downloadPhase: 'starting',
                lastError: null
              })
            }
          }
        }
      },
      onTransition(snap) {
        syncConciergeUI(snap);
      }
    });

    function stateTone(state) {
      if (state === 'available') return 'available';
      if (state === 'downloadable') return 'downloadable';
      if (state === 'downloading') return 'downloading';
      if (state === 'unavailable') return 'unavailable';
      return 'neutral';
    }

    function stateHint(state, apiName) {
      if (state === 'available') return t('Ready on device', 'Listo en local');
      if (state === 'downloadable') {
        if (apiName === 'Translator') return t('Requires user gesture (new language pairs report downloadable)', 'Requiere gesto humano (pares nuevos reportan downloadable)');
        return t('Requires user gesture to download', 'Requiere gesto humano para descargar');
      }
      if (state === 'downloading') return t('Downloading model component…', 'Descargando componente del modelo…');
      if (state === 'unavailable') return t('Unsupported hardware/disk or policy-blocked', 'Hardware/disco no compatible o bloqueado');
      if (state === 'not exposed') return t('API not exposed in this browser build', 'API no expuesta en esta versión');
      if (state === 'unchecked') return t('Click Check Browser APIs', 'Pulsa Comprobar APIs');
      return t('Probe returned error', 'Error al consultar');
    }

    function formatProgressStage(phase, pct, ratio) {
      const displayPct = ratio > 0 && ratio < 0.01 ? '<1%' : `${pct}%`;
      if (phase === 'starting') return t('Starting download / checking Chrome component… 0%', 'Iniciando descarga / verificando componente Chrome… 0%');
      if (phase === 'loading') return t(`Unpacking & loading into memory… (${displayPct})`, `Descomprimiendo y cargando en memoria… (${displayPct})`);
      if (phase === 'ready') return t('100% completed · session released', '100% completado · sesión liberada');
      if (phase === 'aborted') return t('Download aborted via AbortController', 'Descarga abortada con AbortController');
      if (phase === 'error') return t('Creation failed — see diagnostic hint below', 'Error al crear sesión — revisa la guía inferior');
      if (phase === 'downloading') return t(`Downloading model… ${displayPct}`, `Descargando modelo… ${displayPct}`);
      return t('0% (idle)', '0% (inactivo)');
    }

    function buildRemediationHtml(spec, state, err) {
      const errName = err?.name || '';
      const errMsg = err?.message || '';
      const showFlagForTrial = (spec.name === 'Proofreader' || spec.name === 'SemanticEmbedder') && (['not exposed', 'unavailable'].includes(state) || err);
      if (!err && !showFlagForTrial) return '';

      if (spec.name === 'Proofreader') {
        const extra = errName === 'InvalidStateError'
          ? t('Chrome 150+ expert component unavailable (check ≥22 GB free disk, standard non-Incognito profile, and chrome://components).', 'Componente experto de Chrome 150+ no disponible (verifica ≥22 GB libres, perfil normal sin Incógnito y chrome://components).')
          : errName === 'NotAllowedError'
            ? t('User activation expired or Permissions-Policy blocked — click Create Session directly.', 'Activación de usuario expirada o bloqueada por Permissions-Policy — pulsa Crear sesión directamente.')
            : errName === 'NetworkError'
              ? t('Component download interrupted — verify an unmetered Wi-Fi/Ethernet connection and retry.', 'Descarga del componente interrumpida — verifica conexión sin límite de datos y reintenta.')
              : t('Proofreader is a Chrome 150+ English-only Developer Trial (always pass expectedInputLanguages: ["en"]). Enable flag & relaunch Chrome:', 'Proofreader es un Developer Trial solo inglés en Chrome 150+ (pasa siempre expectedInputLanguages: ["en"]). Activa el flag y reinicia Chrome:');
        return `<div class="lc-mc-callout-body">
          <span>⚠ ${esc(extra)}${errMsg ? ` <code>${esc(errName ? `${errName}: ${errMsg}` : errMsg)}</code>` : ''}</span>
          <div class="lc-mc-callout-actions">
            <button type="button" class="lc-mini-copy" data-copy="chrome://flags/#proofreader-api"><code data-original>chrome://flags/#proofreader-api</code> <span data-copy-label>${t('Copy', 'Copiar')}</span></button>
            <button type="button" class="lc-mini-copy" data-copy="chrome://on-device-internals"><code data-original>chrome://on-device-internals</code> <span data-copy-label>${t('Copy', 'Copiar')}</span></button>
            <a class="lc-mini-doc" href="${esc(spec.doc)}" target="_blank" rel="noreferrer">${t('Docs', 'Ver docs')} ↗</a>
          </div>
        </div>`;
      }

      if (spec.name === 'SemanticEmbedder') {
        return `<div class="lc-mc-callout-body">
          <span>⚠ ${t('Requires Chrome Canary 153+ with flag enabled and relaunch:', 'Requiere Chrome Canary 153+ con el flag activo y reinicio:')}${errMsg ? ` <code>${esc(errMsg)}</code>` : ''}</span>
          <div class="lc-mc-callout-actions">
            <button type="button" class="lc-mini-copy" data-copy="chrome://flags/#semantic-embedder-api"><code data-original>chrome://flags/#semantic-embedder-api</code> <span data-copy-label>${t('Copy', 'Copiar')}</span></button>
            <a class="lc-mini-doc" href="${esc(spec.doc)}" target="_blank" rel="noreferrer">${t('Explainer', 'Explainer')} ↗</a>
          </div>
        </div>`;
      }

      return `<div class="lc-mc-callout-body">
        <span>⚠ ${esc(errName ? `${errName}: ${errMsg}` : errMsg)} — ${t('Inspect hardware/disk (≥22 GB) and broker state:', 'Inspecciona hardware/disco (≥22 GB) y estado del broker:')}</span>
        <div class="lc-mc-callout-actions">
          <button type="button" class="lc-mini-copy" data-copy="chrome://on-device-internals"><code data-original>chrome://on-device-internals</code> <span data-copy-label>${t('Copy', 'Copiar')}</span></button>
          <a class="lc-mini-doc" href="${esc(spec.doc)}" target="_blank" rel="noreferrer">${t('Docs', 'Ver docs')} ↗</a>
        </div>
      </div>`;
    }

    function renderBoard(animate = false) {
      const snap = conciergeMachine.getSnapshot();
      const verifiedApi = snap.context.lastVerifiedApi;
      const activeApi = snap.context.activeApi;

      $('#board').innerHTML = currentRows.map((r, idx) => {
        const tone = stateTone(r.state);
        const disabled = ['unavailable', 'not exposed', 'unchecked'].includes(r.state) || Boolean(activeApi);
        const isVerified = verifiedApi === r.name && snap.state === 'session_verified';
        const isActive = activeApi === r.name && snap.state === 'preparing_session';
        const btnClass = tone === 'downloadable' ? 'lc-mc-btn-amber' : tone === 'downloading' ? 'lc-mc-btn-blue' : 'lc-mc-btn-dark';
        const calloutHtml = buildRemediationHtml(r, r.state, null);

        return `<div class="item lc-mc-row ${animate ? 'lc-mc-reveal' : ''} ${isVerified ? 'is-verified' : ''} ${isActive ? 'is-active' : ''}" data-api="${r.name}" style="--lc-row-idx:${idx}">
          <div class="lc-mc-row-header">
            <span class="lc-mc-code ${isVerified ? 'is-verified' : ''}" data-original>${r.code}</span>
            <div class="lc-mc-row-main">
              <div class="lc-mc-row-top">
                <strong class="lc-mc-api-name" data-original>${r.name}</strong>
                <span class="lc-mc-state-pill tone-${tone}" data-row-state="${r.name}" data-original>${esc(r.state)}</span>
                <span class="lc-mc-channel-tag" data-original>${esc(r.channel)}</span>
                <span class="lc-mc-verified-tag" data-row-verified="${r.name}" ${isVerified ? '' : 'hidden'}>✓ ${t('Verified & released', 'Sesión verificada y liberada')}</span>
              </div>
              <div class="lc-mc-row-meta">
                <span class="lc-mc-hint" data-row-hint="${r.name}">${esc(stateHint(r.state, r.name))}</span>
                <code class="lc-mc-opts">opts: ${esc(r.displayOpts)}</code>
              </div>
            </div>
            <button type="button" class="lc-mc-prepare-btn ${btnClass}" data-prepare="${r.name}" ${disabled ? 'disabled' : ''}>${t('Create Session', 'Crear sesión')}</button>
          </div>

          <div class="lc-mc-row-progress" data-row-progress="${r.name}" data-phase="${isVerified ? 'ready' : 'idle'}" ${isVerified || isActive ? '' : 'hidden'}>
            <div class="lc-mc-row-progress-head">
              <span data-row-progress-text>${isVerified ? formatProgressStage('ready', 100, 1) : formatProgressStage('starting', 0, 0)}</span>
              <div class="lc-mc-row-progress-right">
                <code data-row-progress-loaded data-original>${isVerified ? 'e.loaded: 1.00' : 'e.loaded: 0.00'}</code>
                <button type="button" class="secondary lc-mc-row-abort" data-row-abort="${r.name}" ${isActive ? '' : 'hidden'}>${t('Cancel', 'Cancelar')}</button>
              </div>
            </div>
            <div class="lc-mc-track">
              <span class="lc-mc-fill ${isVerified ? 'is-ready' : ''}" data-row-progress-fill style="width:${isVerified ? '100%' : '0%'}"></span>
            </div>
          </div>

          <div class="lc-mc-row-callout" data-row-callout="${r.name}" ${calloutHtml ? '' : 'hidden'}>${calloutHtml}</div>
        </div>`;
      }).join('');

      $$('[data-prepare]').forEach(btn => {
        btn.addEventListener('click', () => prepareSession(btn));
      });
      $$('[data-row-abort]').forEach(btn => {
        btn.addEventListener('click', () => prepController?.abort());
      });
    }

    function syncRowInPlace(apiName, { phase, pct, ratio, isActive, isVerified, state, err }) {
      const row = $(`[data-api="${apiName}"]`);
      if (!row) return;
      row.classList.toggle('is-active', Boolean(isActive));
      row.classList.toggle('is-verified', Boolean(isVerified));
      const codeEl = row.querySelector('.lc-mc-code');
      if (codeEl) codeEl.classList.toggle('is-verified', Boolean(isVerified));

      if (state) {
        const tone = stateTone(state);
        const pill = row.querySelector(`[data-row-state="${apiName}"]`);
        if (pill) {
          pill.textContent = state;
          pill.className = `lc-mc-state-pill tone-${tone}`;
        }
        const hint = row.querySelector(`[data-row-hint="${apiName}"]`);
        if (hint) hint.textContent = stateHint(state, apiName);
      }

      const verifiedTag = row.querySelector(`[data-row-verified="${apiName}"]`);
      if (verifiedTag) verifiedTag.hidden = !isVerified;

      const progWrap = row.querySelector(`[data-row-progress="${apiName}"]`);
      if (progWrap && phase) {
        const showProg = phase !== 'idle';
        progWrap.hidden = !showProg;
        progWrap.dataset.phase = phase;
        const textEl = progWrap.querySelector('[data-row-progress-text]');
        const loadedEl = progWrap.querySelector('[data-row-progress-loaded]');
        const fillEl = progWrap.querySelector('[data-row-progress-fill]');
        const abortEl = progWrap.querySelector(`[data-row-abort="${apiName}"]`);
        const safePct = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
        const safeRatio = Math.max(0, Math.min(1, Number(ratio) || 0));
        if (textEl) textEl.textContent = formatProgressStage(phase, safePct, safeRatio);
        if (loadedEl) loadedEl.textContent = `e.loaded: ${safeRatio.toFixed(2)}`;
        if (fillEl) {
          fillEl.classList.toggle('is-shimmer', phase === 'starting');
          fillEl.classList.toggle('is-loading', phase === 'loading');
          fillEl.classList.toggle('is-ready', phase === 'ready');
          fillEl.classList.toggle('is-error', phase === 'error' || phase === 'aborted');
          fillEl.style.width = phase === 'starting' ? '100%' : `${safePct}%`;
        }
        if (abortEl) abortEl.hidden = !isActive;
      }

      if (err !== undefined) {
        const spec = API_SPECS.find(s => s.name === apiName);
        const calloutEl = row.querySelector(`[data-row-callout="${apiName}"]`);
        if (calloutEl && spec) {
          const rowState = currentRows.find(r => r.name === apiName)?.state || 'unavailable';
          const html = buildRemediationHtml(spec, rowState, err);
          calloutEl.innerHTML = html;
          calloutEl.hidden = !html;
        }
      }
    }

    function syncBoardButtonsDisabled(busy) {
      $$('[data-prepare]').forEach(b => {
        const apiName = b.dataset.prepare;
        const row = currentRows.find(r => r.name === apiName);
        const ineligible = !row || ['unavailable', 'not exposed', 'unchecked'].includes(row.state);
        b.disabled = Boolean(busy) || ineligible;
      });
    }

    function syncPoolUI() {
      const pool = getPoolStats();
      const leaks = pool.activeCount;
      const poolPill = $('#mc-pool-pill');
      if (poolPill) {
        poolPill.textContent = `ai-session-pool · ${t('created', 'creadas')}: ${pool.createdTotal} · ${t('destroyed', 'destruidas')}: ${pool.destroyedTotal} · ${leaks === 0 ? t('0 leaks', '0 fugas') : `${leaks} ${t('active', 'activas')}`}`;
        poolPill.className = `lc-mc-pill ${leaks === 0 && pool.createdTotal > 0 ? 'tone-teal' : leaks > 0 ? 'tone-amber' : 'tone-neutral'}`;
      }
      if ($('#mc-kpi-created')) $('#mc-kpi-created').textContent = String(pool.createdTotal);
      if ($('#mc-kpi-destroyed')) $('#mc-kpi-destroyed').textContent = String(pool.destroyedTotal);
      if ($('#mc-kpi-active')) {
        $('#mc-kpi-active').textContent = leaks === 0 ? (pool.createdTotal > 0 ? `0 (${t('0 leaks', 'Sin fugas')})` : '0') : String(leaks);
      }
      const activeCard = $('#mc-kpi-active-card');
      if (activeCard) {
        activeCard.classList.toggle('is-verified', leaks === 0 && pool.createdTotal > 0);
        activeCard.classList.toggle('is-busy', leaks > 0);
      }
    }

    function updatePassProgressUI(phase, pct, ratio) {
      const safePct = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
      const safeRatio = ratio === null || ratio === undefined ? null : Math.max(0, Math.min(1, Number(ratio) || 0));
      const box = $('#mc-progress-box');
      const bar = $('#mc-progress');
      const fill = $('#mc-progress-fill');
      const label = $('#mc-progress-label');
      const loaded = $('#mc-progress-loaded');
      if (box) box.dataset.phase = phase;
      if (bar) bar.value = safePct;
      if (fill) {
        fill.classList.toggle('is-shimmer', phase === 'starting');
        fill.classList.toggle('is-loading', phase === 'loading');
        fill.classList.toggle('is-ready', phase === 'ready');
        fill.classList.toggle('is-error', phase === 'error' || phase === 'aborted');
        fill.style.width = phase === 'starting' ? '100%' : `${safePct}%`;
      }
      if (label) label.textContent = formatProgressStage(phase, safePct, safeRatio ?? 0);
      if (loaded) loaded.textContent = safeRatio === null ? 'e.loaded: — · monitor(m)' : `e.loaded: ${safeRatio.toFixed(2)} · monitor(m)`;
    }

    function syncConciergeUI(snap) {
      const { state, context } = snap;
      const fsmPill = $('#mc-fsm-pill');
      if (fsmPill) {
        const extra = state === 'ready' ? ` (${context.availableCount}/${API_SPECS.length})` : '';
        fsmPill.textContent = `FSM: ${state}${extra}`;
        fsmPill.className = `lc-mc-pill ${state === 'session_verified' || state === 'ready' ? 'tone-teal' : state === 'preparing_session' || state === 'checking' ? 'tone-blue' : state === 'error' ? 'tone-red' : 'tone-neutral'}`;
      }

      const passBadge = $('#mc-pass-badge');
      if (passBadge) {
        if (state === 'session_verified') {
          passBadge.textContent = `✓ ${t('User gesture confirmed', 'Gesto de usuario confirmado')}`;
          passBadge.className = 'lc-mc-pass-badge is-ok';
        } else if (state === 'preparing_session') {
          passBadge.textContent = `${t('Preparing', 'Preparando')} ${context.activeApi || ''}…`;
          passBadge.className = 'lc-mc-pass-badge is-busy';
        } else if (state === 'aborted') {
          passBadge.textContent = t('Preparation aborted', 'Preparación abortada');
          passBadge.className = 'lc-mc-pass-badge is-warn';
        } else if (state === 'error') {
          passBadge.textContent = t('Lifecycle error', 'Error de ciclo de vida');
          passBadge.className = 'lc-mc-pass-badge is-err';
        } else {
          passBadge.textContent = t('Waiting for user gesture', 'Esperando gesto del usuario');
          passBadge.className = 'lc-mc-pass-badge is-idle';
        }
      }

      const actPill = $('#mc-activation-pill');
      const actCard = $('#mc-activation-card');
      if (actPill && actCard) {
        const active = Boolean(context.userActivated) && (state === 'preparing_session' || state === 'session_verified');
        actPill.textContent = active ? 'true' : 'false';
        actPill.className = `lc-mc-state-pill ${active ? 'tone-available' : 'tone-neutral'}`;
        actCard.classList.toggle('is-active', active);
      }

      const abortBtn = $('#mc-abort');
      if (abortBtn) abortBtn.disabled = state !== 'preparing_session';

      const receipt = $('#mc-receipt');
      if (receipt) receipt.classList.toggle('is-verified', state === 'session_verified');

      const steps = $$('#mc-steps li');
      const doneUpTo = state === 'session_verified' ? 4 : state === 'preparing_session' ? 1 : state === 'ready' ? 1 : 0;
      steps.forEach((li, idx) => {
        const n = idx + 1;
        li.classList.toggle('is-done', n <= doneUpTo);
        li.classList.toggle('is-current', (state === 'preparing_session' && n === 2) || (state === 'checking' && n === 1));
      });

      if (state === 'session_verified') {
        updatePassProgressUI('ready', 100, 1);
        if (context.lastVerifiedApi) {
          syncRowInPlace(context.lastVerifiedApi, {
            phase: 'ready',
            pct: 100,
            ratio: 1,
            isActive: false,
            isVerified: true,
            err: null
          });
        }
      } else if (state === 'preparing_session') {
        const phase = context.downloadPhase || 'starting';
        const pct = context.downloadPercent ?? 0;
        const ratio = context.downloadRatio ?? 0;
        updatePassProgressUI(phase, pct, ratio);
        if (context.activeApi) {
          syncRowInPlace(context.activeApi, {
            phase,
            pct,
            ratio,
            isActive: true,
            isVerified: false,
            err: null
          });
        }
      } else if (state === 'aborted') {
        updatePassProgressUI('aborted', context.downloadPercent ?? 0, context.downloadRatio ?? 0);
      } else if (state === 'error') {
        updatePassProgressUI('error', context.downloadPercent ?? 0, context.downloadRatio ?? 0);
      } else if (state === 'idle') {
        updatePassProgressUI('idle', 0, null);
      }

      syncPoolUI();
    }

    async function prepareSession(btn) {
      if (!conciergeMachine.can('PREPARE_SESSION')) return;
      const name = btn.dataset.prepare;
      const spec = API_SPECS.find(s => s.name === name) || { name, opts: {} };
      const userActivated = Boolean(navigator.userActivation?.isActive);

      prepController = new AbortController();
      // Invoke withSession(..., { skipAvailabilityCheck: true }) synchronously inside click handler
      // BEFORE any await so Chrome's transient userActivation is never lost (critical for Proofreader).
      conciergeMachine.send('PREPARE_SESSION', { api: name, userActivated });
      syncBoardButtonsDisabled(true);

      try {
        await withSession(
          name,
          spec.opts,
          async () => {
            result(`${name} session created and released via destroy().`, 'Session lifecycle');
          },
          prepController.signal,
          {
            skipAvailabilityCheck: true,
            onProgress(info) {
              conciergeMachine.send('DOWNLOAD_PROGRESS', info);
            }
          }
        );

        conciergeMachine.send('SESSION_RELEASED');
        status(`${name} session created and released via destroy().`);
        triggerOneShot($('#mc-receipt'), 'lc-glow-release');
        triggerOneShot($('#mc-kpi-active-card'), 'lc-glow-release');

        // Re-check availability so 'downloadable' flips live to 'available' without tearing down buttons.
        try {
          const freshState = await available(name, spec.opts);
          const rowRef = currentRows.find(r => r.name === name);
          if (rowRef) rowRef.state = freshState;
          conciergeMachine.send('UPDATE_STATUS', { api: name, state: freshState });
          syncRowInPlace(name, { state: freshState, isActive: false, isVerified: true, phase: 'ready', pct: 100, ratio: 1, err: null });
        } catch { /* keep last known row state */ }
      } catch (e) {
        if (e?.name === 'AbortError') {
          conciergeMachine.send('SESSION_ABORTED');
          syncRowInPlace(name, { phase: 'aborted', pct: conciergeMachine.getContext().downloadPercent ?? 0, ratio: conciergeMachine.getContext().downloadRatio ?? 0, isActive: false, isVerified: false });
          status('Session preparation aborted via AbortController.', false);
        } else {
          conciergeMachine.send('SESSION_ERROR', e.message);
          syncRowInPlace(name, { phase: 'error', pct: conciergeMachine.getContext().downloadPercent ?? 0, ratio: conciergeMachine.getContext().downloadRatio ?? 0, isActive: false, isVerified: false, err: e });
          status(e.message, true);
        }
      } finally {
        prepController = null;
        syncBoardButtonsDisabled(false);
        const abortBtn = $('#mc-abort');
        if (abortBtn) abortBtn.disabled = true;
      }
    }

    async function inspect() {
      conciergeMachine.send('INSPECT');
      try {
        const rows = await Promise.all(API_SPECS.map(async spec => {
          try {
            return { ...spec, state: await available(spec.name, spec.opts) };
          } catch (e) {
            return { ...spec, state: e.name + ': ' + e.message };
          }
        }));
        currentRows = rows;
        const statuses = Object.fromEntries(rows.map(r => [r.name, r.state]));
        const availableCount = rows.filter(r => !['unavailable', 'not exposed'].includes(r.state)).length;
        conciergeMachine.send('INSPECT_DONE', { statuses, availableCount });
        renderBoard(true);
        status('Availability check complete.');
      } catch (e) {
        conciergeMachine.send('INSPECT_FAIL', e.message);
        throw e;
      }
    }

    $('#mc-abort').addEventListener('click', () => prepController?.abort());
    machines.get('ai-session-pool')?.subscribe(() => syncPoolUI());
    addEventListener('pagehide', () => prepController?.abort());

    renderBoard(false);
    syncConciergeUI(conciergeMachine.getSnapshot());
    run('#inspect', inspect);
  }

  /* =========================================================================
     DEMO 02 · stream-garden — Dark Telemetry Oscilloscope Studio (V2)
     ========================================================================= */
  if (id === 'stream-garden') {
    let controller = null;
    let rehearsalTimer = null;
    let waveSamples = [];

    const streamDrawer = setupDrawerHtml({
      themeClass: 'lc-setup-dark',
      title: t('Quick Setup · Chrome Built-in AI (Prompt API)', 'Setup rápido · Chrome Built-in AI (Prompt API)'),
      badge: t('Chrome 148+ Stable · 0 flags required', 'Chrome 148+ estable · 0 flags requeridos'),
      intro: t(
        'LanguageModel.promptStreaming() is stable in Chrome 148+ desktop with 0 flags (≥22 GB free disk). Use these diagnostic pages to inspect Gemini Nano status or try the Simulated stream in any browser.',
        'LanguageModel.promptStreaming() es estable en Chrome 148+ de escritorio sin flags (≥22 GB libres). Usa estas páginas de diagnóstico para revisar Gemini Nano o prueba Simular stream en cualquier navegador.'
      ),
      flags: [
        { value: 'chrome://on-device-internals', note: t('Broker State, eligibility & model size', 'Broker State, elegibilidad y tamaño del modelo') },
        { value: 'chrome://components', note: t('Optimization Guide On Device Model', 'Componente Optimization Guide On Device Model') },
        { value: 'chrome://flags/#prompt-api-sampling-mode', note: t('Optional samplingMode presets trial', 'Prueba opcional de presets samplingMode') }
      ],
      docs: [
        { label: 'Prompt API', href: 'https://developer.chrome.com/docs/ai/prompt-api' },
        { label: 'Session Management', href: 'https://developer.chrome.com/docs/ai/session-management' },
        { label: "Do's & Don'ts", href: 'https://developer.chrome.com/docs/ai/built-in-ai-dos-donts' },
        { label: t('Safe LLM Rendering', 'Renderizado seguro'), href: 'https://developer.chrome.com/docs/ai/render-llm-responses' }
      ]
    });

    app.innerHTML = `${fileBannerHtml()}
      <div class="lc-sg-led-bar full" aria-label="${t('Streaming telemetry status bar', 'Barra de telemetría de streaming')}">
        <div class="lc-sg-node">
          <span class="lc-sg-node-tag" data-original>SYS.NODE_02 // ${t('LIVE TELEMETRY', 'TELEMETRÍA EN DIRECTO')}</span>
          <span class="lc-sg-node-sub" data-original>Chrome 148+ Built-in AI · LanguageModel.promptStreaming({ signal }) · AsyncIterator</span>
        </div>
        <div class="lc-sg-leds">
          <span id="sg-led-fsm" class="lc-sg-led tone-idle"><i aria-hidden="true"></i><code>FSM: idle</code></span>
          <span id="sg-led-signal" class="lc-sg-led tone-cyan"><i aria-hidden="true"></i><code>AbortSignal.aborted: false</code></span>
          <span id="sg-led-sessions" class="lc-sg-led tone-ok"><i aria-hidden="true"></i><span>0 ${t('active sessions · 0 leaks', 'sesiones activas · 0 fugas')}</span></span>
        </div>
      </div>

      ${streamDrawer}

      <section class="panel lc-sg-panel lc-sg-control-panel">
        <div class="lc-sg-panel-head">
          <span class="lc-sg-badge-io" data-original>I/O CONTROLLER</span>
          <code class="lc-sg-proto" data-original>AbortController.prototype</code>
        </div>
        <h2>${t('Streaming & AbortController', 'Control de Prompt y Señal')}</h2>

        <label for="input">${t('Prompt', 'Prompt de entrada')}</label>
        <textarea id="input">Explain why streaming responses should support AbortController cancellation, in three short paragraphs.</textarea>

        <div class="lc-sg-section-label">${t('STREAMING MODE', 'MODO DE STREAMING')}</div>
        <div class="actions lc-sg-mode-actions">
          <button type="button" id="live" class="lc-sg-btn-live">${t('Stream with LanguageModel', 'Stream con LanguageModel')}</button>
          <button type="button" id="rehearse" class="secondary lc-sg-btn-sim">${t('Simulate stream', 'Simular stream')}</button>
        </div>

        <div class="lc-sg-kill-wrap">
          <button type="button" id="cancel" class="secondary lc-sg-kill" disabled>${t('Cancel (AbortController)', 'Cancelar (AbortController)')}</button>
          <div class="lc-sg-kill-meta" data-original>controller.abort() → DOMException("AbortError")</div>
        </div>

        <div class="lc-sg-guard-card">
          <div class="lc-sg-guard-top">
            <strong>${t('Navigation Protection', 'Protección de navegación')}</strong>
            <span class="lc-sg-guard-pill">✓ ${t('BOUND', 'VINCULADO')}</span>
          </div>
          <p><code>pagehide</code> ${t('listener ACTIVE — automatically aborts active streams and releases sessions on tab close.', 'listener ACTIVO — aborta automáticamente los streams y libera sesiones al cerrar la pestaña.')}</p>
        </div>

        <div class="lc-sg-topology">
          <div class="lc-sg-topo-head">
            <span>${t('CANCELLATION TOPOLOGY', 'TOPOLOGÍA DE CANCELACIÓN')}</span>
            <span data-original>1 SIGNAL : 2 HANDLERS</span>
          </div>
          <div class="lc-sg-topo-grid">
            <div class="lc-sg-topo-box">
              <div class="lc-sg-topo-label">${t('STREAM READER', 'LECTOR DE STREAM')}</div>
              <code>promptStreaming({ signal })</code>
              <span id="sg-topo-reader" class="lc-sg-topo-state">${t('Standby', 'En espera')}</span>
            </div>
            <div class="lc-sg-topo-box">
              <div class="lc-sg-topo-label">${t('SESSION CLEANUP', 'LIMPIEZA DE SESIÓN')}</div>
              <code>finally { session.destroy() }</code>
              <span id="sg-topo-session" class="lc-sg-topo-state">${t('Standby', 'En espera')}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="panel lc-sg-panel lc-sg-scope-panel">
        <div class="lc-sg-panel-head">
          <h2>${t('Stream Output', 'Osciloscopio de Salida en Vivo')}</h2>
          <span id="sg-live-pill" class="lc-sg-live-pill is-idle">${t('STANDBY', 'EN ESPERA')}</span>
        </div>

        <div id="sg-abort-banner" class="lc-sg-abort-banner" hidden>
          <strong>⚠ ${t('AbortError caught cleanly · Partial output preserved on screen', 'AbortError capturado limpiamente · Salida parcial preservada en pantalla')}</strong>
          <span>${t('Generation stopped immediately without throwing an unhandled error or leaking the active session.', 'La generación se detuvo de inmediato sin error fatal ni fuga de la sesión activa.')}</span>
        </div>

        <div class="lc-sg-meters">
          <div class="lc-sg-meter lc-sg-meter-mode">
            <span class="lc-sg-meter-k">${t('ACTIVE MODE', 'MODO ACTIVO')}</span>
            <span class="result-label lc-sg-mode-val" id="mode-label">Ready</span>
          </div>
          <div class="lc-sg-meter">
            <span class="lc-sg-meter-k">${t('CHUNKS', 'CHUNKS')}</span>
            <strong id="sg-chunks" class="lc-sg-meter-num">0</strong>
          </div>
          <div class="lc-sg-meter">
            <span class="lc-sg-meter-k">${t('CHARACTERS', 'CARACTERES')}</span>
            <strong id="sg-chars" class="lc-sg-meter-num">0</strong>
          </div>
        </div>

        <div class="lc-sg-scope-box">
          <div class="lc-sg-scope-top">
            <code>for await (const chunk of stream)</code>
            <span id="sg-scope-meta" class="lc-sg-scope-meta">${t('Idle · awaiting chunk cadence', 'Inactivo · esperando llegada de chunks')}</span>
          </div>
          <svg id="sg-wave" class="lc-sg-wave" viewBox="0 0 520 84" preserveAspectRatio="none" aria-hidden="true">
            <line x1="0" y1="21" x2="520" y2="21" class="lc-sg-grid-line" />
            <line x1="0" y1="42" x2="520" y2="42" class="lc-sg-grid-line is-mid" />
            <line x1="0" y1="63" x2="520" y2="63" class="lc-sg-grid-line" />
            <polyline id="sg-wave-line" class="lc-sg-wave-line" points="0,68 520,68" />
            <polyline id="sg-wave-tail" class="lc-sg-wave-tail" points="" />
            <line id="sg-abort-marker" class="lc-sg-abort-marker" x1="-10" y1="6" x2="-10" y2="78" />
            <circle id="sg-abort-dot" class="lc-sg-abort-dot" cx="-10" cy="68" r="4" />
          </svg>
        </div>

        <div class="lc-sg-output-wrap">
          <div class="lc-sg-output-head">
            <span data-original>#result · ${t('Incremental Stream Buffer', 'Búfer Incremental del Stream')}</span>
            <span id="sg-partial-tag" class="lc-sg-partial-tag" hidden>${t('Partial output preserved', 'Salida parcial preservada')}</span>
          </div>
          <div id="result" class="output lc-sg-output" aria-live="polite" data-original>${t('Run an action to inspect the output.', 'Ejecuta una acción para inspeccionar la salida.')}</div>
        </div>

        <div id="sg-hygiene-card" class="lc-sg-hygiene">
          <div class="lc-sg-hygiene-top">
            <div>
              <strong>${t('Memory Hygiene Ledger (try / finally)', 'Libro de Higiene de Memoria (try / finally)')}</strong>
              <div id="sg-hygiene-stats" class="lc-sg-hygiene-stats" data-original>activeCount: 0 · createdTotal: 0 · destroyedTotal: 0</div>
            </div>
            <span id="sg-hygiene-badge" class="lc-sg-hygiene-badge is-clean">✓ ${t('0 leaks', '0 fugas')}</span>
          </div>
          <p id="sg-hygiene-note" class="lc-sg-hygiene-note">${t('finally { session.destroy() } guarantees deterministic VRAM/RAM cleanup on completion, abort, or error.', 'finally { session.destroy() } garantiza la liberación determinista de VRAM/RAM al completar, abortar o fallar.')}</p>
        </div>
      </section>`;

    bindCopyDelegation(app);

    const startRehearsal = {
      target: 'rehearsing',
      assign: () => ({ mode: 'rehearsal', chunks: 0, characters: 0, lastAbortChunk: null, lastError: null })
    };
    const startLive = {
      target: 'streaming',
      assign: () => ({ mode: 'live', chunks: 0, characters: 0, lastAbortChunk: null, lastError: null })
    };
    const recordChunk = (ctx, part) => ({
      chunks: (ctx.chunks || 0) + 1,
      characters: (ctx.characters || 0) + part.length
    });

    const streamMachine = createMachine({
      id: 'stream-garden',
      initial: 'idle',
      host: app,
      context: { mode: null, chunks: 0, characters: 0, lastAbortChunk: null, lastError: null },
      states: {
        idle: { on: { START_REHEARSAL: startRehearsal, START_STREAM: startLive } },
        rehearsing: {
          busy: true,
          on: {
            CHUNK: { target: 'rehearsing', assign: recordChunk },
            COMPLETE: 'completed',
            ABORT: { target: 'aborted', assign: ctx => ({ lastAbortChunk: ctx.chunks }) },
            FAIL: { target: 'error', assign: (_, lastError) => ({ lastError }) }
          }
        },
        streaming: {
          busy: true,
          on: {
            CHUNK: { target: 'streaming', assign: recordChunk },
            COMPLETE: 'completed',
            ABORT: { target: 'aborted', assign: ctx => ({ lastAbortChunk: ctx.chunks }) },
            FAIL: { target: 'error', assign: (_, lastError) => ({ lastError }) }
          }
        },
        completed: { on: { START_REHEARSAL: startRehearsal, START_STREAM: startLive } },
        aborted: { on: { START_REHEARSAL: startRehearsal, START_STREAM: startLive } },
        error: { on: { START_REHEARSAL: startRehearsal, START_STREAM: startLive } }
      },
      onTransition(snap, meta) {
        const active = snap.state === 'rehearsing' || snap.state === 'streaming';
        $('#live').disabled = active;
        $('#rehearse').disabled = active;
        $('#cancel').disabled = !active;
        $('#result')?.setAttribute('aria-busy', active ? 'true' : 'false');
        syncStreamUI(snap, meta);
      }
    });

    function drawWaveform(aborted = false) {
      const line = $('#sg-wave-line');
      const tail = $('#sg-wave-tail');
      const marker = $('#sg-abort-marker');
      const dot = $('#sg-abort-dot');
      if (!line || !marker) return;
      if (!waveSamples.length) {
        line.setAttribute('points', '0,68 520,68');
        if (tail) tail.setAttribute('points', '');
        marker.setAttribute('x1', '-10');
        marker.setAttribute('x2', '-10');
        marker.classList.remove('is-laser');
        if (dot) dot.setAttribute('cx', '-10');
        return;
      }
      const maxPoints = 32;
      const stepX = 500 / maxPoints;
      const pts = ['0,68'];
      let lastX = 0;
      waveSamples.slice(-maxPoints).forEach((len, i) => {
        const xBase = Math.round(10 + i * stepX);
        const peakY = Math.max(12, 68 - Math.min(54, 14 + len * 3.8));
        pts.push(`${Math.max(0, xBase - 4)},68`);
        pts.push(`${xBase},${peakY.toFixed(1)}`);
        pts.push(`${Math.min(516, xBase + 5)},68`);
        lastX = Math.min(516, xBase + 5);
      });
      if (aborted) {
        if (tail) tail.setAttribute('points', `${lastX},68 520,68`);
        marker.setAttribute('x1', String(lastX));
        marker.setAttribute('x2', String(lastX));
        marker.classList.add('is-laser');
        if (dot) {
          dot.setAttribute('cx', String(lastX));
          dot.setAttribute('cy', '68');
        }
      } else {
        if (tail) tail.setAttribute('points', '');
        marker.setAttribute('x1', '-10');
        marker.setAttribute('x2', '-10');
        marker.classList.remove('is-laser');
        if (dot) dot.setAttribute('cx', '-10');
      }
      line.setAttribute('points', pts.join(' '));
      line.classList.toggle('is-aborted', aborted);
    }

    function syncStreamPoolUI(state) {
      const pool = getPoolStats();
      const active = pool.activeCount;
      const led = $('#sg-led-sessions');
      if (led) {
        led.innerHTML = `<i aria-hidden="true"></i><span>${active > 0
          ? `${t('Active sessions', 'Sesiones activas')}: ${active}`
          : `✓ 0 ${t('active sessions · 0 leaks', 'sesiones activas · 0 fugas')}`}</span>`;
        led.className = `lc-sg-led ${active > 0 ? 'tone-amber' : 'tone-ok'}`;
      }
      if ($('#sg-hygiene-stats')) {
        $('#sg-hygiene-stats').textContent = `activeCount: ${active} · createdTotal: ${pool.createdTotal} · destroyedTotal: ${pool.destroyedTotal}`;
      }
      const card = $('#sg-hygiene-card');
      const badge = $('#sg-hygiene-badge');
      const note = $('#sg-hygiene-note');
      if (card && badge && note) {
        const isStreaming = state === 'streaming' || state === 'rehearsing';
        card.classList.toggle('is-armed', isStreaming);
        card.classList.toggle('is-clean', !isStreaming && (state === 'aborted' || state === 'completed'));
        if (isStreaming) {
          badge.textContent = t('finally { destroy() } armed', 'finally { destroy() } armado');
          badge.className = 'lc-sg-hygiene-badge is-armed';
          note.textContent = state === 'streaming'
            ? t('Native session active; AbortSignal and finally { session.destroy() } are armed.', 'Sesión nativa activa; AbortSignal y finally { session.destroy() } están armados.')
            : t('Simulated timer active; AbortSignal cancels timers cleanly without allocating VRAM.', 'Temporizador simulado activo; AbortSignal detiene el timer limpiamente sin asignar VRAM.');
        } else if (state === 'aborted') {
          badge.textContent = `✓ ${t('Clean exit · 0 leaks', 'Salida limpia · 0 fugas')}`;
          badge.className = 'lc-sg-hygiene-badge is-clean';
          note.textContent = pool.destroyedTotal > 0
            ? t(`session.destroy() executed automatically in finally (${pool.createdTotal} created, ${pool.destroyedTotal} destroyed, 0 leaks).`, `session.destroy() ejecutado automáticamente en finally (${pool.createdTotal} creadas, ${pool.destroyedTotal} destruidas, 0 fugas).`)
            : t('AbortSignal stopped the local timer cleanly and released the controller (0 active sessions).', 'AbortSignal detuvo limpiamente el temporizador local y liberó el controlador (0 sesiones activas).');
        } else if (state === 'completed') {
          badge.textContent = `✓ ${t('Released · 0 leaks', 'Liberada · 0 fugas')}`;
          badge.className = 'lc-sg-hygiene-badge is-clean';
          note.textContent = t('Stream finished cleanly and finally released all resources with 0 memory leaks.', 'El stream finalizó limpiamente y el bloque finally liberó todos los recursos con 0 fugas.');
        } else {
          badge.textContent = `✓ ${t('0 leaks', '0 fugas')}`;
          badge.className = 'lc-sg-hygiene-badge is-clean';
        }
      }
    }

    function syncStreamUI(snap, meta) {
      const { state, context } = snap;
      const active = state === 'streaming' || state === 'rehearsing';
      const aborted = state === 'aborted';

      const fsmLed = $('#sg-led-fsm');
      if (fsmLed) {
        fsmLed.innerHTML = `<i aria-hidden="true"></i><code>FSM: ${state}${active ? ' (busy)' : ''}</code>`;
        fsmLed.className = `lc-sg-led ${active ? 'tone-live' : aborted ? 'tone-amber' : state === 'error' ? 'tone-red' : 'tone-idle'}`;
      }

      const sigLed = $('#sg-led-signal');
      if (sigLed) {
        const isAbortedSig = aborted || Boolean(controller?.signal?.aborted);
        sigLed.innerHTML = `<i aria-hidden="true"></i><code>AbortSignal.aborted: ${isAbortedSig ? 'true' : 'false'}</code>`;
        sigLed.className = `lc-sg-led ${isAbortedSig ? 'tone-red' : 'tone-cyan'}`;
      }

      const livePill = $('#sg-live-pill');
      if (livePill) {
        if (state === 'streaming') {
          livePill.textContent = `● ${t('LIVE STREAMING', 'STREAM EN VIVO')}`;
          livePill.className = 'lc-sg-live-pill is-live';
        } else if (state === 'rehearsing') {
          livePill.textContent = `● ${t('SIMULATED STREAM', 'STREAM SIMULADO')}`;
          livePill.className = 'lc-sg-live-pill is-sim';
        } else if (aborted) {
          livePill.textContent = t('ABORTED · PRESERVED', 'ABORTADO · PRESERVADO');
          livePill.className = 'lc-sg-live-pill is-aborted';
        } else if (state === 'completed') {
          livePill.textContent = `✓ ${t('COMPLETED', 'COMPLETADO')}`;
          livePill.className = 'lc-sg-live-pill is-done';
        } else if (state === 'error') {
          livePill.textContent = t('ERROR', 'ERROR');
          livePill.className = 'lc-sg-live-pill is-err';
        } else {
          livePill.textContent = t('STANDBY', 'EN ESPERA');
          livePill.className = 'lc-sg-live-pill is-idle';
        }
      }

      if ($('#sg-abort-banner')) $('#sg-abort-banner').hidden = !aborted;
      if ($('#sg-partial-tag')) $('#sg-partial-tag').hidden = !aborted;
      if ($('#sg-chunks')) $('#sg-chunks').textContent = String(context.chunks || 0);
      if ($('#sg-chars')) $('#sg-chars').textContent = String(context.characters || 0);

      if ($('#sg-scope-meta')) {
        if (active) {
          $('#sg-scope-meta').textContent = `${t('Chunk', 'Chunk')} #${context.chunks || 0} · ${context.mode === 'rehearsal' ? '65ms timer' : 'AsyncIterator'}`;
        } else if (aborted) {
          $('#sg-scope-meta').textContent = `ABORT @ chunk #${context.lastAbortChunk ?? context.chunks ?? 0}`;
        } else if (state === 'completed') {
          $('#sg-scope-meta').textContent = `${t('Stream closed cleanly', 'Stream cerrado limpiamente')} · ${context.chunks} chunks`;
        } else {
          $('#sg-scope-meta').textContent = t('Idle · awaiting chunk cadence', 'Inactivo · esperando llegada de chunks');
        }
      }

      if ($('#sg-topo-reader')) {
        $('#sg-topo-reader').textContent = active ? t('Active pipe', 'Canal activo') : aborted ? `✓ ${t('Aborted', 'Cerrado')}` : state === 'completed' ? `✓ ${t('Drained', 'Finalizado')}` : t('Standby', 'En espera');
      }
      if ($('#sg-topo-session')) {
        $('#sg-topo-session').textContent = active ? t('Armed (finally)', 'Armado (finally)') : (aborted || state === 'completed') ? `✓ ${t('Released', 'Liberada')}` : t('Standby', 'En espera');
      }

      drawWaveform(aborted);
      syncStreamPoolUI(state);
      if (meta && (meta.event === 'ABORT' || meta.event === 'COMPLETE')) {
        triggerOneShot($('#sg-hygiene-card'), 'lc-pulse-freed');
      }
    }

    const waitChunk = (ms, signal) => new Promise((resolve, reject) => {
      if (signal.aborted) {
        reject(new DOMException('Stream aborted.', 'AbortError'));
        return;
      }
      const onAbort = () => {
        clearTimeout(rehearsalTimer);
        rehearsalTimer = null;
        reject(new DOMException('Stream aborted.', 'AbortError'));
      };
      rehearsalTimer = setTimeout(() => {
        rehearsalTimer = null;
        signal.removeEventListener('abort', onAbort);
        resolve();
      }, ms);
      signal.addEventListener('abort', onAbort, { once: true });
    });

    $('#cancel').addEventListener('click', () => controller?.abort());

    async function stream(rehearsal) {
      const startEvent = rehearsal ? 'START_REHEARSAL' : 'START_STREAM';
      if (!streamMachine.can(startEvent)) return;
      waveSamples = [];
      controller = new AbortController();
      const signal = controller.signal;
      streamMachine.send(startEvent);
      result('', rehearsal ? 'Simulated stream (local timer)' : 'LanguageModel.promptStreaming()');
      try {
        if (rehearsal) {
          const text = 'Streaming output lets the UI render tokens incrementally as they arrive.\n\nPassing an AbortSignal allows the user to cancel generation immediately and free the underlying session.';
          for (const part of text.match(/\S+\s*/g)) {
            if (signal.aborted) throw new DOMException('Stream aborted.', 'AbortError');
            $('#result').textContent += part;
            waveSamples.push(part.trim().length || 2);
            streamMachine.send('CHUNK', part);
            await waitChunk(65, signal);
          }
        } else {
          await withSession('LanguageModel', {}, async s => {
            for await (const chunk of s.promptStreaming($('#input').value, { signal })) {
              $('#result').textContent += chunk;
              waveSamples.push(String(chunk).trim().length || 3);
              streamMachine.send('CHUNK', chunk);
            }
          }, signal);
        }
        streamMachine.send('COMPLETE');
        status(rehearsal ? 'Simulated stream complete.' : 'Native stream complete; session released.');
      } catch (e) {
        if (e.name === 'AbortError') {
          streamMachine.send('ABORT');
          status('Aborted via AbortController; partial output preserved.', false);
        } else {
          streamMachine.send('FAIL', e.message);
          status(e.message, true);
        }
      } finally {
        clearTimeout(rehearsalTimer);
        rehearsalTimer = null;
        controller = null;
        syncStreamUI(streamMachine.getSnapshot());
      }
    }

    machines.get('ai-session-pool')?.subscribe(() => syncStreamPoolUI(streamMachine.getState()));
    syncStreamUI(streamMachine.getSnapshot());
    run('#live', () => stream(false));
    run('#rehearse', () => stream(true));
    addEventListener('pagehide', () => {
      clearTimeout(rehearsalTimer);
      rehearsalTimer = null;
      controller?.abort();
    });
  }

  /* =========================================================================
     DEMO 03 · iframe-passport — Swiss Blueprint Customs Border Control (V2)
     ========================================================================= */
  if (id === 'iframe-passport') {
    function computeTarget() {
      const local = ['localhost', '127.0.0.1'].includes(location.hostname);
      if (isFileProtocol) {
        return {
          local: false,
          hostOrigin: 'http://localhost:8080',
          origin: 'http://localhost:8081',
          href: `http://localhost:8081/demos/iframe-probe.html?lang=${I18N.lang}`
        };
      }
      const target = new URL('iframe-probe.html', location.href);
      if (local) target.port = location.port === '8081' ? '8080' : '8081';
      target.search = '?lang=' + I18N.lang;
      target.hash = '';
      return { local, hostOrigin: location.origin, origin: target.origin, href: target.href };
    }

    const preview = computeTarget();
    const headerValue = `Permissions-Policy: language-model=(self "${preview.origin}")`;

    const passportDrawer = setupDrawerHtml({
      themeClass: 'lc-setup-blueprint',
      title: t('Diagnostics & Official Permissions-Policy Docs', 'Diagnóstico y documentación oficial de Permissions-Policy'),
      badge: t('Chrome 148+ Stable · Dual-Origin :8080 ⇄ :8081', 'Chrome 148+ estable · Doble origen :8080 ⇄ :8081'),
      intro: t(
        'Built-in AI defaults to Permissions-Policy: (self) — cross-origin iframes are denied until explicitly delegated. Run npm run serve locally to test real :8080 ⇄ :8081 origin isolation.',
        'La IA integrada usa Permissions-Policy: (self) por defecto — los iframes de otro origen se deniegan hasta delegarlos. Ejecuta npm run serve para probar el aislamiento real :8080 ⇄ :8081.'
      ),
      flags: [
        { value: 'npm run serve', note: t('Start local dual-origin server (:8080 & :8081)', 'Levantar servidor local de doble origen (:8080 y :8081)') },
        { value: 'chrome://on-device-internals', note: t('Inspect on-device broker eligibility', 'Inspeccionar elegibilidad del broker local') },
        { value: 'chrome://components', note: t('Verify Gemini Nano component status', 'Verificar componente Gemini Nano') }
      ],
      docs: [
        { label: 'Permissions-Policy (MDN)', href: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy' },
        { label: 'Prompt API (iframes)', href: 'https://developer.chrome.com/docs/ai/prompt-api' },
        { label: "Do's & Don'ts", href: 'https://developer.chrome.com/docs/ai/built-in-ai-dos-donts' }
      ]
    });

    app.innerHTML = `${fileBannerHtml()}
      <div class="lc-ip-bridge full" aria-label="${t('Cross-origin bridge status', 'Estado del puente cross-origin')}">
        <div class="lc-ip-bridge-left">
          <span class="lc-ip-bridge-eyebrow" data-original>DEMO 03 · CROSS-ORIGIN &amp; PERMISSIONS-POLICY</span>
          <code id="ip-bridge-origins" class="lc-ip-bridge-origins" data-original>${esc(preview.hostOrigin)} ⇄ ${esc(preview.origin)}</code>
        </div>
        <span id="ip-fsm-pill" class="lc-ip-fsm-pill is-idle">FSM: idle</span>
      </div>

      ${passportDrawer}

      <section class="panel lc-ip-panel lc-ip-host-panel">
        <div class="lc-ip-panel-top">
          <span class="lc-ip-tag is-blue" data-original>ORIGIN A · ${t('HOST', 'HOST PRINCIPAL')}</span>
          <code id="ip-origin-a" class="lc-ip-origin-code" data-original>${esc(preview.hostOrigin)}</code>
        </div>

        <h2>${t('Iframe Permissions-Policy', 'Cabina Host · Delegación allow')}</h2>
        <p class="lc-ip-lead">${t('Test', 'Prueba la delegación de')} <code>allow="language-model"</code> ${t('delegation across two distinct local origins (:8080 and :8081).', 'entre dos orígenes locales distintos (:8080 y :8081).')}</p>

        <div class="lc-ip-toggle-card" id="ip-toggle-card">
          <label class="lc-ip-toggle-label">
            <input id="delegate" type="checkbox">
            <span>
              <strong>${t('Add', 'Agregar')} <code>allow="language-model"</code> ${t('to iframe', 'al iframe')}</strong>
              <small>${t('Grants explicit Built-in AI delegation to the child origin', 'Concede delegación explícita de IA integrada al documento hijo')}</small>
            </span>
          </label>
          <span id="ip-delegation-pill" class="lc-ip-del-pill is-off">${t('Delegation: OFF', 'Delegación: OFF')}</span>
        </div>

        <button type="button" id="load" class="lc-ip-load-btn">${t('Load iframe probe', 'Cargar prueba de iframe')}</button>

        <div class="lc-ip-block-head">
          <span>${t('LIVE GENERATED &lt;iframe&gt; MARKUP', 'MARKUP &lt;iframe&gt; GENERADO EN VIVO')}</span>
          <span class="lc-ip-sync-tag" data-original>DOM SYNC</span>
        </div>
        <pre id="markup" class="lc-ip-code" tabindex="0"></pre>
        <div id="ip-markup-note" class="lc-ip-markup-note is-denied">⚠ ${t('Without allow="language-model" attribute', 'Sin atributo allow="language-model"')}</div>

        <div class="lc-ip-http-card">
          <div class="lc-ip-http-head">
            <span class="lc-ip-http-title">${t('RECOMMENDED HOST HTTP HEADER', 'CABECERA HTTP RECOMENDADA EN EL HOST')}</span>
            <button type="button" class="lc-mini-copy" id="ip-copy-header" data-copy="${esc(headerValue)}"><span data-copy-label>${t('Copy', 'Copiar')}</span></button>
          </div>
          <code id="ip-http-header" data-original>${esc(headerValue)}</code>
          <p class="lc-ip-http-desc">${t('Effective permission is the intersection of the parent HTTP header and the iframe allow attribute.', 'El permiso efectivo es la intersección entre la cabecera HTTP del host y el atributo allow del iframe.')}</p>
        </div>
      </section>

      <div id="ip-boundary" class="lc-ip-boundary" aria-hidden="true">
        <span class="lc-ip-boundary-pill">${t('CROSS-ORIGIN BOUNDARY ⇄', 'FRONTERA CROSS-ORIGIN ⇄')}</span>
      </div>

      <section class="panel lc-ip-panel lc-ip-guest-panel" id="ip-guest-panel">
        <div class="lc-ip-panel-top">
          <span id="ip-origin-b-tag" class="lc-ip-tag" data-original>ORIGIN B · ${t('EMBEDDED IFRAME', 'IFRAME EMBEBIDO')}</span>
          <code id="ip-origin-b" class="lc-ip-origin-code" data-original>${esc(preview.origin)}</code>
        </div>

        <h2>${t('Iframe Probe Report', 'Pasaporte de Segundo Origen')}</h2>

        <div class="lc-ip-passport-head">
          <div>
            <div class="lc-ip-passport-eyebrow">${t('CUSTOMS CONTROL', 'CONTROL ADUANERO')}</div>
            <strong class="lc-ip-passport-title">${t('Second-origin passport', 'Pasaporte de segundo origen')}</strong>
            <code class="lc-ip-passport-file" data-original>iframe-probe.html?lang=${esc(I18N.lang)}</code>
          </div>
          <div id="ip-stamp" class="lc-ip-stamp is-idle">${t('AWAITING PROBE', 'ESPERANDO SONDA')}</div>
        </div>

        <div id="ip-channel-bar" class="lc-ip-channel-bar">
          <span>${t('postMessage channel:', 'Canal postMessage:')}</span>
          <code data-original>sameOrigin(event, frame.src)</code>
          <span id="ip-channel-state" class="lc-ip-channel-state">${t('Idle', 'Pendiente')}</span>
        </div>

        <div class="lc-ip-frame-wrap">
          <iframe id="probe" title="Permissions-Policy probe"></iframe>
        </div>

        <div class="lc-ip-block-head">
          <span>${t('POLICY PROBE REPORT (RAW JSON)', 'REPORTE DE SONDA DE POLÍTICA (JSON)')}</span>
          <span class="lc-ip-sync-tag" data-original>inferenceRequested: false</span>
        </div>
        <pre id="probe-result" class="lc-ip-code lc-ip-json" aria-live="polite" tabindex="0">No probe loaded.</pre>

        <div id="ip-verdict-note" class="lc-ip-verdict-note is-idle">
          ${t('Principle of least privilege: LanguageModel existing in the parent document never auto-authorizes a cross-origin iframe.', 'Principio de menor privilegio: que LanguageModel exista en el documento padre no autoriza automáticamente a un iframe cross-origin.')}
        </div>
      </section>`;

    bindCopyDelegation(app);

    const passportMachine = createMachine({
      id: 'iframe-passport',
      initial: 'idle',
      host: app,
      context: { delegated: false, targetOrigin: preview.origin, policyAllowed: null, languageModelExposed: null, lastError: null },
      states: {
        idle: {
          on: {
            TOGGLE_DELEGATE: { target: 'idle', assign: (_, delegated) => ({ delegated }) },
            PROBE: { target: 'probing', assign: (_, p) => ({ delegated: p.delegated, targetOrigin: p.targetOrigin, lastError: null }) },
            FAIL: { target: 'error', assign: (_, lastError) => ({ lastError }) }
          }
        },
        probing: {
          busy: true,
          on: {
            PROBE: { target: 'probing', assign: (_, p) => ({ delegated: p.delegated, targetOrigin: p.targetOrigin, lastError: null }) },
            REPORT: [
              {
                target: 'allowed',
                guard: (_, data) => data?.languageModelPolicyAllowed === true,
                assign: (_, data) => ({
                  policyAllowed: true,
                  languageModelExposed: Boolean(data.languageModelExposed),
                  lastError: null
                })
              },
              {
                target: 'denied',
                guard: (_, data) => data?.languageModelPolicyAllowed === false,
                assign: (_, data) => ({
                  policyAllowed: false,
                  languageModelExposed: Boolean(data.languageModelExposed),
                  lastError: null
                })
              },
              {
                target: 'error',
                assign: (_, data) => ({
                  policyAllowed: null,
                  languageModelExposed: Boolean(data.languageModelExposed),
                  lastError: String(data.languageModelPolicyAllowed)
                })
              }
            ],
            FAIL: { target: 'error', assign: (_, lastError) => ({ lastError }) }
          }
        },
        allowed: {
          on: {
            TOGGLE_DELEGATE: { target: 'idle', assign: (_, delegated) => ({ delegated }) },
            PROBE: { target: 'probing', assign: (_, p) => ({ delegated: p.delegated, targetOrigin: p.targetOrigin, lastError: null }) },
            FAIL: { target: 'error', assign: (_, lastError) => ({ lastError }) }
          }
        },
        denied: {
          on: {
            TOGGLE_DELEGATE: { target: 'idle', assign: (_, delegated) => ({ delegated }) },
            PROBE: { target: 'probing', assign: (_, p) => ({ delegated: p.delegated, targetOrigin: p.targetOrigin, lastError: null }) },
            FAIL: { target: 'error', assign: (_, lastError) => ({ lastError }) }
          }
        },
        error: {
          on: {
            TOGGLE_DELEGATE: { target: 'idle', assign: (_, delegated) => ({ delegated }) },
            PROBE: { target: 'probing', assign: (_, p) => ({ delegated: p.delegated, targetOrigin: p.targetOrigin, lastError: null }) }
          }
        }
      },
      onTransition(snap, meta) {
        syncPassportUI(snap, meta);
      }
    });

    function syncMarkupPreview(delegated, animateSweep = false) {
      const target = computeTarget();
      const allow = delegated ? 'language-model' : target.local ? '' : "language-model 'none'";
      $('#markup').textContent = `<iframe src="${target.href}"${allow ? ` allow="${allow}"` : ''}></iframe>`;
      $('#markup').classList.toggle('is-delegated', delegated);
      const pill = $('#ip-delegation-pill');
      const card = $('#ip-toggle-card');
      const note = $('#ip-markup-note');
      if (pill) {
        pill.textContent = delegated ? t('Delegation: ON', 'Delegación: ON') : t('Delegation: OFF', 'Delegación: OFF');
        pill.className = `lc-ip-del-pill ${delegated ? 'is-on' : 'is-off'}`;
      }
      if (card) card.classList.toggle('is-delegated', delegated);
      if (note) {
        note.textContent = delegated
          ? `✓ ${t('Attribute allow="language-model" injected into DOM', 'Atributo allow="language-model" inyectado en el DOM')}`
          : `⚠ ${t('Without allow="language-model" attribute', 'Sin atributo allow="language-model"')}`;
        note.className = `lc-ip-markup-note ${delegated ? 'is-allowed' : 'is-denied'}`;
      }
      if (animateSweep) {
        triggerOneShot($('#markup'), 'lc-sweep-allow');
        triggerOneShot(note, 'lc-sweep-allow');
      }
    }

    function syncPassportUI(snap, meta) {
      const { state } = snap;
      const fsmPill = $('#ip-fsm-pill');
      if (fsmPill) {
        fsmPill.textContent = `FSM: ${state}`;
        fsmPill.className = `lc-ip-fsm-pill is-${state}`;
      }

      const boundary = $('#ip-boundary');
      if (boundary) boundary.classList.toggle('is-probing', state === 'probing');

      const guestPanel = $('#ip-guest-panel');
      const originBTag = $('#ip-origin-b-tag');
      const stamp = $('#ip-stamp');
      const channelBar = $('#ip-channel-bar');
      const channelState = $('#ip-channel-state');
      const verdictNote = $('#ip-verdict-note');

      if (guestPanel) {
        guestPanel.classList.toggle('is-allowed', state === 'allowed');
        guestPanel.classList.toggle('is-denied', state === 'denied' || state === 'error');
      }
      if (originBTag) {
        originBTag.className = `lc-ip-tag ${state === 'allowed' ? 'is-green' : state === 'denied' || state === 'error' ? 'is-red' : ''}`;
      }
      if (stamp) {
        if (state === 'allowed') {
          stamp.textContent = `✓ ${t('ALLOWED · PERMISSIONS-POLICY OK', 'AUTORIZADO · PERMISSIONS-POLICY OK')}`;
          stamp.className = 'lc-ip-stamp is-allowed';
        } else if (state === 'denied') {
          stamp.textContent = `✕ ${t('DENIED · NO DELEGATION', 'DENEGADO · SIN DELEGACIÓN')}`;
          stamp.className = 'lc-ip-stamp is-denied';
        } else if (state === 'probing') {
          stamp.textContent = t('INSPECTING ORIGIN…', 'INSPECCIONANDO ORIGEN…');
          stamp.className = 'lc-ip-stamp is-probing';
        } else if (state === 'error') {
          stamp.textContent = `⚠ ${t('PROBE ERROR', 'ERROR DE SONDA')}`;
          stamp.className = 'lc-ip-stamp is-denied';
        } else {
          stamp.textContent = t('AWAITING PROBE', 'ESPERANDO SONDA');
          stamp.className = 'lc-ip-stamp is-idle';
        }
        if (meta && meta.event === 'REPORT' && (state === 'allowed' || state === 'denied')) {
          triggerOneShot(stamp, 'lc-stamp-slam');
        }
      }
      if (channelBar && channelState) {
        const verified = state === 'allowed' || state === 'denied';
        channelBar.classList.toggle('is-verified', verified);
        channelState.textContent = verified ? `✓ ${t('Verified', 'Verificado')}` : state === 'probing' ? t('Waiting…', 'Esperando…') : t('Idle', 'Pendiente');
      }
      if (verdictNote) {
        if (state === 'allowed') {
          verdictNote.textContent = t('Delegation granted: the cross-origin iframe can now call availability() and create sessions under host control.', 'Delegación concedida: el iframe cross-origin ya puede consultar availability() y crear sesiones bajo control del host.');
          verdictNote.className = 'lc-ip-verdict-note is-allowed';
        } else if (state === 'denied') {
          verdictNote.textContent = t('Blocked by default Permissions-Policy: LanguageModel existing in the parent tab never auto-authorizes a cross-origin iframe.', 'Bloqueado por Permissions-Policy por defecto: que LanguageModel exista en el padre nunca autoriza automáticamente a un iframe cross-origin.');
          verdictNote.className = 'lc-ip-verdict-note is-denied';
        } else {
          verdictNote.textContent = t('Principle of least privilege: LanguageModel existing in the parent document never auto-authorizes a cross-origin iframe.', 'Principio de menor privilegio: que LanguageModel exista en el documento padre no autoriza automáticamente a un iframe cross-origin.');
          verdictNote.className = 'lc-ip-verdict-note is-idle';
        }
      }
    }

    $('#delegate').addEventListener('change', () => {
      const delegated = $('#delegate').checked;
      syncMarkupPreview(delegated, true);
      passportMachine.send('TOGGLE_DELEGATE', delegated);
    });

    run('#load', () => {
      if (location.protocol === 'file:') {
        passportMachine.send('FAIL', 'Serve over HTTP (npm run serve) to test iframe policy.');
        throw new Error('Serve over HTTP (npm run serve) to test iframe policy.');
      }
      const frame = $('#probe');
      const target = new URL('iframe-probe.html', location.href);
      const local = ['localhost', '127.0.0.1'].includes(location.hostname);
      if (local) target.port = location.port === '8081' ? '8080' : '8081';
      target.search = '?lang=' + I18N.lang;
      target.hash = '';
      const delegated = $('#delegate').checked;
      const allow = delegated ? 'language-model' : local ? '' : "language-model 'none'";
      if (allow) frame.setAttribute('allow', allow);
      else frame.removeAttribute('allow');
      passportMachine.send('PROBE', { delegated, targetOrigin: target.origin });
      frame.src = target.href;
      $('#markup').textContent = `<iframe src="${target.href}"${allow ? ` allow="${allow}"` : ''}></iframe>`;
      syncMarkupPreview(delegated, false);
      status('Iframe probe loaded.');
    });

    addEventListener('message', event => {
      const frame = $('#probe');
      if (event.source !== frame.contentWindow || event.data?.kind !== 'ai-policy-probe') return;
      if (!sameOrigin(event, frame.src)) return;
      $('#probe-result').textContent = JSON.stringify(event.data, null, 2);
      passportMachine.send('REPORT', event.data);
    });

    syncMarkupPreview(false, false);
    syncPassportUI(passportMachine.getSnapshot());
  }
})();
