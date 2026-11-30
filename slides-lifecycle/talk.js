/* Talk content and speaker script (Opening 3 slides · 5.0 min). Separate from theme and navigation. */
window.TALK = {
  title: 'IA local en producción: Ciclo de vida, AbortController y Permissions-Policy',
  language: 'es',
  plannedMinutes: 30,
  defaults: {
    structure: 'Charla práctica de 30 minutos sobre IA local en producción: 20 diapositivas y 3 demos',
    language: 'Spanish',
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
      kind: 'title',
      title: 'IA local en producción<br>empieza antes del<br>primer token.',
      subtitle: 'Ciclo de vida de sesiones, AbortController<br>y Permissions-Policy en Chrome.',
      speaker: 'Sebastián Gómez · Google Developer Expert (Web Technologies)',
      photo: 'assets/sebastian-gomez.jpg',
      badge: 'assets/gde-web-badge.svg',
      minutes: 1.5,
      notes: [
        'Hola, soy Sebastián Gómez, Google Developer Expert en Web Technologies. Quienes ya vieron nuestras charlas anteriores sobre Built-in AI o WebMCP saben que llamar a un modelo local en Chrome ya es realidad: Summarizer, Translator y LanguageDetector están en estable desde Chrome 138, y LanguageModel —la Prompt API— llegó a estable en la web en Chrome 148.\n\nEl problema es que el ejemplo de tres líneas de la documentación casi nunca sobrevive a producción. Llamar a prompt() es la parte fácil; producción es manejar la descarga de un modelo de varios gigas, dejar que el usuario aborte un stream sin fugas de VRAM y delegar permisos cuando tu app corre dentro de un iframe de otro origen.\n\nEn los próximos 30 minutos vamos a recorrer esos tres pilares con cuatro bloques de código ejecutables, tres demos en vivo y, al final, un prompt auditor de regalo más una pregunta con premio.',
      ],
      builds: [],
    },
    {
      id: 'naive-create-trap',
      kind: 'meme',
      eyebrow: 'Acto 1 · Antes del primer token',
      title: '¿Por qué create() al cargar<br>rompe producción?',
      subtitle: 'Asumir que el modelo ya está listo bloquea UX, red y hardware.',
      minutes: 1.5,
      meme: {
        src: 'assets/lifecycle/meme-blind-create.jpg',
        alt: 'Desarrollador sonriendo al pulsar un botón mientras una enorme caja dorada con un destello de IA aplasta una ventana del navegador con barra de progreso en rojo',
        top: 'await LanguageModel.create() dentro de DOMContentLoaded…',
        bottom: 'Sin gesto → NotAllowedError. En equipo sin soporte → UX rota.',
      },
      points: [
        {
          title: 'Sin gesto del usuario falla',
          body: 'Cuando el modelo está en "downloadable", create() exige userActivation.isActive o rechaza con NotAllowedError.',
          color: 'yellow',
          step: 1,
        },
        {
          title: 'Requisitos estrictos de hardware',
          body: 'Solo desktop: ≥22 GB libres (se borra si bajas de 10 GB), GPU >4 GB VRAM o 16 GB RAM + 4 núcleos. Tu app necesita fallback.',
          color: 'red',
          step: 2,
        },
      ],
      builds: ['Exige gesto de usuario', 'Hardware y fallback'],
      notes: [
        'Este es el error número uno cuando alguien prueba Built-in AI por primera vez: pegar LanguageModel.create() al arrancar la página. Parece inofensivo en tu laptop donde Gemini Nano ya está descargado, pero en la máquina de un usuario real cae como esa caja gigante sobre el navegador.',
        'Primero: si el modelo todavía no está en disco, Chrome prohíbe iniciar una descarga multi-giga sin intención explícita. Sin navigator.userActivation.isActive, create() rechaza de inmediato con NotAllowedError.',
        'Segundo: los modelos fundacionales de Chrome corren hoy solo en escritorio con al menos 22 GB libres —y Chrome borra el modelo automáticamente si el disco baja de 10 GB—, además de exigir GPU con más de 4 GB de VRAM o 16 GB de RAM con 4 núcleos de CPU. Si no diseñas un camino alterno limpio, rompes la pantalla a todos los demás usuarios.',
      ],
    },
    {
      id: 'availability-fsm',
      kind: 'media',
      eyebrow: 'Acto 1 · Contrato de disponibilidad',
      title: 'availability() es una<br>FSM de 4 estados.',
      subtitle: 'No es un booleano: consulta primero, descarga solo tras un clic.',
      minutes: 2.0,
      media: [
        {
          src: 'assets/lifecycle/lifecycle-state-flow.gif',
          badge: 'availability() → create() → promptStreaming() → destroy()',
          tone: 'tone-ok',
          alt: 'Animación del ciclo de vida completo en Chrome: sondeo con availability(), creación con gesto y downloadprogress, streaming cancelado con AbortController y liberación de VRAM con destroy()',
          caption: 'unavailable · downloadable · downloading · available — nunca dispares descargas sin clic.',
        },
      ],
      points: [
        {
          title: 'Mismas opciones en ambos pasos',
          body: 'Pasa exactamente los mismos expectedInputs y expectedOutputs a availability() y a create().',
          color: 'blue',
          step: 1,
        },
        {
          title: 'Privacidad en Translator',
          body: 'Translator.availability() reporta "downloadable" en pares aún no creados por tu origen para evitar fingerprinting.',
          color: 'green',
          step: 2,
        },
      ],
      builds: ['Paridad exacta de opciones', 'Nota de privacidad en Translator'],
      notes: [
        'La forma correcta de modelar IA local es una máquina de estados explícita. Como ves en la animación, availability() no devuelve true ni false: devuelve uno de cuatro estados exactos —unavailable, downloadable, downloading o available— y jamás dispara una descarga por sí sola.',
        'Una regla que evita bugs silenciosos: pasa exactamente el mismo objeto de opciones a availability() y luego a create(). Si sondeas texto en inglés y luego creas la sesión pidiendo español o audio, la disponibilidad real puede ser distinta.',
        'Un detalle sutil de privacidad en Translator API: aunque el usuario ya tenga instalado el paquete de idiomas por otro sitio, Chrome responde "downloadable" hasta que tu origen cree el traductor con un clic, así ninguna web puede usar los idiomas instalados para hacer fingerprinting.',
      ],
    },
  ],
};
