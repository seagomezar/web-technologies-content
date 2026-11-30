# Asset & Font Provenance (`slides-lifecycle/assets/`)

English · [Español](SOURCES.es.md)

## Event Branding & Typography

- Event layout, color specification, and GDG logo (`gdg-logo.png`): [Tracks @ DevFest 2026 presentation template](https://docs.google.com/presentation/d/1bTHqCd-ZdfXplMtFIISS_kdRjTVPBkOh85B0rB5ohEM/edit).
- Google Sans, weights 400 and 700 (`google-sans-400.ttf`, `google-sans-700.ttf`): [Google Fonts](https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;700&display=swap), SIL Open Font License preserved in [google-sans-LICENSE.txt](./google-sans-LICENSE.txt).
- Roboto Mono, weights 300 and 400 (`roboto-mono-300.ttf`, `roboto-mono-400.ttf`): [Google Fonts](https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@300;400&display=swap), SIL Open Font License preserved in [roboto-mono-LICENSE.txt](./roboto-mono-LICENSE.txt).
- Speaker portrait (`sebastian-gomez.jpg`) and Google Developer Expert Web Technologies badge (`gde-web-badge.svg`): supplied speaker assets for Sebastián Gómez.

## Built-in AI Lifecycle Animations & Editorial Memes (`assets/lifecycle/`)

- Looping architecture GIFs (`local-llm-how-it-works.gif`, `lifecycle-state-flow.gif`, `iframe-policy-boundary.gif`): original offline-ready 4-beat vector animations authored in `slides-lifecycle/animations/` (`local-llm-how-it-works.html`, `lifecycle-state-flow.html`, `iframe-policy-boundary.html`) and encoded for zero-network playback under `file://` (`1280×720`, `loop=0`, `< 5 MB`).
- Conference talk editorial memes (`meme-cloud-vs-local-ai.jpg`, `meme-blind-create.jpg`, `meme-memory-leak.jpg`, `meme-iframe-blocked.jpg`, `meme-why-lifecycle.jpg`): original zero-text editorial illustrations created for this DevFest talk, paired with localized ES/EN HTML captions in `slides-lifecycle/talk.js`, `slides-lifecycle/full-talk.js`, and `slides-lifecycle/talk-en.js`.

## Offline Vector QR Codes (`assets/qr/`)

All 8 vector SVG QR codes (`demo-model-concierge.svg`, `demo-stream-garden.svg`, `demo-iframe-passport.svg`, `gist-lifecycle-auditor.svg`, `social-website.svg`, `social-linkedin.svg`, `social-x.svg`, `social-github.svg`) are locally generated offline SVGs (error correction level `M`, `#1e1e1e` on `#ffffff`, quiet zone `2`) decode-verified against their exact target URLs with OpenCV `QRCodeDetector`.

## Official Documentation References

All API contracts, flags (`chrome/browser/about_flags.cc`), states, error types, and hardware requirements cited in the slides were verified against live Chrome for Developers documentation (CC-BY-4.0), Chromium `main` source, W3C WebML Prompt API explainer, MDN Web Docs, and `@types/dom-chromium-ai` (see `TALK.sources` in `slides-lifecycle/talk.js`).
