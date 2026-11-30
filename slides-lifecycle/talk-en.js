/* Full V2 English parity for all 20 slides of slides-lifecycle/ (self-contained, zero root dependency). */
window.TALK_EN = {
  title: 'Production-Ready Built-in AI: Session Lifecycles, AbortController & Permissions-Policy',
  defaults: {
    structure: '30-minute practical talk on production Built-in AI: 20 slides and 3 live demos',
    language: 'English',
    city: 'Bogotá',
  },
  sources: [
    { title: 'Get started with built-in AI · Hardware & Diagnostics', url: 'https://developer.chrome.com/docs/ai/get-started' },
    { title: 'Built-in AI APIs overview & status matrix', url: 'https://developer.chrome.com/docs/ai/built-in-apis' },
    { title: 'The Prompt API (LanguageModel) · Chrome 148 Stable', url: 'https://developer.chrome.com/docs/ai/prompt-api' },
    { title: 'Summarizer API · Chrome 138 Stable', url: 'https://developer.chrome.com/docs/ai/summarizer-api' },
    { title: 'Translator API · Chrome 138 Stable', url: 'https://developer.chrome.com/docs/ai/translator-api' },
    { title: 'Language Detector API · Chrome 138 Stable', url: 'https://developer.chrome.com/docs/ai/language-detection' },
    { title: 'The Proofreader API · Developer Trial', url: 'https://developer.chrome.com/docs/ai/proofreader-api' },
    { title: 'Built-in AI APIs: Do’s and Don’ts · Chrome for Developers', url: 'https://developer.chrome.com/docs/ai/built-in-ai-dos-donts' },
    { title: 'Best practices for session management · Prompt API', url: 'https://developer.chrome.com/docs/ai/session-management' },
    { title: 'Best practices to render streamed LLM responses', url: 'https://developer.chrome.com/docs/ai/render-llm-responses' },
    { title: 'Control browser features with Permissions-Policy', url: 'https://developer.chrome.com/docs/privacy-security/permissions-policy' },
    { title: 'W3C WebML Prompt API Spec & Explainer', url: 'https://github.com/webmachinelearning/prompt-api' },
    { title: '@types/dom-chromium-ai · DefinitelyTyped', url: 'https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/dom-chromium-ai' },
  ],
  slides: [
    {
      id: 'opening',
      title: 'Local AI in production<br>starts before the<br>first token.',
      subtitle: 'What if the LLM already lived inside your user’s browser?<br>From zero to lifecycles, AbortController, and Permissions-Policy.',
      speaker: 'Sebastián Gómez · Google Developer Expert (Web Technologies)',
      notes: [
        'Hi, I am Sebastián Gómez, Google Developer Expert in Web Technologies. Let me start with one question: what if the language model already lived inside your user’s browser?\n\nIf you are new to Chrome Built-in AI, we are starting right from zero: what an in-browser LLM is, how Chrome downloads and shares Gemini Nano without bloating your JS bundle, and which flags you need — spoiler: zero flags for the stable Chrome 148 APIs.\n\nThen we bridge straight into production engineering with four runnable code patterns, three live demos, a take-home auditor prompt, and a prize quiz at the end.',
      ],
    },
    {
      id: 'cloud-vs-local-ai',
      eyebrow: 'Act 1 · Fundamentals from scratch',
      title: 'What is an LLM inside<br>the browser?',
      subtitle: 'From cloud API calls to on-device inference with Gemini Nano.',
      meme: {
        alt: 'Split editorial comic: on the left a laptop sends paper planes to a remote cloud server surrounded by hourglasses and money; on the right a browser window houses a glowing golden neural chip with lightning bolts, a green padlock shield, and a crossed-out cloud icon',
        leftLabel: 'Cloud LLM (API)',
        rightLabel: 'Built-in AI (in Chrome)',
        bottom: 'Zero API keys, zero token cost, local privacy, and offline inference.',
      },
      points: [
        {
          title: 'Why it matters on the web',
          body: 'Cloud calls add latency, token bills, and send user data off-device. Chrome runs the model locally: private, free, and offline.',
        },
      ],
      snippet: {
        label: '3-Line Hello World · Chrome 148+',
        code: "const state = await LanguageModel.availability();\nconst session = await LanguageModel.create();\nconst out = await session.prompt('Explain local AI');",
      },
      builds: ['Cloud vs. browser', '3-line Hello World'],
      notes: [
        'Starting from first principles, compare both sides of the screen. Today, adding AI to a web app usually means sending text over the network to a remote server, waiting on latency, and paying per token.',
        'Chrome Built-in AI flips that model: the browser itself ships an on-device foundation model — Gemini Nano — behind standard web APIs. User data stays on-device, token cost is zero, and inference works offline after the initial download.',
        'And look how approachable the 3-line Hello World is in Chrome 148: check availability(), call create(), and call prompt(). The rest of this talk shows how to turn those three lines into resilient production code.',
      ],
    },
    {
      id: 'how-local-llm-works',
      eyebrow: 'Act 1 · How it works under the hood',
      title: 'How Chrome downloads<br>and shares the model.',
      subtitle: 'Your app ships ~2 KB of JS; Chrome manages weights once.',
      media: [
        {
          badge: 'Cloud vs. Local → ~2 KB JS → Shared Cache → 4-Step Loop',
          alt: 'Four-beat animation: cloud vs browser contrast, tiny ~2 KB web app triggering a single Chrome-managed download, offline reuse across tabs, and the 4-step availability, create, prompt, destroy loop',
          caption: 'One browser-managed download shared across origins — your CDN never hosts gigabytes.',
        },
      ],
      points: [
        {
          title: 'No self-hosted weights on your CDN',
          body: 'Unlike shipping custom WebGPU weights per app, Chrome downloads Gemini Nano once and shares it safely across sites.',
        },
        {
          title: '6 APIs sharing one 4-step loop',
          body: 'LanguageModel plus Task APIs (Summarizer, Translator, LanguageDetector, Proofreader, SemanticEmbedder) follow availability → create → prompt → destroy.',
        },
      ],
      builds: ['Chrome shared cache', 'The 6 APIs & 4-step loop'],
      notes: [
        'Every web developer asks the same first question: "Do I have to host gigabytes of model weights on my CDN?" No — your app still ships just a couple kilobytes of JavaScript.',
        'As the animation shows, Chrome downloads, updates, and caches Gemini Nano once on the device. When another origin uses Built-in AI, it reuses those shared weights instantly without downloading again.',
        'On top of that runtime you get six APIs: LanguageModel for open prompts, plus five task APIs — Summarizer, Translator, LanguageDetector, Proofreader, and SemanticEmbedder. Every single one follows the same four-step lifecycle: availability(), create(), inference, and destroy().',
      ],
    },
    {
      id: 'chrome-flags-setup',
      title: 'Chrome flags, hardware & diagnostics.',
      subtitle: 'What runs with zero flags in Chrome 148+ and which flags to copy for Developer Trials:',
      diagram: [
        {
          title: '1. Stable · 0 flags',
          body: 'Ready on desktop with no flags (HTTPS or localhost):',
          items: [
            { label: 'LanguageModel (Prompt API)', value: 'Chrome 148+ Web · 5 langs in 149+' },
            { label: 'Summarizer · Translator', value: 'Chrome 138+ Stable (0 flags)' },
            { label: 'LanguageDetector', value: 'Chrome 138+ Stable (0 flags)' },
          ],
        },
        {
          title: '2. Trials & Hardware',
          body: 'Desktop: ≥22 GB free (<10 GB evicts), GPU >4 GB or 16 GB RAM:',
          items: [
            { label: 'Proofreader (150+, en-only)', value: 'chrome://flags/#proofreader-api', copyable: true },
            { label: 'SemanticEmbedder (Canary 153+)', value: 'chrome://flags/#semantic-embedder-api', copyable: true },
            { label: 'Summarizer speed preference', value: 'chrome://flags/#summarizer-api-performance-preference', copyable: true },
          ],
        },
        {
          title: '3. Official Diagnostics',
          body: 'Inspect hardware eligibility, disk footprint & TS types:',
          items: [
            { label: 'Broker State & model footprint', value: 'chrome://on-device-internals', copyable: true },
            { label: 'Optimization Guide On Device', value: 'chrome://components', copyable: true },
            { label: 'DevTools + TS Types', value: 'Web AI Studio · @types/dom-chromium-ai' },
          ],
        },
      ],
      linksLabel: 'Official docs:',
      links: [
        { label: 'Prompt API', href: 'https://developer.chrome.com/docs/ai/prompt-api' },
        { label: 'Summarizer', href: 'https://developer.chrome.com/docs/ai/summarizer-api' },
        { label: 'Translator', href: 'https://developer.chrome.com/docs/ai/translator-api' },
        { label: 'Proofreader', href: 'https://developer.chrome.com/docs/ai/proofreader-api' },
        { label: 'Get Started', href: 'https://developer.chrome.com/docs/ai/get-started' },
      ],
      builds: ['Trial flags & hardware', 'Chrome diagnostics'],
      notes: [
        'Before writing production code, let us clear up flags. Great news: all four stable APIs — LanguageModel from Chrome 148, plus Summarizer, Translator, and LanguageDetector from Chrome 138 — require zero flags on eligible desktop machines. Legacy pre-148 flags have graduated.',
        'You only need flags for the two Developer Trials: chrome://flags/#proofreader-api (Chrome 150+, English-only) and chrome://flags/#semantic-embedder-api on Canary 153+, plus Summarizer speed preference. Click any pill on this slide to copy it straight to your clipboard. Hardware requires desktop with ≥22 GB free disk (Chrome auto-evicts below 10 GB) and GPU >4 GB VRAM or 16 GB RAM + 4 cores.',
        'Whenever something reports unavailable, never guess: open chrome://on-device-internals (Broker State tab), check Optimization Guide On Device Model in chrome://components, use the Web AI Studio DevTools extension, and install @types/dom-chromium-ai for TypeScript.',
      ],
    },
    {
      id: 'naive-create-trap',
      eyebrow: 'Act 2 · Into production',
      title: 'Why calling create() on load<br>breaks production.',
      subtitle: 'The 3-line Hello World breaks as soon as it leaves your laptop.',
      meme: {
        alt: 'Smiling developer pressing a laptop button while a huge heavy golden AI crate drops onto a sweating browser window with a red frowning progress bar',
        top: 'await LanguageModel.create() inside DOMContentLoaded…',
        bottom: 'No user gesture → NotAllowedError. Mobile or no GPU → broken UI.',
      },
      points: [
        {
          title: 'Downloads require a real click',
          body: 'When a model is "downloadable", calling create() without userActivation.isActive immediately rejects with NotAllowedError.',
        },
        {
          title: 'Always ship a fallback',
          body: 'Mobile, other browsers, or devices under 22 GB free get "unavailable" — your core UI must keep working cleanly.',
        },
      ],
      builds: ['NotAllowedError without gesture', 'Mandatory fallback'],
      notes: [
        'Now we bridge from Hello World to production. The #1 trap teams hit on day one is pasting await LanguageModel.create() inside DOMContentLoaded or an initial mount effect.',
        'If the model is not yet cached on disk, Chrome refuses silent multi-gigabyte downloads: without navigator.userActivation.isActive from a real click, create() throws NotAllowedError.',
        'And visitors on mobile, Safari, Firefox, or laptops below 22 GB free disk all receive "unavailable", so your ordinary UI or server fallback must stay 100% functional.',
      ],
    },
    {
      id: 'availability-fsm',
      eyebrow: 'Act 2 · Availability contract',
      title: 'availability() is a<br>4-state machine.',
      subtitle: 'Not a boolean: probe first, download only after a click.',
      media: [
        {
          badge: '1. availability() → 2. create() + progress → 3. abort() → 4. destroy()',
          alt: 'Numbered 1-to-4 animation of Chrome Built-in AI lifecycle: probing with availability(), creating on userActivation with downloadprogress, aborting cleanly via AbortController, and releasing VRAM via destroy()',
          caption: 'unavailable · downloadable · downloading · available — probe without downloading a byte.',
        },
      ],
      points: [
        {
          title: 'Identical options rule',
          body: 'Pass the same object to availability() and create(): e.g. Proofreader requires { expectedInputLanguages: ["en"] }, Translator masks uncreated pairs as "downloadable".',
        },
        {
          title: 'How Chrome emits downloadprogress',
          body: '0% phase (component check) → 0–90% (CRX transfer) → brief 90% memory-load pause → 100% ready.',
        },
      ],
      builds: ['Option parity & Proofreader', 'Real 0% / 90% / 100% phases'],
      notes: [
        'Model local AI as an explicit 4-state machine: unavailable, downloadable, downloading, and available. availability() never triggers a download.',
        'Golden rule: pass the exact same core options to both availability() and create(). Proofreader is English-only in Chrome today and requires { expectedInputLanguages: ["en"] }, while Translator intentionally reports "downloadable" for uncreated pairs to prevent fingerprinting.',
        'And one real-world detail from Chromium’s C++ source: downloadprogress has three phases. It starts at 0% during component checks (render an animated shimmer, not a frozen bar), streams 0–90%, pauses briefly at 90% while unpacking into VRAM, then emits 100% right before create() resolves.',
      ],
    },
    {
      id: 'availability-code',
      title: 'Pattern 1: Safe probing<br>with availability().',
      subtitle: 'Feature-detect, declare real languages, and fall back without create().',
      builds: ['Probe without downloading', 'Handle all 4 states'],
      stepCallouts: [
        'Declare expectedInputs and expectedOutputs once (5 desktop languages from Chrome 149+: en, es, ja, de, fr).',
        'Guard "LanguageModel" in self (never window.ai) and await availability(opts); route "unavailable" to fallback.',
        'Show an explicit Download CTA only for "downloadable"; never call create() cold on load.',
      ],
      codeLegend: [
        { tag: '1. Shared core opts', desc: 'Exact same object for availability() and create(); 5 languages in Chrome 149+.' },
        { tag: '2. availability(opts)', desc: '0 bytes downloaded; keep ordinary UI or server fallback on "unavailable".' },
        { tag: '3. "downloadable" gate', desc: 'Render an explicit CTA and wait for a click before creating a session.' },
      ],
      notes: [
        'Let us look at Pattern 1. Declare your core options once: expectedInputs and expectedOutputs. Starting in Chrome 149, both LanguageModel and Summarizer support five desktop languages: English, Spanish, Japanese, German, and French.',
        'Feature-detect LanguageModel directly on self — never the retired window.ai — and await LanguageModel.availability(opts). If it returns "unavailable", drop straight into your fallback with zero uncaught errors.',
        'If it returns "downloadable", show an explicit button for the user to opt in. Up to this line we have downloaded zero bytes.',
      ],
      codeDemoTitle: 'Model Concierge · 6 APIs',
      codeLabel: 'Chrome 148+ · Prompt API · Zero-download probe',
    },
    {
      id: 'gesture-download-code',
      title: 'Pattern 2: User gesture<br>& downloadprogress.',
      subtitle: 'Call create() synchronously on click without burning activation and normalize progress.',
      builds: ['Direct create() on click', 'monitor + 0% / 90% / 100%', 'NotAllowed & NetworkError'],
      stepCallouts: [
        'Check navigator.userActivation.isActive and call create() directly inside click (no extra await burning transient activation).',
        'Reuse ...opts (Proofreader: { expectedInputLanguages: ["en"] }) plus an AbortSignal.',
        'Normalize e.total > 0 ? e.loaded / e.total : e.loaded (0..1); show 0% shimmer and 90% loading state.',
        'Catch NotAllowedError (gesture/policy) and NetworkError / InvalidStateError (download/flag issue).',
      ],
      codeLegend: [
        { tag: 'No extra await first', desc: 'Invoke create() synchronously inside click to preserve userActivation.' },
        { tag: 'create({ ...opts, signal })', desc: 'Same opts as probe (Proofreader: ["en"]) plus abort signal.' },
        { tag: 'downloadprogress (0..1)', desc: 'Normalize e.loaded / e.total; 0% shimmer → 90% VRAM load → 100%.' },
        { tag: 'catch (err)', desc: 'Separate NotAllowedError (gesture/policy) from NetworkError or flags.' },
      ],
      notes: [
        'When the user clicks Enable Local AI, check navigator.userActivation.isActive. One real bug we caught debugging Proofreader: never add an extra await availability() inside the click handler before create(), because Blink already runs an internal async check before consuming transient activation, and extra awaits can expire the gesture and throw NotAllowedError.',
        'Invoke create() immediately with the exact same opts object — e.g. { expectedInputLanguages: ["en"] } for Proofreader — plus an AbortController signal.',
        'Inside monitor(m), normalize progress with e.total > 0 ? e.loaded / e.total : e.loaded (Chrome hides byte counts for privacy and always fires 0 and 1). Render an animated shimmer at 0% and a "loading into memory" pulse at 90%.',
        'In catch, distinguish NotAllowedError from NetworkError or InvalidStateError so users see actionable remediation instead of opaque errors.',
      ],
      codeDemoTitle: 'Model Concierge · 6 APIs',
      codeLabel: 'Chrome 148+ · User-activated create with live progress',
    },
    {
      id: 'demo-concierge',
      demoTitle: 'Model Concierge',
      title: '6-API board, flags & live progress.',
      subtitle: 'Inspect all 6 APIs at 0 bytes on load, copy flags in 1 click, and watch inline downloadprogress + Proofreader.',
      steps: [
        'Open the demo: 0 created sessions on load plus the collapsible Chrome Flags & Docs drawer with 1-click copy.',
        'Click "Check Browser APIs" to probe availability() across all 6 APIs with exact options (Proofreader ["en"], Translator es→en).',
        'Click "Create Session" on LanguageModel or Proofreader: watch the inline bar (0% shimmer → 90% load → 100%) and clean release.',
      ],
      watchTitle: 'What to watch live',
      watchItems: [
        'Per-row inline progress bar plus actionable hints if #proofreader-api is off.',
        'Row badge refreshes automatically from "downloadable" to "available" after download.',
        'Clean lifecycle receipt: created === destroyed (0 leaks).',
      ],
      notes: [
        'Let us open Demo 01: Model Concierge. Notice on load: zero created sessions, zero auto-downloads, and a Chrome Flags & Docs drawer at the top with 1-click copyable flags and official documentation links.\n\nClicking Check Browser APIs probes all six APIs — LanguageModel, Summarizer, LanguageDetector, Translator es→en, Proofreader with English options, and SemanticEmbedder — via availability() only.\n\nThen clicking Create Session drives the inline row progress bar through Chrome’s real downloadprogress phases (0% shimmer, transfer, 90% memory load, 100%), refreshes the badge, and releases the session in finally with zero leaks.',
      ],
    },
    {
      id: 'runaway-stream-trap',
      eyebrow: 'Act 3 · Streaming, abort & memory',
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
          body: 'When generation goes off track without AbortController, users wait helplessly while wasted tokens eat contextWindow.',
        },
        {
          title: 'Waiting on GC pins GPU memory',
          body: 'Live sessions retain model memory until you explicitly call session.destroy() or hit OperationError.',
        },
      ],
      builds: ['Runaway streaming', 'VRAM leaks without destroy()'],
      notes: [
        'Moving into Act 3. You can probe and create sessions cleanly; now let us survive real-world streaming.',
        'Local inference runs directly on the user’s GPU or CPU. Without a Cancel button wired to AbortController, a bad response burns compute and contextWindow quota.',
        'And never wait on garbage collection to free GPU memory: every live session retains model memory until session.destroy() runs, and leaking sessions across views ends in OperationError.',
      ],
    },
    {
      id: 'streaming-abort-code',
      title: 'Pattern 3: promptStreaming,<br>AbortController & finally.',
      subtitle: 'Stop mid-sentence, sanitize output, and release VRAM every time.',
      builds: ['XSS-safe deltas', 'AbortError & quota', 'finally + pagehide + clone()'],
      stepCallouts: [
        'Create a fresh AbortController per turn and pass { signal } to both create() and promptStreaming().',
        'Use textContent += chunk for plain text (or streaming-markdown + Sanitizer/DOMPurify; never innerHTML += chunk).',
        'AbortError preserves partial output and Chrome rolls back the aborted turn from contextUsage / contextWindow.',
        'finally { session?.destroy(); } + BFCache-safe pagehide stops leaks; use baseSession.clone() to reuse system prompts.',
      ],
      codeLegend: [
        { tag: 'AbortController + signal', desc: 'One signal aborts both create() and active promptStreaming().' },
        { tag: 'Safe deltas (no innerHTML)', desc: 'textContent += chunk; for Markdown pair streaming-markdown + Sanitizer.' },
        { tag: 'AbortError & quota', desc: 'Keep partial text and roll back the turn from contextUsage / contextWindow.' },
        { tag: 'finally + pagehide + clone()', desc: 'destroy() always runs; clone 1 clean baseSession per task.' },
      ],
      notes: [
        'This pattern handles the entire streaming lifecycle. Create a fresh AbortController per run and pass its signal to both create() and promptStreaming(). Clicking Cancel or starting a new turn calls ctrl.abort().',
        'promptStreaming() yields incremental string deltas. Append plain text with out.textContent += chunk — never innerHTML += chunk, which causes O(n²) reparsing and split-chunk XSS. For streamed Markdown, pair streaming-markdown with the Sanitizer API or DOMPurify over the accumulated output.',
        'Aborting with signal stops generation and rolls back that aborted turn from session history, protecting contextUsage / contextWindow (and listen to contextoverflow / QuotaExceededError for large inputs). Ignore AbortError as a red error banner and keep partial text visible.',
        'Finally, session?.destroy() runs unconditionally in finally, pagehide — never unload — preserves BFCache, and for repeated system prompts pre-warm one baseSession, clone with baseSession.clone({ signal }) per task, and destroy every clone in finally.',
      ],
      codeDemoTitle: 'Stream Garden · Live Abort',
      codeLabel: 'Chrome 148+ · Cancellable, XSS-safe, zero-leak stream',
    },
    {
      id: 'demo-stream-garden',
      demoTitle: 'Stream Garden',
      title: 'Clean mid-stream abort in live action.',
      subtitle: 'Stream tokens, freeze the oscilloscope wave with Cancel, and confirm zero active sessions.',
      steps: [
        'Start streaming (native LanguageModel.promptStreaming or deterministic stage rehearsal).',
        'Let the first chunks arrive, then click "Cancel (AbortController)" mid-sentence.',
        'Inspect the frozen oscilloscope wave, preserved partial text, clean AbortError state, and finally { destroy() } receipt.',
      ],
      watchTitle: 'What to watch live',
      watchItems: [
        'FSM transition streaming → aborted with an ABORT @ chunk #N oscilloscope marker.',
        'AbortSignal.aborted flips to true immediately with zero red error banner.',
        'Emerald memory-hygiene ledger: created === destroyed (0 leaks) + Flags drawer.',
      ],
      notes: [
        'Let us run Demo 02: Stream Garden, supporting both native LanguageModel.promptStreaming() and deterministic rehearsal mode.\n\nI start the stream, watch the oscilloscope pulse chunk by chunk, and hit Cancel mid-sentence. Three immediate wins: the wave freezes on the exact abort chunk, partial output stays readable with zero fatal error banner, and the memory ledger confirms finally { session.destroy() } with zero active sessions.',
      ],
    },
    {
      id: 'iframe-blindspot',
      eyebrow: 'Act 4 · Cross-origin boundaries',
      title: '“Works in my tab…<br>fails inside the iframe.”',
      subtitle: 'By default, every Built-in AI API enforces a self allowlist.',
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
        'Act 4 covers the surprise every team hits when embedding an AI widget in a partner portal, CMS, or micro-frontend: it works in your own tab, then disappears inside a cross-origin iframe.',
        'It is an intentional security boundary. Every Built-in AI API defaults to allowlist self, so cross-origin iframes enter without permission.',
        'The symptoms masquerade as a hardware limit: inside the iframe, availability() silently resolves to "unavailable" and create() throws NotAllowedError.',
      ],
    },
    {
      id: 'permissions-policy-flow',
      eyebrow: 'Act 4 · Explicit delegation',
      title: 'Cross-origin delegation<br>via Permissions-Policy.',
      subtitle: 'Effective permission is the intersection of host header and iframe allow.',
      media: [
        {
          badge: '1. Host :8080 → 2. Blocked → 3. allow="language-model" → 4. Allowed',
          alt: 'Numbered 1-to-4 animation of cross-origin boundary between :8080 host and :8081 iframe: blocked without allow attribute, then permitted with allow="language-model" and origin-checked postMessage',
          caption: 'Per-API tokens: language-model · summarizer · translator · language-detector · proofreader.',
        },
      ],
      points: [
        {
          title: 'Strict intersection rule',
          body: 'An iframe allow="" attribute can only delegate a feature permitted by the host HTTP Permissions-Policy header (never *).',
        },
        {
          title: 'Why not Web Workers?',
          body: 'No Built-in AI API runs in Web Workers today because workers lack a responsible document for Permissions-Policy checks.',
        },
      ],
      builds: ['Intersection rule', 'Why Web Workers are excluded'],
      notes: [
        'Every Built-in AI API has its own Permissions-Policy token: language-model, summarizer, translator, language-detector, and proofreader — so you can delegate translation without exposing the full Prompt API.',
        'The core rule is strict intersection: the host HTTP header authorizes the exact origin, and the parent document grants the token via the iframe allow attribute. Never ship wildcard * in production.',
        'This also explains why Web Workers are still unsupported across Built-in AI: workers do not yet have a responsible document for Permissions-Policy evaluation.',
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
        { tag: '1. Host HTTP Header', desc: 'Allow self plus the exact trusted embed origin; never wildcard *.' },
        { tag: '2. <iframe allow="...">', desc: 'Delegate language-model (or summarizer; translator) to the frame.' },
        { tag: '3. allowsFeature()', desc: 'Defensive featurePolicy fallback in Chrome stable; zero download.' },
      ],
      notes: [
        'Here is the complete three-layer setup. First, the host HTTP header lists self and the exact trusted embed origin.',
        'Second, the parent iframe adds allow="language-model" (or semicolon-separated tokens, or \'none\' to revoke even same-origin frames).',
        'Third, inside the frame you diagnose policy without downloading any model using the defensive fallback document.permissionsPolicy || document.featurePolicy and allowsFeature("language-model"), immediately separating policy blocks from hardware limits.',
      ],
      codeDemoTitle: 'Iframe Passport · :8080 ↔ :8081',
      codeLabel: 'HTTP + HTML + JS · Zero-download policy check',
    },
    {
      id: 'demo-iframe-passport',
      demoTitle: 'Iframe Passport',
      title: 'Live two-origin probe (:8080 → :8081).',
      subtitle: 'Toggle allow="language-model" across two real ports and watch the customs stamp flip live.',
      steps: [
        'Load the probe on localhost:8081 WITHOUT delegation: observe the DENIED stamp and languageModelPolicyAllowed: false.',
        'Check the allow="language-model" toggle and reload the iframe on the second origin.',
        'Inspect the ALLOWED stamp and origin-verified postMessage JSON with inferenceRequested: false (zero download).',
      ],
      watchTitle: 'What to watch live',
      watchItems: [
        'Two real origins running side by side via npm run serve (:8080 and :8081).',
        'Reference HTTP header + strict event.source and event.origin validation.',
        '100% reproducible in seconds even without Gemini Nano downloaded.',
      ],
      notes: [
        'Let us run Demo 03: Iframe Passport across two real origins — port 8080 parent and port 8081 probe.\n\nFirst I load the iframe without delegation: the red DENIED customs stamp appears and the origin-verified postMessage JSON reports languageModelPolicyAllowed: false.\n\nNow I toggle allow="language-model" and reload: the stamp flips to ALLOWED and the JSON reports true with inferenceRequested: false — verifying the boundary with zero bytes downloaded.',
      ],
    },
    {
      id: 'demos-and-docs',
      eyebrow: 'Act 5 · 7-Point Checklist, 3 Demos & Official Docs',
      title: 'Your pre-production checklist.',
      subtitle: 'Apply all 7 guards (plus Chrome 148+ samplingMode), try the 3 demos, and bookmark official docs.',
      guardItems: [
        '1. availability()',
        '2. userActivation',
        '3. downloadprogress',
        '4. AbortController',
        '5. destroy() + pagehide',
        '6. Sanitizer / no XSS',
        '7. Permissions-Policy',
      ],
      demoCards: [
        { title: 'Demo 01 · Model Concierge', sub: '6 APIs + progress + flags', href: '../demos/model-concierge.html', qr: 'assets/qr/demo-model-concierge.svg', tone: 'blue' },
        { title: 'Demo 02 · Stream Garden', sub: 'AbortController + destroy()', href: '../demos/stream-garden.html', qr: 'assets/qr/demo-stream-garden.svg', tone: 'yellow' },
        { title: 'Demo 03 · Iframe Passport', sub: 'Permissions-Policy :8080/:8081', href: '../demos/iframe-passport.html', qr: 'assets/qr/demo-iframe-passport.svg', tone: 'green' },
      ],
      links: [
        { label: 'Do’s & Don’ts', href: 'https://developer.chrome.com/docs/ai/built-in-ai-dos-donts' },
        { label: 'Prompt API (148+)', href: 'https://developer.chrome.com/docs/ai/prompt-api' },
        { label: 'Session Management', href: 'https://developer.chrome.com/docs/ai/session-management' },
        { label: 'Render Responses', href: 'https://developer.chrome.com/docs/ai/render-llm-responses' },
        { label: 'Permissions-Policy', href: 'https://developer.chrome.com/docs/privacy-security/permissions-policy' },
      ],
      copyPills: ['chrome://on-device-internals'],
      notes: [
        'Here is your complete operational checklist on one slide: all seven production guards — availability(), userActivation, downloadprogress, AbortController, destroy() with pagehide, sanitized output, and Permissions-Policy — plus Chrome 148+ samplingMode presets and chrome://on-device-internals for diagnostics.\n\nScan any of the three demos and bookmark the official docs. Before we wrap up, I have a take-home gift so you do not have to audit these seven traps by hand.',
      ],
    },
    {
      id: 'prompt-gift-qr',
      eyebrow: '🎁 GIFT · BUILT-IN AI LIFECYCLE AUDITOR',
      title: 'Audit all 7 traps by hand?<br>Take the Auditor.',
      subtitle: 'Read-only repo audit that outputs your FSM, ai-lifecycle-guard.js, and Permissions-Policy.',
      qrSpotlight: {
        thumbAlt: 'Eager robot offering a tangled ball of red wires to a skeptical developer contrasted with a calm architect inspecting a clean state-machine blueprint with a green checkmark magnifying glass',
        ctaLabel: '🎁 Open Auditor Prompt',
        cardTitle: 'Scan to open the Built-in AI Lifecycle Auditor Prompt',
      },
      builds: ['Reveal Auditor Prompt'],
      notes: [
        'I know what you are thinking: "Sebas, solid seven-point checklist — do I really have to audit every file in my codebase by hand?"',
        'That is why I built the Built-in AI Lifecycle Auditor Prompt for you. Grab your phones and scan this large QR: paste it into Antigravity, Gemini, or Claude Code with your repo or URL, and it audits all seven traps read-only, draws your explicit FSM, and generates a Node-validated ai-lifecycle-guard.js plus Permissions-Policy headers. The agent removes boilerplate; you approve the architecture.',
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
