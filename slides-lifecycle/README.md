# Slides · Built-in AI Production Lifecycle (`slides-lifecycle/`)

## Overview

Self-contained, offline-capable, bilingual (Spanish primary + English parity via `?lang=en`) HTML slide deck runtime, speaker presenter console, and **V2 Foundational-First 20-slide talk specification (`30.0 min` exact)** for **"IA local en producción: Ciclo de vida de sesiones, AbortController y Permissions-Policy"** (`lifecycle`). Designed for web developers learning Chrome Built-in AI from scratch before diving into production lifecycles: opens with Cloud vs. Local LLM + 3-line Hello World (`S2`), how Chrome downloads and shares Gemini Nano weights (`S3`), interactive 1-click copyable Chrome Flags & Diagnostics setup (`S4`), and transitions smoothly through `availability()`, `userActivation` + 3-phase `downloadprogress` (`0%` shimmer → `90%` VRAM load → `100%`), `Proofreader` (`{ expectedInputLanguages: ['en'] }`), `AbortController` + `finally { destroy() }` + `pagehide`, cross-origin `Permissions-Policy`, 3 live demos, the Gift Auditor Prompt QR, social QRs, and the Slide 20 audience prize quiz. All fonts, branding, 3 looping GIFs, 5 zero-text memes, 8 vector QRs, and bilingual content (`i18n.js`, `talk.js`, `full-talk.js`, `talk-en.js`, `talk-i18n.js`) live inside `slides-lifecycle/` with zero dependency on root `locale-data.js` or `i18n.js`.

## Interface

- **`window.deck` controller**: Public API attached by the deck IIFE exposing `{ next, previous, nextSlide, previousSlide, navigate(index, step = 0, animate = true), getState(), getTransitions(), openPresenter(), clock(action), toggleAnimation() }`, where `getState()` returns `{ index, step, startedAt, pausedAt, pausedMs, clockState, overrun, animationState, transitionState, allowedCommands }` and `clock(action)` accepts `'toggle' | 'clock' | 'start' | 'start-clock' | 'pause' | 'pause-clock' | 'reset' | 'reset-clock'` `[slides-lifecycle/deck.js:window.deck]` `[slides-lifecycle/deck.js:CLOCK_TRANSITIONS]`.
- **`window.presenter` controller**: Public API attached by the presenter IIFE exposing `{ getState(), getTransitions(), sendCommand(cmd, extra = {}) }`, where `getState()` returns `{ index, step, startedAt, pausedAt, pausedMs, slideCount, plannedMinutes, session, connectionState, clockState, elapsedSeconds, remainingSeconds, overrun, allowedCommands }` `[slides-lifecycle/presenter.js:window.presenter]` `[slides-lifecycle/presenter.js:CONNECTION_TRANSITIONS]`.
- **`window.TALK` & `window.TALK_EN` specifications**: Global Spanish-primary V2 talk payload (`talk.js` 3 foundational opening slides = `4.5 min`; `full-talk.js` 17 slides = `25.5 min`; total `20` slides / `30.0 min` exact) plus full 20-slide English parity (`talk-en.js`) deep-merged in place by `talk-i18n.js` when `I18N.lang === 'en'` `[slides-lifecycle/talk.js:window.TALK]` `[slides-lifecycle/full-talk.js:TALK.slides.push]` `[slides-lifecycle/talk-en.js:window.TALK_EN]` `[slides-lifecycle/talk-i18n.js:mergeDiagram]`.
- **`window.I18N` helper**: Self-contained localization IIFE defaulting to `'es'` (`?lang=en` switches to English), exposing `{ lang, text, url(href, targetLang) }` and mounting `<nav class="language-switch">` synchronized with `hashchange`, `popstate`, `pushState`, and `replaceState` `[slides-lifecycle/i18n.js:window.I18N]`.
- **Slide schema (`TALK.slides`)**: Common contract `{ id, kind, title, minutes, builds, notes, background? }` across `'title'`, `'meme'` (optional compact `snippet` box for S2 Hello World), `'media'` (3 looping GIFs with zero pause buttons), `'diagram'` (optional `copyable: true` items rendering `button.copy-flag-pill` + optional `links` row on S4), `'code'` (4 executable/valid patterns: S7, S8, S11, S15), `'demo'` (3 live demos: S9 `model-concierge`, S12 `stream-garden`, S16 `iframe-passport`), `'statement'` (S17 with 7-point `guardItems`, 3 Demo QRs, doc `links`, and inline `copyPills`), `'qr-spotlight'` (S18 with framed `thumb` meme + Build 1 large QR reveal), `'closing'` (S19 with `{city}` substitution + 4 social QRs), and `'quiz'` (S20 with click/step reveal) `[slides-lifecycle/deck.js:body]`.
- **Microinteractions (`deck.css` + `deck.js`)**: 1-click copyable `button.copy-flag-pill` morphing to `✓ Copiado` / `✓ Copied` (stopping click propagation so slides never advance on copy + polite `aria-live` announcement), staggered `.build` entrance, active `.code-line.is-focused` highlight sweep, tactile hover/focus lift on demo/doc/QR cards, and emerald pulse reveal on the winning Slide 20 quiz option — all respecting `@media (prefers-reduced-motion: reduce)` `[slides-lifecycle/deck.js:handleCopyPill]` `[slides-lifecycle/deck.css:copy-flag-pill]`.
- **Keyboard & clicker controls**: `deck.js` binds `ArrowRight`/`ArrowDown`/`PageDown`/`Space`/`Enter` (`next()`), `ArrowLeft`/`ArrowUp`/`PageUp`/`Backspace` (`previous()`), `Shift+ArrowRight` (`nextSlide()`), `Shift+ArrowLeft` (`previousSlide()`), `Home`/`End`, `P` (`openPresenter()`), `C` (`body.hide-controls`), and `F` (`toggleFullscreen()`); `presenter.js` binds `ArrowRight`/`PageDown`/`Space` and `ArrowLeft`/`PageUp` `[slides-lifecycle/deck.js:keydown]` `[slides-lifecycle/presenter.js:keydown]`.
- **HTML entrypoints**:
  - [index.html](./index.html) — Main 20-slide presentation entrypoint.
  - [presenter.html](./presenter.html) — Bilingual speaker presenter console synced via `BroadcastChannel('sg-lifecycle-talk')` + `window.postMessage`.
  - [mockups.html](./mockups.html) — Opening 3-slide foundational mockup (`data-mockup="true"`).
- **URL query & hash contracts**: `?lang=es|en` (default `es`), `?city=<string>` (default `Bogotá`, updates lockup and Slide 19 closing title/eyebrow), `?minutes=<number>` (default `30`), `?session=<string>` (default `'sg-lifecycle-talk'`), and `#<1-based-slide>.<0-based-step>` `[slides-lifecycle/deck.js:params]` `[slides-lifecycle/deck.js:withCity]`.
- **Supporting assets & script**:
  - `assets/` — Local fonts (`Google Sans`, `Roboto Mono` + SIL OFL licenses), branding (`gdg-logo.png`, `sebastian-gomez.jpg`, `gde-web-badge.svg`), 3 looping GIFs & 5 zero-text memes (`assets/lifecycle/`), and 8 decode-verified vector QRs (`assets/qr/`). Provenance documented in [assets/SOURCES.md](./assets/SOURCES.md) and [assets/SOURCES.es.md](./assets/SOURCES.es.md).
  - `animations/` — Source HTML harnesses for all 3 animated GIFs (`local-llm-how-it-works.html`, `lifecycle-state-flow.html`, `iframe-policy-boundary.html`).
  - [youtube-teleprompter-script.es.md](./youtube-teleprompter-script.es.md) — Spanish V2 YouTube teleprompter script (~135 wpm) with `[SLIDE XX]` / `[DEMO XX]` cues and verified Chrome 148+/150+/153+ pre-REC checklist.

## Invariants

- **Deferred script load order**: Entrypoints must load `i18n.js` -> `talk.js` -> (`full-talk.js` on full-deck pages) -> `talk-en.js` -> `talk-i18n.js` -> `deck.js` / `presenter.js` `[slides-lifecycle/index.html:script]`.
- **Exact timing & build alignment**: Exactly `20` slides summing to `30.0` minutes (`4.5` in `talk.js` + `25.5` in `full-talk.js`); every slide satisfies `notes.length === builds.length + 1` in both ES and EN; all 4 `kind: 'code'` slides (`S7, S8, S11, S15`) satisfy `stepCallouts.length === codeFocus.length === builds.length + 1` with 1-based line highlights `[slides-lifecycle/talk.js:window.TALK]` `[slides-lifecycle/full-talk.js:TALK.slides.push]`.
- **Zero internal repo paths or source links**: Slides never display internal repository file paths or links to source code files; code slides link only to live interactive demos and official documentation `[slides-lifecycle/deck.js:body]`.
- **Zero pause buttons on slides**: All 3 looping GIFs (`local-llm-how-it-works.gif` on S3, `lifecycle-state-flow.gif` on S6, `iframe-policy-boundary.gif` on S14) play cleanly without on-slide pause buttons `[slides-lifecycle/deck.js:body]`.
- **Copy-pill click isolation**: Clicking `.copy-flag-pill` stops event propagation and never advances the current slide or build step `[slides-lifecycle/deck.js:viewport]`.
- **Explicit state machines & origin-checked sync**: `CLOCK_TRANSITIONS`, `CONNECTION_TRANSITIONS`, `ANIMATION_TRANSITIONS`, and `TRANSITION_TRANSITIONS` remain deterministic; `message` listeners verify `event.source` and `event.origin`, and `seenCommands` deduplicates up to 128 remote command IDs `[slides-lifecycle/deck.js:receive]` `[slides-lifecycle/presenter.js:syncConnection]`.
- **100% offline-capable (`file://`)**: Zero external network calls at runtime; all fonts, memes, GIFs, and SVG QRs load from `slides-lifecycle/assets/`.

## Side Effects

- **Globals**: Defines `window.I18N`, `window.TALK`, `window.TALK_EN`, `window.deck` (on deck pages), and `window.presenter` (on presenter page); `talk-i18n.js` mutates `window.TALK` in place when `?lang=en`.
- **DOM, Clipboard, History, & Messaging**: Renders into `#viewport`, mounts `#copy-live` polite status region, writes copied `chrome://` URLs via `navigator.clipboard.writeText`, pushes `#<slide>.<step>` via `history.pushState()`, sets `data-clock-state`, `data-clock-overrun`, `data-animation-state`, `data-transition-state`, and `data-connection-state` attributes, opens `BroadcastChannel('sg-lifecycle-talk')`, and launches `presenter.html` via `window.open(..., 'sg-lifecycle-presenter', ...)`.

## Swapping Slide 18 QR to a GitHub Gist URL

Slide 18 (`prompt-gift-qr`) currently points to the in-repo file:
`https://github.com/seagomezar/web-technologies-content/blob/main/output/lifecycle-auditor/GIST-READY-built-in-ai-lifecycle-auditor.md`

Once you publish `output/lifecycle-auditor/GIST-READY-built-in-ai-lifecycle-auditor.md` as a GitHub Gist (`https://gist.github.com/seagomezar/<gist-id>`):
1. Update `qrSpotlight.href`, `displayUrl`, and `footLabel` on Slide 18 in `slides-lifecycle/full-talk.js`.
2. Regenerate `slides-lifecycle/assets/qr/gist-lifecycle-auditor.svg` for the new Gist URL (error correction `M`, quiet zone `2`, dark `#1e1e1e`, light `#ffffff`).
3. Re-run `node scripts/verify-lifecycle-talk.mjs` to re-verify layout and QR rendering.

## Live Demo Runbook (Chrome 148+ & Two-Origin Server)

1. **Start the two-origin server**: Run `npm run serve` from the repository root (`http://localhost:8080` + `http://localhost:8081`). Required for Demo 03 (`iframe-passport`) cross-origin probing; never use `file://` for Demo 03.
2. **Verify Chrome runtime (0 flags for Stable APIs)**: Use Chrome **148+** desktop (`LanguageModel`, `Summarizer`, `Translator`, `LanguageDetector` require **zero flags**; Chrome **149+** adds 5 desktop languages `en,es,ja,de,fr`). Open `chrome://on-device-internals` → **Broker State** and `chrome://components` to confirm Gemini Nano readiness before going on stage.
3. **Developer Trial flags (optional for Demo 01)**: `chrome://flags/#proofreader-api` (Chrome 150+, English-only `{ expectedInputLanguages: ['en'] }`), `chrome://flags/#semantic-embedder-api` (Canary 153+), and `chrome://flags/#summarizer-api-performance-preference`.

## Verification

- Run full deck verification (HTTP + offline `file://` + 4 code executions + copyable flag pills + Presenter View + 40 slide PNGs):
  ```bash
  node scripts/verify-lifecycle-talk.mjs
  ```
- Build ES & EN contact sheets (`review/lifecycle-contact-sheet-es.jpg`, `review/lifecycle-contact-sheet-en.jpg`):
  ```bash
  python scripts/build-lifecycle-contact-sheets.py
  ```
