/* Full English parity for all 20 slides of slides-lifecycle/ (self-contained, zero root dependency). */
window.TALK_EN = {
  title: 'Production-Ready Built-in AI: Session Lifecycles, AbortController & Permissions-Policy',
  defaults: {
    structure: '30-minute practical talk on production Built-in AI: 20 slides and 3 live demos',
    language: 'English',
    city: 'Bogotá',
  },
  sources: [
    { title: 'Built-in AI APIs: Do’s and Don’ts · Chrome for Developers', url: 'https://developer.chrome.com/docs/ai/built-in-ai-dos-donts' },
    { title: 'The Prompt API (LanguageModel) · Chrome 148 Stable', url: 'https://developer.chrome.com/docs/ai/prompt-api' },
    { title: 'Best practices for session management · Prompt API', url: 'https://developer.chrome.com/docs/ai/session-management' },
    { title: 'Get started with built-in AI · Hardware & Diagnostics', url: 'https://developer.chrome.com/docs/ai/get-started' },
    { title: 'Best practices to render streamed LLM responses', url: 'https://developer.chrome.com/docs/ai/render-llm-responses' },
    { title: 'Control browser features with Permissions-Policy', url: 'https://developer.chrome.com/docs/privacy-security/permissions-policy' },
    { title: 'Summarizer, Translator & Language Detector APIs', url: 'https://developer.chrome.com/docs/ai/built-in-apis' },
    { title: 'W3C WebML Prompt API Spec & Explainer', url: 'https://github.com/webmachinelearning/prompt-api' },
    { title: '@types/dom-chromium-ai · DefinitelyTyped', url: 'https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/dom-chromium-ai' },
  ],
  slides: [
    {
      id: 'opening',
      title: 'Local AI in production<br>starts before the<br>first token.',
      subtitle: 'Session lifecycles, AbortController,<br>and Permissions-Policy in Chrome.',
      speaker: 'Sebastián Gómez · Google Developer Expert (Web Technologies)',
      notes: [
        'Hi, I am Sebastián Gómez, Google Developer Expert in Web Technologies. If you caught our previous talks on Built-in AI or WebMCP, you know on-device browser AI is no longer just a demo: Summarizer, Translator, and LanguageDetector shipped stable in Chrome 138, and LanguageModel — the Prompt API — shipped to web stable in Chrome 148.\n\nThe gap is that the three-line docs snippet rarely survives production. Calling prompt() is the easy part; production means handling multi-gigabyte model downloads safely, letting users cancel streams without leaking VRAM, and delegating access across cross-origin iframes.\n\nOver the next 30 minutes we will cover those three pillars with four runnable code patterns, three live demos, a take-home auditor prompt, and a prize quiz at the end.',
      ],
    },
    {
      id: 'naive-create-trap',
      eyebrow: 'Act 1 · Before the first token',
      title: 'Why calling create() on load<br>breaks production.',
      subtitle: 'Assuming the model is ready blocks UX, network, and hardware.',
      meme: {
        alt: 'Smiling developer pressing a laptop button while a huge heavy golden AI crate drops onto a sweating browser window with a red frowning progress bar',
        top: 'await LanguageModel.create() inside DOMContentLoaded…',
        bottom: 'No user gesture → NotAllowedError. Unsupported device → broken UI.',
      },
      points: [
        {
          title: 'Fails without user activation',
          body: 'When a model is "downloadable", create() requires navigator.userActivation.isActive or rejects with NotAllowedError.',
        },
        {
          title: 'Strict hardware gates',
          body: 'Desktop only: ≥22 GB free (auto-evicts below 10 GB), GPU >4 GB VRAM or 16 GB RAM + 4 CPU cores. Build a clean fallback.',
        },
      ],
      builds: ['Requires user gesture', 'Hardware gates & fallback'],
      notes: [
        'Here is the number-one mistake teams make on day one with Built-in AI: calling LanguageModel.create() on page load. It looks fine on your laptop where Gemini Nano is already cached, but on a real user device it lands like that crate on the browser.',
        'First: if the model is not on disk yet, Chrome refuses to kick off a multi-gigabyte download without explicit intent. Without navigator.userActivation.isActive, create() rejects immediately with NotAllowedError.',
        'Second: Chrome foundation-model APIs currently require desktop hardware with at least 22 GB free disk — and Chrome evicts the model if free space drops below 10 GB — plus a GPU with more than 4 GB VRAM or 16 GB RAM and 4 CPU cores. Without a fallback path, you break the page for everyone else.',
      ],
    },
    {
      id: 'availability-fsm',
      eyebrow: 'Act 1 · Availability contract',
      title: 'availability() is a<br>4-state machine.',
      subtitle: 'Not a boolean: probe first, download only after a click.',
      media: [
        {
          badge: 'availability() → create() → promptStreaming() → destroy()',
          alt: 'Looping animation of Chrome Built-in AI lifecycle: probing with availability(), creating on userActivation with downloadprogress, aborting streaming via AbortController, and releasing VRAM via destroy()',
          caption: 'unavailable · downloadable · downloading · available — never trigger downloads on load.',
        },
      ],
      points: [
        {
          title: 'Identical options rule',
          body: 'Pass the exact same expectedInputs and expectedOutputs to both availability() and create().',
        },
        {
          title: 'Translator anti-fingerprinting',
          body: 'Translator.availability() reports "downloadable" for pairs your origin has not created yet to prevent fingerprinting.',
        },
      ],
      builds: ['Identical options rule', 'Translator privacy note'],
      notes: [
        'Model local AI as an explicit state machine. As the animation shows, availability() never returns a boolean and never downloads anything: it returns one of four exact states — unavailable, downloadable, downloading, or available.',
        'One rule eliminates subtle bugs: pass the exact same core options object to availability() and create(). If you probe English text and then create a session asking for Spanish or audio, the effective state may not match.',
        'And note Translator API privacy: even if a language pack is already on disk from another site, Chrome reports "downloadable" until your origin creates it on a user gesture so sites cannot fingerprint installed languages.',
      ],
    },
    {
      id: 'availability-code',
      title: 'Pattern 1: Safe probing<br>with availability().',
      subtitle: 'Feature-detect, declare real languages, and fall back without create().',
      builds: ['Probe without downloading', 'Handle all 4 states'],
      stepCallouts: [
        'Declare expectedInputs and expectedOutputs once (5 desktop languages from Chrome 149+: en, es, ja, de, fr).',
        'Guard "LanguageModel" in self and await availability(opts); route "unavailable" straight to fallback.',
        'Show an explicit Download CTA only for "downloadable"; never call create() cold on load.',
      ],
      codeLegend: [
        { tag: '1. Shared core opts', desc: 'Exact same object for availability() and create(); 5 languages in Chrome 149+.', color: 'blue', step: 0 },
        { tag: '2. availability(opts)', desc: 'Zero download triggered; keep ordinary UI or server fallback on "unavailable".', color: 'yellow', step: 1 },
        { tag: '3. "downloadable" gate', desc: 'Render an explicit CTA and wait for a click before creating a session.', color: 'green', step: 2 },
      ],
      notes: [
        'Let us start with Pattern 1. Declare your core options once: expectedInputs and expectedOutputs. Starting in Chrome 149, both LanguageModel and Summarizer support five desktop languages: English, Spanish, Japanese, German, and French.',
        'Feature-detect LanguageModel directly on self — never the retired window.ai — and await LanguageModel.availability(opts). If it returns "unavailable" because of hardware, mobile, or Permissions-Policy, drop straight into your fallback with zero uncaught errors.',
        'If it returns "downloadable", render a clear button so the user opts into the download. Only when the state is "available" or "downloading" do you prepare the local AI workspace — all without downloading a single byte.',
      ],
      codeDemoTitle: 'Model Concierge · 6 APIs',
      codeLabel: 'Chrome 148+ · Prompt API · Zero-download probe',
    },
    {
      id: 'gesture-download-code',
      title: 'Pattern 2: User gesture<br>& downloadprogress.',
      subtitle: 'Check userActivation, show normalized progress, and catch network errors.',
      builds: ['create() with signal', 'monitor + e.loaded', 'NotAllowed & NetworkError'],
      stepCallouts: [
        'Verify navigator.userActivation.isActive inside the click handler before triggering a download.',
        'Pass ...opts and an AbortSignal to LanguageModel.create() so users can cancel slow transfers.',
        'Inside monitor(m), e.loaded is normalized 0..1 (e.total === 1) and always fires at least 0 and 1.',
        'Catch NotAllowedError (missing gesture or policy block) and NetworkError (dropped transfer).',
      ],
      codeLegend: [
        { tag: 'userActivation.isActive', desc: 'Mandatory whenever availability() is "downloadable" or "downloading".', color: 'blue', step: 0 },
        { tag: 'create({ ...opts, signal })', desc: 'Exact same options as availability() plus cancellation signal.', color: 'yellow', step: 1 },
        { tag: 'downloadprogress (0..1)', desc: 'e.total === 1 for privacy (no raw bytes); always fires 0 and 1.', color: 'blue', step: 2 },
        { tag: 'catch (err)', desc: 'Separate NotAllowedError (gesture/policy) from NetworkError.', color: 'green', step: 3 },
      ],
      notes: [
        'When the user clicks your Enable Local AI button, check navigator.userActivation.isActive. Watch out for chaining slow awaits before create(), because transient user activation can expire.',
        'Call LanguageModel.create() reusing the exact opts object and passing an AbortController signal so a slow download or route change can cancel cleanly.',
        'The monitor(m) callback delivers downloadprogress events. For privacy, Chrome hides raw byte sizes: e.loaded is normalized from 0 to 1 with e.total equal to 1, so compute Math.round(e.loaded * 100). The spec also guarantees at least two events — 0 and 1 — even when the model is already cached.',
        'Finally, handle NotAllowedError (missing gesture or Permissions-Policy denial) separately from NetworkError (connectivity drop mid-download).',
      ],
      codeDemoTitle: 'Model Concierge · 6 APIs',
      codeLabel: 'Chrome 148+ · User-activated create with progress',
    },
    {
      id: 'demo-concierge',
      demoTitle: 'Model Concierge',
      title: 'Live 6-API availability board.',
      subtitle: 'Probe LanguageModel, Summarizer, Translator, Detector, Proofreader, and SemanticEmbedder with zero downloads on load.',
      steps: [
        'Open the demo: on page load there are 0 created sessions and 0 automatic downloads.',
        'Click "Check Browser APIs" to query availability() across all 6 APIs using their real options.',
        'Click "Create Session" on LanguageModel under an explicit user click and verify immediate destroy() release.',
      ],
      watchTitle: 'What to watch live',
      watchItems: [
        'Real per-API states: unavailable, downloadable, downloading, or available.',
        'Translator probes { sourceLanguage: "es", targetLanguage: "en" } without fingerprinting.',
        'Clean lifecycle balance: created === destroyed right after the test.',
      ],
      notes: [
        'Let us see this live in Demo 01: Model Concierge. Opening the page creates zero sessions and starts zero downloads.\n\nClicking Check Browser APIs probes all six Chrome Built-in AI APIs — LanguageModel, Summarizer, LanguageDetector, Translator with an es→en pair, Proofreader, and SemanticEmbedder — calling only availability().\n\nThen, on an explicit click of Create Session for LanguageModel, we have active user activation: we create the session, inspect the contract, and immediately release it in finally so zero sessions leak.',
      ],
    },
    {
      id: 'runaway-stream-trap',
      eyebrow: 'Act 2 · Streaming, abort & memory',
      title: 'Unstoppable streams leak<br>VRAM and quota.',
      subtitle: 'Without a Stop button and deterministic destroy(), Chrome pays the bill.',
      meme: {
        alt: 'Cracked browser monitor overflowing with glowing brain cubes and smoking RAM sticks next to an untouched red trash switch, while a developer strolls away sipping coffee',
        top: '“The user closed the modal… garbage collection will clean up the session.”',
        bottom: 'No AbortController or destroy() → pinned VRAM and burned contextWindow.',
      },
      points: [
        {
          title: 'No Stop button hurts UX',
          body: 'When a generation goes off track without AbortController, users wait helplessly while wasted tokens eat contextWindow.',
        },
        {
          title: 'Waiting on GC pins GPU memory',
          body: 'Live sessions retain model RAM/VRAM until you explicitly invoke session.destroy().',
        },
      ],
      builds: ['Runaway streaming', 'VRAM leaks without destroy()'],
      notes: [
        'Moving into Act 2. You created a session cleanly and started streaming tokens. Look what happens when nobody flips that red switch on the wall: destroy().',
        'First, local inference runs directly on the user’s GPU or CPU. If the first paragraph is wrong and there is no Stop button wired to AbortController, the model keeps burning compute and contextWindow quota.',
        'Second, in JavaScript you cannot wait for garbage collection to free GPU memory. Opening sessions across modals or route transitions without calling session.destroy() piles up zombie sessions until Chrome throws OperationError.',
      ],
    },
    {
      id: 'streaming-abort-code',
      title: 'Pattern 3: promptStreaming,<br>AbortController & finally.',
      subtitle: 'Stop mid-sentence, keep partial text, and release VRAM every time.',
      builds: ['Delta chunks', 'Handle AbortError', 'finally + pagehide'],
      stepCallouts: [
        'Create a fresh AbortController per turn and pass { signal } to both create() and promptStreaming().',
        'promptStreaming() yields incremental delta chunks via ReadableStream<string>; append to textContent.',
        'AbortError is expected cancellation: keep partial output and Chrome rolls back the aborted turn from quota.',
        'finally { session?.destroy(); } plus BFCache-safe pagehide guarantees zero leaked sessions.',
      ],
      codeLegend: [
        { tag: 'AbortController + signal', desc: 'One signal aborts both create() and active promptStreaming().', color: 'blue', step: 0 },
        { tag: 'for await (chunk)', desc: 'Incremental delta chunks via textContent; never innerHTML += chunk.', color: 'yellow', step: 1 },
        { tag: 'AbortError ≠ failure', desc: 'Preserve partial text; Chrome rolls back aborted turn from contextWindow.', color: 'blue', step: 2 },
        { tag: 'finally + pagehide', desc: 'destroy() always runs; use pagehide (never unload) to keep BFCache.', color: 'green', step: 3 },
      ],
      notes: [
        'This is the core production inference pattern. Create a fresh AbortController per run and pass its signal to both create() and promptStreaming(). Clicking Cancel or starting a new turn calls ctrl.abort().',
        'promptStreaming() synchronously returns a ReadableStream of string deltas, so append each chunk to textContent — never overwrite the whole block and never do innerHTML += chunk.',
        'A great detail in the Prompt API spec: aborting with signal stops generation and rolls back that aborted prompt/response pair from session history, preserving contextWindow quota. Catch AbortError cleanly without flashing a red error banner.',
        'Finally, session?.destroy() runs unconditionally in finally, and hooking ctrl.abort() to pagehide — never unload — tears down cleanly on navigation without breaking Chrome’s Back/Forward Cache.',
      ],
      codeDemoTitle: 'Stream Garden · Live Abort',
      codeLabel: 'Chrome 148+ · Cancellable stream & deterministic cleanup',
    },
    {
      id: 'session-hygiene-rendering',
      title: 'Session hygiene & safe streamed rendering.',
      subtitle: 'Three architecture decisions for real apps running Chrome Built-in AI:',
      diagram: [
        {
          title: '1. Baseline + clone()',
          body: 'Reuse your system prompt without leaking history across tasks:',
          items: [
            { label: 'Pre-warm 1 baseSession', value: 'initialPrompts only at create()' },
            { label: 'Clone per task & destroy', value: 'const t = await base.clone({ signal })' },
          ],
          color: 'blue',
        },
        {
          title: '2. Context budget',
          body: 'Current LanguageModel web names (Chrome 148+):',
          items: [
            { label: 'Measure before prompting', value: 'contextUsage / contextWindow' },
            { label: 'Handle eviction & limits', value: 'contextoverflow · QuotaExceededError' },
          ],
          color: 'yellow',
          step: 1,
        },
        {
          title: '3. XSS-safe output',
          body: 'Treat every LLM token as untrusted user content:',
          items: [
            { label: 'Fast plain text', value: 'el.textContent += chunk' },
            { label: 'Streamed Markdown', value: 'streaming-markdown + Sanitizer / DOMPurify' },
          ],
          color: 'green',
          step: 2,
        },
      ],
      builds: ['Track contextWindow', 'Sanitize streamed output'],
      notes: [
        'Beyond a single turn, three architecture choices keep production apps predictable. First: baseline plus clone(). Because LanguageModel is stateful, pre-warm one clean baseSession with initialPrompts once the user enters your AI workspace, call base.clone() per task, and destroy the clone in finally. Stateless Task APIs like Summarizer or Translator can be reused across inputs while the panel stays open.',
        'Second: drop legacy 2024 names. On the web, LanguageModel uses session.contextUsage, session.contextWindow, measureContextUsage(), and the contextoverflow event. When a single prompt exceeds the window, Chrome rejects with QuotaExceededError exposing .requested and .contextWindow.',
        'Third: never write container.innerHTML += chunk. It triggers O(n²) reparsing, layout flicker, and XSS risks when payloads span chunks. Use textContent for plain text, or streaming-markdown paired with the Sanitizer API or DOMPurify over the accumulated output.',
      ],
    },
    {
      id: 'demo-stream-garden',
      demoTitle: 'Stream Garden',
      title: 'Clean mid-stream abort in live action.',
      subtitle: 'Start a live or rehearsed stream, abort midway, and confirm zero active sessions.',
      steps: [
        'Start streaming (native LanguageModel.promptStreaming or deterministic stage rehearsal).',
        'Let the first phrases stream in, then click "Cancel (AbortController)" mid-sentence.',
        'Inspect the result: partial output preserved, clean AbortError state, and active sessions back to 0.',
      ],
      watchTitle: 'What to watch live',
      watchItems: [
        'Explicit FSM transition: streaming → aborted without a red error banner.',
        'AbortSignal.aborted flips to true immediately and halts token generation.',
        'finally calls destroy(), keeping created === destroyed (zero leaks).',
      ],
      notes: [
        'Let us run Demo 02: Stream Garden. It supports both live LanguageModel.promptStreaming() and a deterministic rehearsal mode so we can inspect the exact mid-stream cut reliably.\n\nI start the stream, let tokens flow in, and click Cancel midway. Notice three outcomes: the partial output stays intact for the user, the status reflects an expected AbortController cancellation rather than a fatal error, and active sessions return to zero immediately via finally { destroy() }.',
      ],
    },
    {
      id: 'iframe-blindspot',
      eyebrow: 'Act 3 · Cross-origin boundaries',
      title: '“Works in my tab…<br>fails inside the iframe.”',
      subtitle: 'By default, Built-in AI APIs enforce a self allowlist.',
      meme: {
        alt: 'Split comic: on the left a smiling developer with a glowing green badge walks through an open door; on the right the same developer inside a dark picture frame with a missing badge is stopped by a stern guard in sunglasses',
        leftLabel: 'Top-level tab (self)',
        rightLabel: 'Cross-origin iframe',
        bottom: 'Without allow="language-model" → availability() returns "unavailable" and create() throws NotAllowedError.',
      },
      points: [
        {
          title: 'Denied silently by default',
          body: 'In micro-frontends, CMS embeds, or partner widgets, Chrome blocks cross-origin Built-in AI unless explicitly delegated.',
        },
        {
          title: 'Two tells inside the child frame',
          body: 'availability() resolves to "unavailable" without throwing, while create() rejects with NotAllowedError.',
        },
      ],
      builds: ['Default allowlist is self', 'unavailable + NotAllowedError'],
      notes: [
        'Act 3 covers the bug that costs teams hours as soon as an AI widget ships inside a partner portal, CMS, or micro-frontend: everything passes in your own tab, then breaks inside a cross-origin iframe.',
        'It is not a model crash — it is an intentional security boundary. Every Built-in AI API defaults to Permissions-Policy allowlist self, so cross-origin iframes enter without permission.',
        'The symptoms are easy to misread as a hardware issue: inside the iframe, availability() resolves to "unavailable" silently, and calling create() rejects with NotAllowedError.',
      ],
    },
    {
      id: 'permissions-policy-flow',
      eyebrow: 'Act 3 · Explicit delegation',
      title: 'Cross-origin delegation<br>via Permissions-Policy.',
      subtitle: 'Effective permission is the intersection of host header and iframe allow.',
      media: [
        {
          badge: ':8080 (host) → Permissions-Policy + allow="language-model" → :8081 (iframe)',
          alt: 'Looping animation of cross-origin boundary between :8080 host and :8081 iframe: blocked without allow attribute, then permitted with allow="language-model" and origin-checked postMessage',
          caption: 'Per-API tokens: language-model · summarizer · translator · language-detector · proofreader.',
        },
      ],
      points: [
        {
          title: 'Strict intersection rule',
          body: 'An iframe allow="" attribute can only delegate a feature that the parent document itself is permitted by HTTP header.',
        },
        {
          title: 'Why not Web Workers?',
          body: 'No Built-in AI API runs in Web Workers today because workers lack a responsible document for Permissions-Policy checks.',
        },
      ],
      builds: ['Intersection rule', 'Why Web Workers are excluded'],
      notes: [
        'Every Built-in AI API has its own Permissions-Policy token: language-model, summarizer, translator, language-detector, and proofreader. You can delegate translation to an embed without exposing the full Prompt API.',
        'The core rule in the animation is intersection: the host server permits the exact origin in its Permissions-Policy HTTP header, and the parent document grants the token via the iframe allow attribute. Never ship wildcard * in production.',
        'This also explains a question that comes up at every conference: why are Web Workers still unsupported across all Built-in AI APIs? Because workers currently lack a responsible document for Permissions-Policy evaluation.',
      ],
    },
    {
      id: 'permissions-policy-code',
      title: 'Pattern 4: HTTP header,<br>allow & runtime check.',
      subtitle: 'Delegate only to trusted origins and inspect policy with zero download.',
      builds: ['Delegate on <iframe>', 'Inspect at runtime'],
      stepCallouts: [
        'Set the host HTTP Permissions-Policy header with self and the exact embed origin (never *).',
        'Grant the specific token via <iframe allow="language-model"> (or semicolon-separated tokens).',
        'Inspect (document.permissionsPolicy || document.featurePolicy)?.allowsFeature() without downloading a model.',
      ],
      codeLegend: [
        { tag: '1. Host HTTP Header', desc: 'Allow self plus the exact trusted embed origin; never wildcard *.', color: 'blue', step: 0 },
        { tag: '2. <iframe allow="...">', desc: 'Delegate language-model (or summarizer; translator) to the frame.', color: 'yellow', step: 1 },
        { tag: '3. allowsFeature()', desc: 'Defensive featurePolicy fallback in Chrome stable; zero download.', color: 'green', step: 2 },
      ],
      notes: [
        'Here is the complete three-layer delegation setup. First, on the host HTTP response header, list self and the exact trusted embed origin — or disable it on non-AI routes with language-model=().',
        'Second, add allow="language-model" to the iframe element. Separate multiple tokens with semicolons, or explicitly revoke even a same-origin frame with allow="language-model \'none\'".',
        'Third, inside the frame you can inspect permission status without downloading any model. Chrome stable still exposes document.featurePolicy while document.permissionsPolicy sits behind experimental flags, so the defensive fallback lets allowsFeature("language-model") separate a policy block from a hardware limit immediately.',
      ],
      codeDemoTitle: 'Iframe Passport · :8080 ↔ :8081',
      codeLabel: 'HTTP + HTML + JS · Zero-download policy check',
    },
    {
      id: 'demo-iframe-passport',
      demoTitle: 'Iframe Passport',
      title: 'Live two-origin probe (:8080 → :8081).',
      subtitle: 'Watch allowsFeature("language-model") flip in real time as we toggle the iframe allow attribute.',
      steps: [
        'Load the cross-origin probe on localhost:8081 WITHOUT delegation: observe languageModelPolicyAllowed: false.',
        'Check the allow="language-model" toggle and reload the probe frame on the second origin.',
        'Inspect the origin-verified postMessage JSON: flips to true with inferenceRequested: false (zero download).',
      ],
      watchTitle: 'What to watch live',
      watchItems: [
        'Two real origins running side by side (:8080 parent and :8081 probe iframe).',
        'Parent verifies event.source and event.origin before accepting probe JSON.',
        'Reproducible in seconds even on a machine without Gemini Nano downloaded.',
      ],
      notes: [
        'Let us test this live in Demo 03: Iframe Passport. Our local server serves two separate origins — port 8080 and port 8081 — to demonstrate a real cross-origin boundary.\n\nFirst I load the probe without the allow attribute: the :8081 iframe posts back its origin-verified JSON showing languageModelPolicyAllowed: false.\n\nNow I check the delegation toggle to add allow="language-model" and reload. Immediately it flips to true, with inferenceRequested: false — proving we verified the policy boundary without triggering any download.',
      ],
    },
    {
      id: 'debugging-telemetry',
      title: 'Production checklist & Chrome diagnostics.',
      subtitle: 'Official debugging tools and the 7 checks before shipping to production:',
      diagram: [
        {
          title: '1. Chrome Diagnostics',
          body: 'Inspect hardware eligibility, model footprint, and broker state:',
          items: [
            { label: 'Broker State & disk size', value: 'chrome://on-device-internals' },
            { label: 'Gemini Nano component', value: 'chrome://components' },
            { label: 'Official DevTools tool', value: 'Web AI Studio DevTools' },
          ],
          color: 'blue',
        },
        {
          title: '2. 2026 Contracts',
          body: 'Stay aligned with Chrome 148–149 web contracts:',
          items: [
            { label: 'Official TS definitions', value: '@types/dom-chromium-ai' },
            { label: '7 web presets (Chrome 148+)', value: 'samplingMode (no topK/temp)' },
            { label: '5 desktop languages (149+)', value: 'en · es · ja · de · fr' },
          ],
          color: 'yellow',
          step: 1,
        },
        {
          title: '3. 7-Point Guard',
          body: 'Your pull-request checklist for every local AI feature:',
          items: [
            { label: 'Probe & download', value: 'availability() · userActivation · progress' },
            { label: 'Stream & memory', value: 'AbortController · destroy() · pagehide' },
            { label: 'Safety & embeds', value: 'Sanitizer · Permissions-Policy' },
          ],
          color: 'green',
          step: 2,
        },
      ],
      builds: ['Chrome 148–149 contracts', 'The 7-point PR guard'],
      notes: [
        'Keep this diagnostic map handy. Whenever availability() returns unavailable and you need to know why, open chrome://on-device-internals and inspect the Broker State tab, check Optimization Guide On Device Model in chrome://components, and install the Web AI Studio DevTools extension.',
        'For TypeScript, install @types/dom-chromium-ai — remembering it provides types only, not runtime support — and adopt the seven web samplingMode presets introduced in Chrome 148 instead of Extensions-only topK and temperature.',
        'And run every pull request against this 7-point guard: availability() probing, userActivation gating, downloadprogress UI, AbortController cancellation, finally plus pagehide cleanup, sanitized rendering, and explicit Permissions-Policy.',
      ],
    },
    {
      id: 'demos-and-docs',
      eyebrow: 'Interactive demos & official docs',
      title: 'Try all 3 demos today.',
      subtitle: 'Scan any live demo and bookmark Chrome’s official Built-in AI documentation.',
      demoCards: [
        { title: 'Demo 01 · Model Concierge', sub: 'availability() across 6 APIs', href: '../demos/model-concierge.html', qr: 'assets/qr/demo-model-concierge.svg', tone: 'blue' },
        { title: 'Demo 02 · Stream Garden', sub: 'AbortController + destroy()', href: '../demos/stream-garden.html', qr: 'assets/qr/demo-stream-garden.svg', tone: 'yellow' },
        { title: 'Demo 03 · Iframe Passport', sub: 'Permissions-Policy :8080/:8081', href: '../demos/iframe-passport.html', qr: 'assets/qr/demo-iframe-passport.svg', tone: 'green' },
      ],
      links: [
        { label: 'Built-in AI: Do’s & Don’ts', href: 'https://developer.chrome.com/docs/ai/built-in-ai-dos-donts' },
        { label: 'Prompt API (Chrome 148+)', href: 'https://developer.chrome.com/docs/ai/prompt-api' },
        { label: 'Session Management', href: 'https://developer.chrome.com/docs/ai/session-management' },
        { label: 'Render LLM Responses', href: 'https://developer.chrome.com/docs/ai/render-llm-responses' },
        { label: 'Permissions-Policy', href: 'https://developer.chrome.com/docs/privacy-security/permissions-policy' },
      ],
      notes: [
        'Here are all three interactive demos with scannable QR codes so you can try them on Chrome 148+, plus the five official Chrome docs backing every pattern in this talk. Before we wrap up, I have a practical gift for your team…',
      ],
    },
    {
      id: 'prompt-gift',
      eyebrow: 'Take-home gift for attendees',
      title: 'Audit all 7 traps by hand?<br>Take the Auditor Prompt.',
      subtitle: 'Paste this prompt into your agent for an FSM, report, and ai-lifecycle-guard.js.',
      meme: {
        alt: 'Eager robot offering a tangled ball of red wires to a skeptical developer on the left, contrasted with a calm architect inspecting a clean state-machine blueprint with a green checkmark magnifying glass on the right',
        top: '“Sebas, do I have to audit all 7 lifecycle traps across my repo by hand?”',
        bottom: '“Use the Auditor: flags leaks, drafts your FSM, and checks the guard in Node.”',
      },
      points: [
        {
          title: 'Strict read-only audit',
          body: 'Checks any web stack against all 7 anti-patterns and outputs a drop-in ai-lifecycle-guard.js module.',
        },
        {
          title: 'You stay in charge',
          body: 'The agent removes repetitive boilerplate while you review and approve the FSM and policy headers.',
        },
      ],
      actionLink: {
        label: '🎁 Open Built-in AI Lifecycle Auditor Prompt',
      },
      builds: ['The take-home auditor prompt'],
      notes: [
        'I know what you are thinking: remembering all seven lifecycle traps on every new feature — or auditing an existing codebase file by file — takes real effort.',
        'That is why I put together the Built-in AI Lifecycle Auditor Prompt for you: paste it into Antigravity, Gemini, or Claude Code with your repo or URL, and it audits all seven traps in strict read-only mode, draws your explicit FSM, and generates a drop-in ai-lifecycle-guard.js plus Permissions-Policy config. Next slide has the big QR code.',
      ],
    },
    {
      id: 'prompt-gift-qr',
      eyebrow: '🎁 GIFT · BUILT-IN AI LIFECYCLE AUDITOR',
      title: 'Scan to grab<br>the Auditor Prompt.',
      subtitle: 'Audit all 7 Built-in AI lifecycle traps and generate your guard + Permissions-Policy.',
      qrSpotlight: {
        ctaLabel: '🎁 Open Auditor Prompt',
        cardTitle: 'Scan to open the Built-in AI Lifecycle Auditor Prompt',
      },
      notes: [
        'Grab your phones and scan this large QR code: it opens the copy-paste auditor prompt along with a one-command Node.js sanity check you can run on your project tomorrow.',
      ],
    },
    {
      id: 'closing',
      eyebrow: 'THANK YOU! · LOCAL AI @ DEVFEST {city}',
      title: 'Thank you, {city}!',
      subtitle: 'Let us ship on-device browser AI with solid production engineering. Scan to connect:',
      socials: [
        { label: 'Website' },
        { label: 'LinkedIn' },
        { label: 'X' },
        { label: 'GitHub' },
      ],
      speakerTitle: 'Engineering Manager at Twilio',
      notes: [
        'Thank you so much! Here are QR codes for my website, LinkedIn, X, and GitHub so we can stay in touch. And before I leave the stage… we have one prize question for the audience!',
      ],
    },
    {
      id: 'audience-quiz',
      eyebrow: '🏆 AUDIENCE PRIZE QUIZ!',
      title: 'Your LanguageModel widget works in your tab, but inside a partner’s cross-origin &lt;iframe&gt; availability() returns "unavailable" and create() throws NotAllowedError. What fixes it?',
      subtitle: 'Raise your hand and answer — first correct answer wins the prize.',
      options: [
        { letter: 'A', code: 'sandbox="allow-scripts"', label: 'Enables script execution in sandboxed frames, but does not delegate Built-in AI policies.' },
        { letter: 'B', code: 'allow="language-model"', label: 'Delegates access to the iframe alongside a compatible host Permissions-Policy header.', correct: true },
        { letter: 'C', code: 'userActivation.isActive = true', label: 'Read-only browser property set exclusively by a real user gesture.' },
        { letter: 'D', code: 'create({ crossOrigin: true })', label: 'Not a valid option; cross-origin access is governed by Permissions-Policy.' },
      ],
      explanation: 'Built-in AI defaults to Permissions-Policy allowlist (self). Cross-origin iframes require allow="language-model" on the element plus a compatible host Permissions-Policy HTTP header.',
      builds: ['Reveal correct answer'],
      notes: [
        'Prize time! Read the scenario carefully: your LanguageModel widget works fine in your own tab, but inside a partner’s cross-origin iframe availability() returns unavailable and create() throws NotAllowedError. Which option fixes it — A, B, C, or D? First hand up!',
        'Spot on, it is B: allow="language-model" paired with a compatible host Permissions-Policy header! Because Built-in AI defaults to self, cross-origin iframes require explicit delegation. Congratulations on the prize, and thank you!',
      ],
    },
  ],
};
