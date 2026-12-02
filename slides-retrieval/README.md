# Slides · On-Device Embeddings & Grounded RAG (`slides-retrieval/`)

## Overview

Self-contained, offline-capable, bilingual (Spanish primary + English parity via `?lang=en`) HTML slide deck runtime, speaker presenter console, and **ELI8-to-Production 29-slide talk specification (`40.0 min` exact)** for **"RAG 100 % en el navegador: Embeddings en el dispositivo y umbrales de evidencia contra alucinaciones"** (`retrieval`). Built step-by-step from absolute level zero: opens with why computers only read numbers (`S2`), an ELI8 2D Treasure Map of embeddings (`S3`), Cloud Vector DB vs. Browser Embeddings + 3-line Hello World (`S4`), Chrome shared cache (`S5`), copyable Chrome Flags & Diagnostics (`S6`), lexical blind spots + arrow-connected lexical math (`S7`–`S8`), ELI8 4-angle cosine compass (`S9`), step-by-step cosine arithmetic with `[3, 4]` and `[4, 3]` (`S10`), explicit query-to-corpus `[A]–[F]` arrows (`S11`), `retrieval-document` vs. `retrieval-query` asymmetry (`S12`–`S13`), NaN-safe cosine guard (`S14`), Demo 01 (`S15`), ELI8 handshake deduplication math `n(n−1)/2` (`S16`), same-dimension re-indexing trap (`S17`), symmetric deduplication code (`S18`), Demo 02 (`S19`), ELI8 open-book RAG analogy (`S20`), master RAG arrow & math map (`S21`), hallucination gate & animated pipeline (`S22`–`S23`), gated RAG + `[A]–[F]` citation audit code (`S24`), Demo 03 (`S25`), 7-point checklist (`S26`), Gift Auditor Prompt QR (`S27`), social QRs (`S28`), and audience prize quiz (`S29`). All fonts, branding, 10 inline SVG arrow boards (`diagrams.js`), 3 looping GIFs, 4 zero-text memes, 8 OpenCV-decoded vector QRs, and bilingual scripts (`i18n.js`, `talk.js`, `full-talk.js`, `talk-en.js`, `talk-i18n.js`) live inside `slides-retrieval/` with zero dependency on root `locale-data.js` or `i18n.js`.

## Interface

- **`window.deck` controller**: Public API attached by the deck IIFE exposing `{ next, previous, nextSlide, previousSlide, navigate(index, step = 0, animate = true), getState(), getTransitions(), openPresenter(), clock(action), toggleAnimation() }`, where `getState()` returns `{ index, step, startedAt, pausedAt, pausedMs, clockState, overrun, animationState, transitionState, allowedCommands }` and `clock(action)` accepts `'toggle' | 'clock' | 'start' | 'start-clock' | 'pause' | 'pause-clock' | 'reset' | 'reset-clock'` `[slides-retrieval/deck.js:window.deck]` `[slides-retrieval/deck.js:CLOCK_TRANSITIONS]`.
- **`window.presenter` controller**: Public API attached by the presenter IIFE exposing `{ getState(), getTransitions(), sendCommand(cmd, extra = {}) }`, where `getState()` returns `{ index, step, startedAt, pausedAt, pausedMs, slideCount, plannedMinutes, session, connectionState, clockState, elapsedSeconds, remainingSeconds, overrun, allowedCommands }` `[slides-retrieval/presenter.js:window.presenter]` `[slides-retrieval/presenter.js:CONNECTION_TRANSITIONS]`.
- **`window.TALK` & `window.TALK_EN` specifications**: Global Spanish-primary talk payload (`talk.js` 3 foundational opening slides = `4.5 min`; `full-talk.js` 26 slides = `35.5 min`; total `29` slides / `40.0 min` exact) plus full 29-slide English parity (`talk-en.js`) deep-merged in place by `talk-i18n.js` when `I18N.lang === 'en'` `[slides-retrieval/talk.js:window.TALK]` `[slides-retrieval/full-talk.js:TALK.slides.push]` `[slides-retrieval/talk-en.js:window.TALK_EN]` `[slides-retrieval/talk-i18n.js:mergeDiagram]`.
- **`window.RETRIEVAL_DIAGRAMS` renderer**: Self-contained offline SVG generator (`render(boardId, lang, step)`) powering all 10 visual arrow & ELI8 math boards (`kind: 'svg-board'`, `boardLayout: 'wide' | 'split'`) with directional `<marker>` arrowheads and progressive build reveal `[slides-retrieval/diagrams.js:window.RETRIEVAL_DIAGRAMS]`.
- **`window.I18N` helper**: Self-contained localization IIFE defaulting to `'es'` (`?lang=en` switches to English), exposing `{ lang, text, url(href, targetLang) }` and mounting `<nav class="language-switch">` synchronized with `hashchange`, `popstate`, `pushState`, and `replaceState` `[slides-retrieval/i18n.js:window.I18N]`.
- **Slide schema (`TALK.slides`)**: Common contract `{ id, kind, title, minutes, builds, notes, background? }` across `'title'`, `'svg-board'` (10 bilingual SVG arrow & math diagrams), `'meme'`, `'media'` (3 looping GIFs with zero pause buttons), `'diagram'` (`S6` copyable Chrome flags), `'code'` (4 executable patterns: `S13`, `S14`, `S18`, `S24`), `'demo'` (3 live demos: `S15`, `S19`, `S25`), `'statement'` (`S26`), `'qr-spotlight'` (`S27`), `'closing'` (`S28`), and `'quiz'` (`S29`) `[slides-retrieval/deck.js:body]`.
- **Microinteractions (`deck.css` + `deck.js`)**: 1-click copyable `button.copy-flag-pill` morphing to `✓ Copiado` / `✓ Copied` (stopping click propagation so slides never advance on copy + polite `aria-live` announcement), staggered `.build` entrance, active `.code-line.is-focused` highlight sweep, tactile hover/focus lift on demo/doc/QR cards, and emerald pulse reveal on the winning Slide 29 quiz option — all respecting `@media (prefers-reduced-motion: reduce)` `[slides-retrieval/deck.js:handleCopyPill]` `[slides-retrieval/deck.css:copy-flag-pill]`.
- **Keyboard & clicker controls**: `deck.js` binds `ArrowRight`/`ArrowDown`/`PageDown`/`Space`/`Enter` (`next()`), `ArrowLeft`/`ArrowUp`/`PageUp`/`Backspace` (`previous()`), `Shift+ArrowRight` (`nextSlide()`), `Shift+ArrowLeft` (`previousSlide()`), `Home`/`End`, `P` (`openPresenter()`), `C` (`body.hide-controls`), and `F` (`toggleFullscreen()`); `presenter.js` binds `ArrowRight`/`PageDown`/`Space` and `ArrowLeft`/`PageUp` `[slides-retrieval/deck.js:keydown]` `[slides-retrieval/presenter.js:keydown]`.
- **HTML entrypoints**:
  - [index.html](./index.html) — Main 29-slide presentation entrypoint.
  - [presenter.html](./presenter.html) — Bilingual speaker presenter console synced via `BroadcastChannel('sg-retrieval-talk')` + `window.postMessage`.
  - [mockups.html](./mockups.html) — Opening 3-slide foundational mockup (`data-mockup="true"`).
- **URL query & hash contracts**: `?lang=es|en` (default `es`), `?city=<string>` (default `Virtual`, updates lockup and Slide 28 closing eyebrow; default `Virtual` renders `¡Gracias!` / `Thank you!` on Slide 28 while explicit city overrides render `¡Gracias, <city>!` / `Thank you, <city>!`), `?minutes=<number>` (default `40`), `?session=<string>` (default `'sg-retrieval-talk'`), and `#<1-based-slide>.<0-based-step>` `[slides-retrieval/deck.js:params]` `[slides-retrieval/deck.js:withCity]`.
- **Supporting assets & script**:
  - `assets/` — Local fonts (`Google Sans`, `Roboto Mono` + SIL OFL licenses), branding (`gdg-logo.png`, `sebastian-gomez.jpg`, `gde-web-badge.svg`), 3 looping GIFs & 5 zero-text memes (`assets/retrieval/`), and 8 OpenCV-decoded vector QRs (`assets/qr/`). Provenance documented in [assets/SOURCES.md](./assets/SOURCES.md) and [assets/SOURCES.es.md](./assets/SOURCES.es.md).
  - `animations/` — Source HTML harnesses for all 3 animated GIFs (`embeddings-how-it-works.html`, `tasktype-asymmetry-flow.html`, `threshold-gated-rag-flow.html`).
  - [youtube-teleprompter-script.es.md](./youtube-teleprompter-script.es.md) — Spanish YouTube teleprompter script (~135 wpm) with `[SLIDE XX]` / `[DEMO XX]` cues and Chrome Canary `153+` / Chrome `148+` pre-REC checklist.

## Invariants

- **Deferred script load order**: Entrypoints must load `i18n.js` -> `talk.js` -> (`full-talk.js` on full-deck pages) -> `talk-en.js` -> `talk-i18n.js` -> `diagrams.js` -> `deck.js` / `presenter.js` `[slides-retrieval/index.html:script]`.
- **Exact timing & build alignment**: Exactly `29` slides summing to `40.0` minutes (`4.5` in `talk.js` + `35.5` in `full-talk.js`); every slide satisfies `notes.length === builds.length + 1` in both ES and EN; all 4 `kind: 'code'` slides (`S13, S14, S18, S24`) satisfy `stepCallouts.length === codeFocus.length === builds.length + 1` with 1-based line highlights and `codeLabel === undefined` `[slides-retrieval/talk.js:window.TALK]` `[slides-retrieval/full-talk.js:TALK.slides.push]`.
- **Zero audience clutter**: Zero `.code-label` ribbons, zero internal repository paths, zero links to `.js`/`.mjs`/`.css`/`.py` source files, and zero pause buttons on the 3 looping GIFs (`embeddings-how-it-works.gif` on S3, `tasktype-asymmetry-flow.gif` on S6, `threshold-gated-rag-flow.gif` on S14) `[slides-retrieval/deck.js:body]`.
- **Copy-pill click isolation**: Clicking `.copy-flag-pill` stops event propagation and never advances the current slide or build step `[slides-retrieval/deck.js:viewport]`.
- **Explicit state machines & origin-checked sync**: `CLOCK_TRANSITIONS`, `CONNECTION_TRANSITIONS`, `ANIMATION_TRANSITIONS`, and `TRANSITION_TRANSITIONS` remain deterministic; `message` listeners verify `event.source` and `event.origin`, and `seenCommands` deduplicates up to 128 remote command IDs `[slides-retrieval/deck.js:receive]` `[slides-retrieval/presenter.js:syncConnection]`.
- **100% offline-capable (`file://`)**: Zero external network calls at runtime; all fonts, memes, GIFs, and SVG QRs load from `slides-retrieval/assets/`.

## Side Effects

- **Globals**: Defines `window.I18N`, `window.TALK`, `window.TALK_EN`, `window.deck` (on deck pages), and `window.presenter` (on presenter page); `talk-i18n.js` mutates `window.TALK` in place when `?lang=en`.
- **DOM, Clipboard, History, & Messaging**: Renders into `#viewport`, mounts `#copy-live` polite status region, writes copied `chrome://` URLs via `navigator.clipboard.writeText`, pushes `#<slide>.<step>` via `history.pushState()`, sets `data-clock-state`, `data-clock-overrun`, `data-animation-state`, `data-transition-state`, and `data-connection-state` attributes, opens `BroadcastChannel('sg-retrieval-talk')`, and launches `presenter.html` via `window.open(..., 'sg-retrieval-presenter', ...)`.

## Swapping Slide 18 QR to a GitHub Gist URL

Slide 18 (`prompt-gift-qr`) currently points to the in-repo file:
`https://github.com/seagomezar/web-technologies-content/blob/main/output/retrieval-auditor/GIST-READY-retrieval-auditor.md`

Once you publish `output/retrieval-auditor/GIST-READY-retrieval-auditor.md` as a GitHub Gist (`https://gist.github.com/seagomezar/<gist-id>`):
1. Update `qrSpotlight.href`, `displayUrl`, and `footLabel` on Slide 18 in `slides-retrieval/full-talk.js`.
2. Regenerate `slides-retrieval/assets/qr/gist-retrieval-auditor.svg` for the new Gist URL (error correction `M`, quiet zone `2`, dark `#1e1e1e`, light `#ffffff`) and verify decoding with OpenCV `QRCodeDetector`.
3. Re-run `node scripts/verify-retrieval-talk.mjs` to re-verify layout and QR rendering.

## Live Demo Runbook (Chrome Canary 153+ & Chrome 148+)

1. **Start the local server**: Run `npm run serve` from the repository root (`http://localhost:8080`). Do not run live demos over `file://`.
2. **Verify Chrome runtime**:
   - **`SemanticEmbedder` (Developer Trial):** Chrome Canary `153.0.7979.0+` desktop with `chrome://flags/#semantic-embedder-api` enabled (`embeddinggemma-300m`).
   - **`LanguageModel` (Prompt API):** Chrome `148+` desktop with **0 flags** (`5` desktop languages `en,es,ja,de,fr` in `149+`).
   - Open `chrome://on-device-internals` → **Broker State** and `chrome://components` to confirm both on-device models and `≥ 22 GB` free disk space before going on stage.

## Verification

- Run full deck verification (HTTP + offline `file://` + 4 executable code patterns + copyable flag pills + Presenter View + 40 slide PNGs):
  ```bash
  node scripts/verify-retrieval-talk.mjs
  ```
- Build ES & EN contact sheets (`review/retrieval-contact-sheet-es.jpg`, `review/retrieval-contact-sheet-en.jpg`):
  ```bash
  PYTHONUTF8=1 python scripts/build-retrieval-contact-sheets.py
  ```
