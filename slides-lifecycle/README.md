# Slides · Built-in AI Production Lifecycle (`slides-lifecycle/`)

## Overview

Self-contained, offline-capable, bilingual (Spanish primary + English parity via `?lang=en`) HTML slide deck runtime, speaker presenter console, and 20-slide talk specification (`30.0 min` exact) for **"IA local en producción: Ciclo de vida de sesiones, AbortController y Permissions-Policy"** (`lifecycle`). The package keeps all fonts, branding, animated GIFs, zero-text memes, vector QRs, and bilingual content (`i18n.js`, `talk.js`, `full-talk.js`, `talk-en.js`, `talk-i18n.js`) self-contained inside `slides-lifecycle/` with zero dependency on root `locale-data.js` or `i18n.js`, while preserving the exact visual identity, explicit state machines (`CLOCK_TRANSITIONS`, `CONNECTION_TRANSITIONS`, `ANIMATION_TRANSITIONS`, `TRANSITION_TRANSITIONS`), directional View Transitions, keyboard/clicker controls, and dual-channel (`BroadcastChannel` + `window.postMessage`) presenter synchronization (`deck.js`, `presenter.js`).

## Interface

- **`window.deck` controller**: Public API attached by the deck IIFE exposing `{ next, previous, nextSlide, previousSlide, navigate(index, step = 0, animate = true), getState(), getTransitions(), openPresenter(), clock(action), toggleAnimation() }`, where `getState()` returns `{ index, step, startedAt, pausedAt, pausedMs, clockState, overrun, animationState, transitionState, allowedCommands }` and `clock(action)` accepts `'toggle' | 'clock' | 'start' | 'start-clock' | 'pause' | 'pause-clock' | 'reset' | 'reset-clock'` `[slides-lifecycle/deck.js:window.deck]` `[slides-lifecycle/deck.js:CLOCK_TRANSITIONS]`.
- **`window.presenter` controller**: Public API attached by the presenter IIFE exposing `{ getState(), getTransitions(), sendCommand(cmd, extra = {}) }`, where `getState()` returns `{ index, step, startedAt, pausedAt, pausedMs, slideCount, plannedMinutes, session, connectionState, clockState, elapsedSeconds, remainingSeconds, overrun, allowedCommands }` `[slides-lifecycle/presenter.js:window.presenter]` `[slides-lifecycle/presenter.js:CONNECTION_TRANSITIONS]`.
- **`window.TALK` & `window.TALK_EN` specifications**: Global Spanish-primary talk payload (`talk.js` 3 opening slides = `5.0 min`; `full-talk.js` 17 slides = `25.0 min`; total `20` slides / `30.0 min` exact) plus full 20-slide English parity (`talk-en.js`) merged in place by `talk-i18n.js` when `I18N.lang === 'en'` `[slides-lifecycle/talk.js:window.TALK]` `[slides-lifecycle/full-talk.js:TALK.slides.push]` `[slides-lifecycle/talk-en.js:window.TALK_EN]` `[slides-lifecycle/talk-i18n.js:mergeList]`.
- **`window.I18N` helper**: Self-contained localization IIFE defaulting to `'es'` (`?lang=en` switches to English), exposing `{ lang, text, url(href, targetLang) }` and mounting `<nav class="language-switch">` synchronized with `hashchange`, `popstate`, `pushState`, and `replaceState` `[slides-lifecycle/i18n.js:window.I18N]`.
- **Slide schema (`TALK.slides`)**: Common contract `{ id, kind, title, minutes, builds, notes, background? }` discriminated by `slide.kind` across `'title'`, `'meme'`, `'media'`, `'code'` (4 executable/valid patterns), `'demo'` (3 live demos: `model-concierge`, `stream-garden`, `iframe-passport`), `'diagram'`, `'statement'`, `'qr-spotlight'`, `'closing'` (with `{city}` substitution), and `'quiz'` `[slides-lifecycle/deck.js:body]`.
- **Keyboard & clicker controls**: `deck.js` binds `ArrowRight`/`ArrowDown`/`PageDown`/`Space`/`Enter` (`next()`), `ArrowLeft`/`ArrowUp`/`PageUp`/`Backspace` (`previous()`), `Shift+ArrowRight` (`nextSlide()`), `Shift+ArrowLeft` (`previousSlide()`), `Home`/`End`, `P` (`openPresenter()`), `C` (`body.hide-controls`), and `F` (`toggleFullscreen()`); `presenter.js` binds `ArrowRight`/`PageDown`/`Space` and `ArrowLeft`/`PageUp` `[slides-lifecycle/deck.js:keydown]` `[slides-lifecycle/presenter.js:keydown]`.
- **HTML entrypoints**:
  - [index.html](./index.html) — Main 20-slide presentation entrypoint.
  - [presenter.html](./presenter.html) — Bilingual speaker presenter console synced via `BroadcastChannel('sg-lifecycle-talk')` + `window.postMessage`.
  - [mockups.html](./mockups.html) — Opening 3-slide mockup (`data-mockup="true"`).
- **URL query & hash contracts**: `?lang=es|en` (default `es`), `?city=<string>` (default `Bogotá`, updates lockup and Slide 19 closing title/eyebrow), `?minutes=<number>` (default `30`), `?session=<string>` (default `'sg-lifecycle-talk'`), and `#<1-based-slide>.<0-based-step>` `[slides-lifecycle/deck.js:params]` `[slides-lifecycle/deck.js:withCity]`.
- **Supporting assets & script**:
  - `assets/` — Local fonts (`Google Sans`, `Roboto Mono` + SIL OFL licenses), branding (`gdg-logo.png`, `sebastian-gomez.jpg`, `gde-web-badge.svg`), looping GIFs & zero-text memes (`assets/lifecycle/`), and 8 decode-verified vector QRs (`assets/qr/`). Provenance documented in [assets/SOURCES.md](./assets/SOURCES.md) and [assets/SOURCES.es.md](./assets/SOURCES.es.md).
  - `animations/` — Source HTML harnesses for both animated GIFs (`lifecycle-state-flow.html`, `iframe-policy-boundary.html`).
  - [youtube-teleprompter-script.es.md](./youtube-teleprompter-script.es.md) — Spanish YouTube teleprompter script (~135 wpm) with `[SLIDE XX]` / `[DEMO XX]` cues and pre-REC checklist.

## Invariants

- **Deferred script load order**: Entrypoints must load `i18n.js` -> `talk.js` -> (`full-talk.js` on full-deck pages) -> `talk-en.js` -> `talk-i18n.js` -> `deck.js` / `presenter.js` `[slides-lifecycle/index.html:script]`.
- **Exact timing & build alignment**: Exactly `20` slides summing to `30.0` minutes (`5.0` in `talk.js` + `25.0` in `full-talk.js`); every slide satisfies `notes.length === builds.length + 1` in both ES and EN; all 4 `kind: 'code'` slides satisfy `stepCallouts.length === codeFocus.length === builds.length + 1` with 1-based line highlights `[slides-lifecycle/talk.js:window.TALK]` `[slides-lifecycle/full-talk.js:TALK.slides.push]`.
- **Zero internal repo paths or source links**: Slides never display internal repository file paths or links to source code files; code slides link only to live interactive demos and official documentation `[slides-lifecycle/deck.js:body]`.
- **Zero pause buttons on slides**: Both looping GIFs (`lifecycle-state-flow.gif` on S3, `iframe-policy-boundary.gif` on S12) play cleanly without on-slide pause buttons `[slides-lifecycle/deck.js:body]`.
- **Explicit state machines & origin-checked sync**: `CLOCK_TRANSITIONS`, `CONNECTION_TRANSITIONS`, `ANIMATION_TRANSITIONS`, and `TRANSITION_TRANSITIONS` remain deterministic; `message` listeners verify `event.source` and `event.origin`, and `seenCommands` deduplicates up to 128 remote command IDs `[slides-lifecycle/deck.js:receive]` `[slides-lifecycle/presenter.js:syncConnection]`.
- **100% offline-capable (`file://`)**: Zero external network calls at runtime; all fonts, memes, GIFs, and SVG QRs load from `slides-lifecycle/assets/`.

## Side Effects

- **Globals**: Defines `window.I18N`, `window.TALK`, `window.TALK_EN`, `window.deck` (on deck pages), and `window.presenter` (on presenter page); `talk-i18n.js` mutates `window.TALK` in place when `?lang=en`.
- **DOM, History, & Storage-free Messaging**: Renders into `#viewport`, pushes `#<slide>.<step>` via `history.pushState()`, sets `data-clock-state`, `data-clock-overrun`, `data-animation-state`, `data-transition-state`, and `data-connection-state` attributes, opens `BroadcastChannel('sg-lifecycle-talk')`, and launches `presenter.html` via `window.open(..., 'sg-lifecycle-presenter', ...)`.

## Swapping Slide 18 QR to a GitHub Gist URL

Slide 17 (`prompt-gift`) and Slide 18 (`prompt-gift-qr`) currently point to the in-repo file:
`https://github.com/seagomezar/web-technologies-content/blob/main/output/lifecycle-auditor/GIST-READY-built-in-ai-lifecycle-auditor.md`

Once you publish `output/lifecycle-auditor/GIST-READY-built-in-ai-lifecycle-auditor.md` as a GitHub Gist (`https://gist.github.com/seagomezar/<gist-id>`):
1. Update `actionLink.href` on Slide 17 and `qrSpotlight.href` / `displayUrl` / `footLabel` on Slide 18 in `slides-lifecycle/full-talk.js`.
2. Regenerate `slides-lifecycle/assets/qr/gist-lifecycle-auditor.svg` for the new Gist URL (error correction `M`, quiet zone `2`, dark `#1e1e1e`, light `#ffffff`).
3. Re-run `node scripts/verify-lifecycle-talk.mjs` to re-verify layout and QR rendering.

## Live Demo Runbook (Chrome 148+ & Two-Origin Server)

1. **Start the two-origin server**: Run `npm run serve` from the repository root (`http://localhost:8080` + `http://localhost:8081`). Required for Demo 03 (`iframe-passport`) cross-origin probing; never use `file://` for Demo 03.
2. **Verify Chrome runtime**: Use Chrome **148+** desktop (Chrome **149+** for 5-language support). Open `chrome://on-device-internals` → **Broker State** to confirm Gemini Nano readiness before going on stage.
3. **Optional dev flags**: `chrome://flags/#optimization-guide-on-device-model` (`Enabled BypassPerfRequirement`) for non-qualifying dev hardware; `chrome://flags/#proofreader-api` and `chrome://flags/#semantic-embedder-api` (Canary 153+) to exercise Developer Trial rows in Demo 01.

## Verification

- Run full deck verification (HTTP + offline `file://` + 4 code executions + Presenter View + 40 slide PNGs):
  ```bash
  node scripts/verify-lifecycle-talk.mjs
  ```
- Build ES & EN contact sheets (`review/lifecycle-contact-sheet-es.jpg`, `review/lifecycle-contact-sheet-en.jpg`):
  ```bash
  python scripts/build-lifecycle-contact-sheets.py
  ```
