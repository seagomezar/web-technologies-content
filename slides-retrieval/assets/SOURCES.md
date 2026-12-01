# Asset & Font Provenance (`slides-retrieval/assets/`)

English · [Español](SOURCES.es.md)

## Event Branding & Typography

- Event layout, color specification, and GDG logo (`gdg-logo.png`): [Tracks @ DevFest 2026 presentation template](https://docs.google.com/presentation/d/1bTHqCd-ZdfXplMtFIISS_kdRjTVPBkOh85B0rB5ohEM/edit).
- Google Sans, weights 400 and 700 (`google-sans-400.ttf`, `google-sans-700.ttf`): [Google Fonts](https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;700&display=swap), SIL Open Font License preserved in [google-sans-LICENSE.txt](./google-sans-LICENSE.txt).
- Roboto Mono, weights 300 and 400 (`roboto-mono-300.ttf`, `roboto-mono-400.ttf`): [Google Fonts](https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@300;400&display=swap), SIL Open Font License preserved in [roboto-mono-LICENSE.txt](./roboto-mono-LICENSE.txt).
- Speaker portrait (`sebastian-gomez.jpg`) and Google Developer Expert Web Technologies badge (`gde-web-badge.svg`): supplied speaker assets for Sebastián Gómez.

## Retrieval & Grounded RAG Animations & Editorial Memes (`assets/retrieval/`)

- Looping architecture GIFs (`embeddings-how-it-works.gif`, `tasktype-asymmetry-flow.gif`, `threshold-gated-rag-flow.gif`): original offline-ready 4-beat vector animations authored in `slides-retrieval/animations/` (`embeddings-how-it-works.html`, `tasktype-asymmetry-flow.html`, `threshold-gated-rag-flow.html`) and encoded for zero-network playback under `file://` (`1280×720`, `loop=0`, `< 5 MB`).
- Conference talk editorial memes (`meme-cloud-vs-local-embeddings.jpg`, `meme-keyword-blindspot.jpg`, `meme-reindex-trap.jpg`, `meme-hallucination-gate.jpg`, `meme-rag-auditor-gift.jpg`): original zero-text editorial illustrations created for this DevFest talk, paired with localized ES/EN HTML captions in `slides-retrieval/talk.js`, `slides-retrieval/full-talk.js`, and `slides-retrieval/talk-en.js`.

## Offline Vector QR Codes (`assets/qr/`)

All 8 vector SVG QR codes (`demo-meaning-compass.svg`, `demo-duplicate-constellation.svg`, `demo-evidence-window.svg`, `gist-retrieval-auditor.svg`, `social-website.svg`, `social-linkedin.svg`, `social-x.svg`, `social-github.svg`) are locally generated offline SVGs (error correction level `M`, `#1e1e1e` on `#ffffff`, quiet zone `2`) decode-verified against their exact target URLs with OpenCV `QRCodeDetector`.

## Official Documentation References

All API contracts, flags (`chrome/browser/about_flags.cc`), C++ `taskType` prompt prefixes (`chrome/browser/ai/ai_semantic_embedder.cc`), states, error types, and hardware requirements cited in the slides were verified against live Chrome for Developers documentation (CC-BY-4.0), Chromium `main` source, the Built-in Semantic Embedder API Explainer, EmbeddingGemma model docs, W3C WebML Prompt API explainer, and `@types/dom-chromium-ai` (see `TALK.sources` in `slides-retrieval/talk.js`).
