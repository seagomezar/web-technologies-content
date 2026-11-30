# Procedencia de recursos y fuentes (`slides-lifecycle/assets/`)

[English](SOURCES.md) · Español

## Identidad del evento y tipografía

- Diseño del evento, paleta de colores y logotipo GDG (`gdg-logo.png`): [plantilla Tracks @ DevFest 2026](https://docs.google.com/presentation/d/1bTHqCd-ZdfXplMtFIISS_kdRjTVPBkOh85B0rB5ohEM/edit).
- Google Sans, pesos 400 y 700 (`google-sans-400.ttf`, `google-sans-700.ttf`): [Google Fonts](https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;700&display=swap), licencia SIL Open Font License incluida en [google-sans-LICENSE.txt](./google-sans-LICENSE.txt).
- Roboto Mono, pesos 300 y 400 (`roboto-mono-300.ttf`, `roboto-mono-400.ttf`): [Google Fonts](https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@300;400&display=swap), licencia SIL Open Font License incluida en [roboto-mono-LICENSE.txt](./roboto-mono-LICENSE.txt).
- Fotografía del conferencista (`sebastian-gomez.jpg`) e insignia Google Developer Expert Web Technologies (`gde-web-badge.svg`): recursos propios de Sebastián Gómez.

## Animaciones e ilustraciones editoriales (`assets/lifecycle/`)

- GIFs animados en bucle (`local-llm-how-it-works.gif`, `lifecycle-state-flow.gif`, `iframe-policy-boundary.gif`): animaciones vectoriales originales de 4 tiempos construidas en `slides-lifecycle/animations/` (`local-llm-how-it-works.html`, `lifecycle-state-flow.html`, `iframe-policy-boundary.html`) y renderizadas localmente para funcionar 100% sin conexión bajo `file://` (`1280×720`, `loop=0`, `< 5 MB`).
- Ilustraciones editoriales sin texto (`meme-cloud-vs-local-ai.jpg`, `meme-blind-create.jpg`, `meme-memory-leak.jpg`, `meme-iframe-blocked.jpg`, `meme-why-lifecycle.jpg`): ilustraciones originales generadas para esta charla de DevFest, acompañadas de subtítulos HTML bilingües en `slides-lifecycle/talk.js`, `slides-lifecycle/full-talk.js` y `slides-lifecycle/talk-en.js`.

## Códigos QR vectoriales sin conexión (`assets/qr/`)

Los 8 códigos QR vectoriales SVG (`demo-model-concierge.svg`, `demo-stream-garden.svg`, `demo-iframe-passport.svg`, `gist-lifecycle-auditor.svg`, `social-website.svg`, `social-linkedin.svg`, `social-x.svg`, `social-github.svg`) se generan localmente en SVG (nivel de corrección `M`, `#1e1e1e` sobre `#ffffff`, margen `2`) y se validan por decodificación exacta de URL con `QRCodeDetector` de OpenCV.

## Referencias de documentación oficial

Todos los contratos de API, flags (`chrome/browser/about_flags.cc`), estados, tipos de error y requisitos de hardware citados en las diapositivas están verificados contra la documentación oficial de Chrome for Developers (CC-BY-4.0), código fuente de Chromium `main`, W3C WebML Prompt API, MDN Web Docs y `@types/dom-chromium-ai` (listados en `TALK.sources` dentro de `slides-lifecycle/talk.js`).
