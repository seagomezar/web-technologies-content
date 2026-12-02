(() => {
  const mockup = document.body.dataset.mockup === 'true';
  if (window.self !== window.top) document.body.classList.add('embedded-preview');
  const slides = mockup ? TALK.slides.slice(0, 3) : TALK.slides;
  const params = new URLSearchParams(location.search);
  const city = params.get('city') || TALK.defaults.city;
  const planned = Number(params.get('minutes')) > 0 ? Number(params.get('minutes')) : TALK.plannedMinutes;
  const es = I18N.lang === 'es';
  const viewport = document.querySelector('#viewport');
  const escape = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clean = s => String(s || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const withCity = s => String(s || '').replace(/\{city\}/g, escape(city));
  const channelName = params.get('session') || 'sg-retrieval-talk';
  let state = { index: 0, step: 0, startedAt: null, pausedAt: null, pausedMs: 0 };

  const CLOCK_TRANSITIONS = Object.freeze({
    idle: Object.freeze({ TOGGLE: 'running', START: 'running', PAUSE: 'idle', RESET: 'idle' }),
    running: Object.freeze({ TOGGLE: 'paused', START: 'running', PAUSE: 'paused', RESET: 'idle' }),
    paused: Object.freeze({ TOGGLE: 'running', START: 'running', PAUSE: 'paused', RESET: 'idle' }),
  });
  function normalizeClockEvent(action) {
    if (!action || action === 'toggle' || action === 'clock' || action === 'TOGGLE') return 'TOGGLE';
    if (action === 'start' || action === 'start-clock' || action === 'START') return 'START';
    if (action === 'pause' || action === 'pause-clock' || action === 'PAUSE') return 'PAUSE';
    if (action === 'reset' || action === 'reset-clock' || action === 'RESET') return 'RESET';
    return null;
  }
  function deriveClock(s, plannedMinutes, now = Date.now()) {
    const clockState = !s.startedAt ? 'idle' : s.pausedAt ? 'paused' : 'running';
    const elapsed = s.startedAt ? Math.max(0, ((s.pausedAt || now) - s.startedAt - (s.pausedMs || 0)) / 1000) : 0;
    return { clockState, elapsed, overrun: plannedMinutes > 0 && elapsed >= plannedMinutes * 60 };
  }
  function transitionClock(s, action, now = Date.now()) {
    const event = normalizeClockEvent(action);
    const current = !s.startedAt ? 'idle' : s.pausedAt ? 'paused' : 'running';
    const next = event ? CLOCK_TRANSITIONS[current][event] : current;
    if (next === current) return s;
    if (next === 'idle') return { ...s, startedAt: null, pausedAt: null, pausedMs: 0 };
    if (current === 'idle' && next === 'running') return { ...s, startedAt: now, pausedAt: null, pausedMs: 0 };
    if (current === 'running' && next === 'paused') return { ...s, pausedAt: now };
    if (current === 'paused' && next === 'running') return { ...s, pausedMs: (s.pausedMs || 0) + Math.max(0, now - s.pausedAt), pausedAt: null };
    return s;
  }
  function syncClockBodyState() {
    const snap = deriveClock(state, planned);
    document.body.dataset.clockState = snap.clockState;
    document.body.dataset.clockOverrun = String(snap.overrun);
    return snap;
  }

  const ANIMATION_TRANSITIONS = Object.freeze({
    inactive: Object.freeze({ SYNC_SLIDE: ['inactive', 'playing', 'paused_user', 'paused_hidden', 'reduced_motion'], TAB_HIDDEN: 'inactive', TAB_VISIBLE: 'inactive', MOTION_CHANGE: 'inactive' }),
    playing: Object.freeze({ SYNC_SLIDE: ['inactive', 'playing'], USER_TOGGLE: 'paused_user', USER_PAUSE: 'paused_user', USER_PLAY: 'playing', TAB_HIDDEN: 'paused_hidden', TAB_VISIBLE: 'playing', MOTION_CHANGE: ['playing', 'reduced_motion'] }),
    paused_user: Object.freeze({ SYNC_SLIDE: ['inactive', 'paused_user'], USER_TOGGLE: ['playing', 'paused_hidden'], USER_PAUSE: 'paused_user', USER_PLAY: ['playing', 'paused_hidden'], TAB_HIDDEN: 'paused_user', TAB_VISIBLE: 'paused_user', MOTION_CHANGE: 'paused_user' }),
    paused_hidden: Object.freeze({ SYNC_SLIDE: ['inactive', 'paused_hidden'], USER_TOGGLE: 'paused_user', USER_PAUSE: 'paused_user', USER_PLAY: 'paused_hidden', TAB_HIDDEN: 'paused_hidden', TAB_VISIBLE: ['playing', 'reduced_motion'], MOTION_CHANGE: ['paused_hidden', 'reduced_motion'] }),
    reduced_motion: Object.freeze({ SYNC_SLIDE: ['inactive', 'reduced_motion'], USER_TOGGLE: ['playing', 'paused_hidden'], USER_PAUSE: 'paused_user', USER_PLAY: ['playing', 'paused_hidden'], TAB_HIDDEN: 'reduced_motion', TAB_VISIBLE: 'reduced_motion', MOTION_CHANGE: ['playing', 'paused_hidden', 'reduced_motion'] }),
  });
  const TRANSITION_TRANSITIONS = Object.freeze({
    idle: Object.freeze({ START: 'transitioning', SKIP: 'idle', FINISH: 'idle', FAIL: 'idle' }),
    transitioning: Object.freeze({ START: 'transitioning', SKIP: 'idle', FINISH: 'idle', FAIL: 'idle' }),
  });
  let flowAnim = { userIntent: 'auto', state: 'inactive', timer: null };
  let transitionMachine = { state: 'idle', direction: 'none', handle: null };
  const reducedMotionMedia = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => reducedMotionMedia.matches;
  const isAmbientSlide = slide => Boolean(slide && slide.kind === 'flow');
  function stopFlowTimer() { if (flowAnim.timer) { clearInterval(flowAnim.timer); flowAnim.timer = null; } }
  function syncFlowBodyState() {
    document.body.dataset.animationState = flowAnim.state;
    document.body.classList.toggle('flow-paused', flowAnim.state !== 'playing');
  }
  function sendAnimation(event) {
    if (event === 'USER_TOGGLE') flowAnim.userIntent = flowAnim.state === 'playing' ? 'pause' : 'play';
    else if (event === 'USER_PAUSE') flowAnim.userIntent = 'pause';
    else if (event === 'USER_PLAY') flowAnim.userIntent = 'play';
    else if (event === 'MOTION_CHANGE' && flowAnim.userIntent === 'play' && reduced()) flowAnim.userIntent = 'auto';
    const ambient = isAmbientSlide(slides[state.index]);
    const next = !ambient ? 'inactive' : flowAnim.userIntent === 'pause' ? 'paused_user' : (reduced() && flowAnim.userIntent !== 'play') ? 'reduced_motion' : document.hidden ? 'paused_hidden' : 'playing';
    flowAnim.state = next;
    syncFlowBodyState();
    stopFlowTimer();
    return next;
  }
  function sendTransition(event, direction = 'none', handle = null) {
    if ((event === 'SKIP' || event === 'START') && transitionMachine.handle) {
      try { transitionMachine.handle.skipTransition(); } catch {}
    }
    const next = TRANSITION_TRANSITIONS[transitionMachine.state][event] || transitionMachine.state;
    transitionMachine = { state: next, direction: next === 'transitioning' ? direction : 'none', handle: next === 'transitioning' ? handle : null };
    document.body.dataset.transitionState = transitionMachine.state;
  }
  document.addEventListener('visibilitychange', () => sendAnimation(document.hidden ? 'TAB_HIDDEN' : 'TAB_VISIBLE'));
  reducedMotionMedia.addEventListener?.('change', () => sendAnimation('MOTION_CHANGE'));

  if (!es) {
    viewport?.setAttribute('aria-label', 'On-Device Embeddings & Grounded RAG Presentation');
    const help = document.querySelector('#key-help');
    if (help) help.textContent = '← → / PageUp PageDown · P presenter · F fullscreen · C controls';
    const nav = document.querySelector('.controlbar');
    if (nav) nav.setAttribute('aria-label', 'Presentation controls');
    const prev = document.querySelector('#previous');
    if (prev) prev.setAttribute('aria-label', 'Previous');
    const nxt = document.querySelector('#next');
    if (nxt) nxt.setAttribute('aria-label', 'Next');
    const pres = document.querySelector('#presenter');
    if (pres) pres.textContent = 'Presenter (P)';
    const fs = document.querySelector('#fullscreen');
    if (fs) fs.textContent = 'Fullscreen (F)';
    const mockLbl = document.querySelector('#mockup-label');
    if (mockLbl) mockLbl.textContent = `Opening mockup · ← → to navigate · ${city}`;
  } else {
    const mockLbl = document.querySelector('#mockup-label');
    if (mockLbl) mockLbl.textContent = `Boceto de apertura · ← → para navegar · ${city}`;
  }

  let liveAnnouncer = document.querySelector('#copy-live');
  if (!liveAnnouncer) {
    liveAnnouncer = document.createElement('div');
    liveAnnouncer.id = 'copy-live';
    liveAnnouncer.className = 'sr-only';
    liveAnnouncer.setAttribute('role', 'status');
    liveAnnouncer.setAttribute('aria-live', 'polite');
    document.body.append(liveAnnouncer);
  }

  function handleCopyPill(btn) {
    const value = btn.dataset.copy || '';
    if (!value) return;
    const done = () => {
      btn.dataset.copied = 'true';
      const tag = btn.querySelector('.copy-tag');
      if (tag) tag.textContent = es ? '✓ Copiado' : '✓ Copied';
      if (liveAnnouncer) liveAnnouncer.textContent = es ? `Copiado: ${value}` : `Copied: ${value}`;
      clearTimeout(btn._copyTimer);
      btn._copyTimer = setTimeout(() => {
        delete btn.dataset.copied;
        if (tag) tag.textContent = es ? 'Copiar' : 'Copy';
      }, 1800);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).then(done).catch(done);
    } else {
      done();
    }
  }

  let presenter = null, touchStartX = null, touchStartY = null;
  const seenCommands = new Set();
  let channel;
  try { channel = new BroadcastChannel(channelName); } catch {}

  function parse() {
    const match = location.hash.match(/^#(\d+)(?:\.(\d+))?$/);
    const index = Math.max(0, Math.min(slides.length - 1, (Number(match?.[1]) || 1) - 1));
    return { index, step: Math.max(0, Math.min(slides[index].builds.length, Number(match?.[2]) || 0)) };
  }
  function scale() {
    document.documentElement.style.setProperty('--scale', Math.min(innerWidth / 1600, innerHeight / 900));
  }
  function codeLine(line) {
    const tokens = line.split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*$|<!--.*?-->|\b(?:async|await|const|let|function|if|else|for|of|return|new|try|catch|finally|throw|continue|break|true|false|in|typeof|null)\b)/g);
    return tokens.map(token => {
      const kind = /^["']/.test(token)
        ? 'string'
        : (token.startsWith('//') || token.startsWith('<!--'))
          ? 'comment'
          : /^(async|await|const|let|function|if|else|for|of|return|new|try|catch|finally|throw|continue|break|true|false|in|typeof|null)$/.test(token)
            ? 'keyword'
            : '';
      return kind ? `<span class="code-${kind}">${escape(token)}</span>` : escape(token);
    }).join('');
  }
  function stepBanner(slide) {
    const total = slide.builds.length;
    const callout = slide.stepCallouts?.[state.step] || '';
    if (!callout && !total) return '';
    const prefix = `${state.step + 1}/${total + 1}`;
    return `<div class="code-step-banner"><span class="step-index">${prefix}</span><span class="step-callout">${escape(callout || slide.builds[state.step - 1] || '')}</span></div>`;
  }
  function copyButtonHtml(value, inline = false) {
    const label = es ? 'Copiar' : 'Copy';
    const aria = es ? `Copiar ${value}` : `Copy ${value}`;
    return `<button type="button" class="copy-flag-pill${inline ? ' is-inline' : ''}" data-copy="${escape(value)}" aria-label="${escape(aria)}"><span class="copy-text">${escape(value)}</span><span class="copy-tag">${label}</span></button>`;
  }

  function body(slide) {
    if (slide.kind === 'code') {
      const focus = slide.codeFocus[state.step] || [];
      const hasLegend = Boolean(slide.codeLegend?.length);
      const dense = hasLegend ? ' has-legend' : slide.code.split('\n').length > 12 ? ' is-compact' : '';
      const legendHtml = hasLegend
        ? `<div class="code-legend${slide.codeLegend.length === 3 ? ' cols-3' : ''}">${slide.codeLegend.map(item => {
            const req = item.step ?? 0, pending = req > state.step, current = req === state.step;
            return `<div class="code-legend-card ${item.color || 'blue'}${current ? ' is-current' : ''}${req ? ' build' : ''}${pending ? ' pending' : ''}" ${pending ? 'aria-hidden="true" inert' : ''}><span class="code-legend-tag">${escape(item.tag)}</span><span class="code-legend-desc">${escape(item.desc)}</span></div>`;
          }).join('')}</div>`
        : '';
      const bannerHtml = stepBanner(slide);
      const demoLink = slide.codeDemo
        ? `<a href="${I18N.url('../demos/' + escape(slide.codeDemo) + '.html')}" target="_blank" rel="noopener">${es ? 'Abrir demo en vivo' : 'Open live demo'} ↗</a>`
        : '';
      const refLink = slide.codeRef
        ? `<a href="${escape(slide.codeRef.href)}" target="_blank" rel="noopener">${escape(slide.codeRef.label)} ↗</a>`
        : '';
      const linksHtml = (demoLink || refLink) ? `<div class="code-links">${demoLink}${refLink}</div>` : '';
      const qrHtml = slide.codeDemo
        ? `<figure class="qr-card qr-card-code"><img src="assets/qr/demo-${escape(slide.codeDemo)}.svg" alt="QR · ${escape(slide.codeDemoTitle || slide.codeDemo)}" width="96" height="96"><figcaption><strong>${es ? 'Escanea el demo' : 'Scan the demo'}</strong><span>${escape(slide.codeDemoTitle || slide.codeDemo)}</span></figcaption></figure>`
        : '';
      const labelHtml = slide.codeLabel ? `<p class="code-label" id="code-label">${escape(slide.codeLabel)}</p>` : '';
      const ariaAttr = slide.codeLabel ? 'aria-labelledby="code-label"' : `aria-label="${escape(clean(slide.title))}"`;
      return `<div class="code-copy${qrHtml ? ' has-qr' : ''}"><h2>${slide.title}</h2><p class="subhead">${slide.subtitle}</p>${linksHtml}${qrHtml}</div><div class="code-example">${labelHtml}<pre class="code-window${dense}" role="region" ${ariaAttr}><code lang="${I18N.lang}">${slide.code.split('\n').map((line, i) => `<span class="code-line${focus.includes(i + 1) ? ' is-focused' : ''}" data-line="${i + 1}">${codeLine(line)}</span>`).join('\n')}</code></pre>${bannerHtml}${legendHtml}</div>`;
    }

    const visualExtras = s => {
      let html = '';
      if (s.snippet) {
        const sn = s.snippet, req = sn.step ?? 0, pending = req > state.step, focus = sn.focus || [];
        html += `<div class="visual-code-box ${req ? 'build' : ''} ${pending ? 'pending' : ''}" ${pending ? 'aria-hidden="true" inert' : ''}>${sn.label ? `<span class="visual-code-label">${escape(sn.label)}</span>` : ''}<pre class="visual-code"><code>${sn.code.split('\n').map((l, i) => `<span class="vc-line${focus.includes(i + 1) ? ' is-focused' : ''}">${codeLine(l)}</span>`).join('')}</code></pre></div>`;
      }
      if (s.actionLink) {
        const al = s.actionLink, req = al.step ?? 0, pending = req > state.step;
        html += `<a class="visual-cta ${al.tone || 'blue'} ${req ? 'build' : ''} ${pending ? 'pending' : ''}" href="${I18N.url(al.href)}" target="_blank" rel="noopener" ${pending ? 'aria-hidden="true" tabindex="-1"' : ''}>${escape(al.label)} ↗</a>`;
      }
      return html;
    };

    if (slide.kind === 'meme') {
      const m = slide.meme || {};
      const cards = (slide.points || []).map(p => {
        const stepReq = p.step ?? 0;
        const pending = stepReq > state.step;
        return `<div class="visual-point ${p.color || 'blue'} ${stepReq ? 'build' : ''} ${pending ? 'pending' : ''}" ${pending ? 'aria-hidden="true" inert' : ''}><strong>${escape(p.title)}</strong><span>${escape(p.body)}</span></div>`;
      }).join('');
      const denseClass = (slide.snippet || slide.actionLink) ? ' is-dense' : '';
      const splitBar = m.leftLabel && m.rightLabel ? `<div class="meme-split-bar"><span class="meme-pill left">${escape(m.leftLabel)}</span><span class="meme-pill right">${escape(m.rightLabel)}</span></div>` : '';
      const topBar = m.top ? `<div class="meme-caption meme-top">${escape(m.top)}</div>` : '';
      const bottomBar = m.bottom ? `<div class="meme-caption meme-bottom">${escape(m.bottom)}</div>` : '';
      return `<div class="visual-copy${denseClass}"><p class="eyebrow">${escape(slide.eyebrow || '')}</p><h2>${slide.title}</h2>${slide.subtitle ? `<p class="subhead">${slide.subtitle}</p>` : ''}${cards ? `<div class="visual-points">${cards}</div>` : ''}${visualExtras(slide)}</div><div class="visual-stage"><figure class="meme-frame">${topBar}${splitBar}<div class="meme-img-wrap"><img src="${escape(m.src)}" alt="${escape(m.alt || clean(slide.title))}" loading="eager"></div>${bottomBar}</figure></div>`;
    }

    if (slide.kind === 'media') {
      const items = slide.media || [];
      const cards = (slide.points || []).map(p => {
        const stepReq = p.step ?? 0;
        const pending = stepReq > state.step;
        return `<div class="visual-point ${p.color || 'blue'} ${stepReq ? 'build' : ''} ${pending ? 'pending' : ''}" ${pending ? 'aria-hidden="true" inert' : ''}><strong>${escape(p.title)}</strong><span>${escape(p.body)}</span></div>`;
      }).join('');
      const layoutClass = items.length === 1 ? 'media-grid-1' : 'media-grid-2';
      const figs = items.map(it => `<figure class="media-card ${it.tone || ''}"><div class="media-bar"><span class="media-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="media-badge">${escape(it.badge || '')}</span></div><div class="media-img-wrap"><img src="${escape(it.src)}" alt="${escape(it.alt || it.caption || '')}" loading="eager"></div>${it.caption ? `<figcaption>${escape(it.caption)}</figcaption>` : ''}</figure>`).join('');
      return `<div class="visual-copy"><p class="eyebrow">${escape(slide.eyebrow || '')}</p><h2>${slide.title}</h2>${slide.subtitle ? `<p class="subhead">${slide.subtitle}</p>` : ''}${cards ? `<div class="visual-points">${cards}</div>` : ''}${visualExtras(slide)}</div><div class="visual-stage"><div class="media-grid ${layoutClass}">${figs}</div></div>`;
    }

    if (slide.kind === 'title') {
      const portrait = slide.photo
        ? `<div class="speaker-Visual"><img class="speaker-photo" src="${escape(slide.photo)}" alt="${escape(slide.speaker)}" width="310" height="380" fetchpriority="high">${slide.badge ? `<img class="speaker-badge" src="${escape(slide.badge)}" alt="Google Developer Expert · Web Technologies" width="310" height="83">` : ''}</div>`
        : '';
      return `<div class="title-layout"><div class="title-copy"><h1>${slide.title}</h1><p class="subhead">${slide.subtitle}</p><p class="speaker">${slide.speaker}</p></div>${portrait}</div>`;
    }

    if (slide.kind === 'svg-board') {
      const svgMarkup = window.RETRIEVAL_DIAGRAMS?.render(slide.boardId, I18N.lang, state.step) || '';
      if (slide.boardLayout === 'split') {
        const cards = (slide.points || []).map(p => {
          const stepReq = p.step ?? 0;
          const pending = stepReq > state.step;
          return `<div class="visual-point ${p.color || 'blue'} ${stepReq ? 'build' : ''} ${pending ? 'pending' : ''}" ${pending ? 'aria-hidden="true" inert' : ''}><strong>${escape(p.title)}</strong><span>${escape(p.body)}</span></div>`;
        }).join('');
        return `<div class="visual-copy"><p class="eyebrow">${escape(slide.eyebrow || '')}</p><h2>${slide.title}</h2>${slide.subtitle ? `<p class="subhead">${slide.subtitle}</p>` : ''}${cards ? `<div class="visual-points">${cards}</div>` : ''}${visualExtras(slide)}</div><div class="visual-stage"><div class="svg-board-split-wrap">${svgMarkup}</div></div>`;
      }
      return `<div class="svg-board-head"><div><p class="eyebrow">${escape(slide.eyebrow || '')}</p><h2 class="single-line">${slide.title}</h2></div>${slide.subtitle ? `<p class="subhead">${slide.subtitle}</p>` : ''}</div><div class="svg-board-stage">${svgMarkup}</div>`;
    }

    if (slide.kind === 'diagram') {
      const singleLine = !String(slide.title || '').includes('<br');
      const linksHtml = slide.links?.length
        ? `<div class="diagram-links">${slide.linksLabel ? `<span class="diagram-links-label">${escape(slide.linksLabel)}</span>` : ''}${slide.links.map(l => `<a class="resource-pill" href="${escape(l.href)}" target="_blank" rel="noopener">${escape(l.label)} ↗</a>`).join('')}</div>`
        : '';
      return `<h2${singleLine ? ' class="single-line"' : ''}>${slide.title}</h2><p class="subhead">${slide.subtitle || ''}</p><div class="diagram-row">${slide.diagram.map((d, i) => `${i && d.arrow ? '<span class="arrow build ' + (d.step > state.step ? 'pending' : '') + '" aria-hidden="true">' + escape(d.arrow) + '</span>' : ''}<div class="diagram-card ${d.color}${d.code ? ' has-code' : ''}${d.items ? ' has-items' : ''} ${d.step ? 'build' : ''} ${d.step > state.step ? 'pending' : ''}" ${d.step > state.step ? 'aria-hidden="true" inert' : ''}><strong>${d.title}</strong>${d.body ? `<span class="diagram-label">${d.body}</span>` : ''}${d.items ? `<ul class="diagram-items">${d.items.map(it => `<li><span class="diagram-item-label">${escape(it.label)}</span>${it.copyable ? copyButtonHtml(it.value, false) : `<code>${escape(it.value)}</code>`}</li>`).join('')}</ul>` : ''}${d.code ? `<pre class="diagram-code"><code>${d.code.split('\n').map(codeLine).join('\n')}</code></pre>` : ''}</div>`).join('')}</div>${linksHtml}`;
    }

    if (slide.kind === 'demo') {
      const openLabel = es ? `Abrir Demo ${slide.number} ↗` : `Open Demo ${slide.number} ↗`;
      const qrSrc = `assets/qr/demo-${escape(slide.demo)}.svg`;
      const scanLabel = es ? 'Escanea el demo' : 'Scan demo';
      const stepsHtml = slide.steps?.length ? `<ol class="demo-steps">${slide.steps.map(s => `<li>${escape(s)}</li>`).join('')}</ol>` : '';
      const watchHtml = slide.watchItems?.length
        ? `<aside class="demo-watch-card ${slide.watchTone || 'yellow'}"><strong>${escape(slide.watchTitle || (es ? 'Qué observar en vivo' : 'What to watch live'))}</strong><ul class="demo-watch-list">${slide.watchItems.map(w => `<li>${escape(w)}</li>`).join('')}</ul></aside>`
        : '';
      return `<div class="demo-header"><div><p class="eyebrow">Demo ${escape(slide.number)} · ${escape(slide.demoTitle)}</p><h2>${slide.title}</h2><p class="subhead">${slide.subtitle}</p></div><div class="demo-embed-actions"><a class="demo-link" href="${I18N.url('../demos/' + slide.demo + '.html')}" target="_blank" rel="noopener">${escape(openLabel)}</a><figure class="qr-card qr-card-embed"><img src="${qrSrc}" alt="QR · ${escape(slide.demoTitle)}" width="96" height="96"><figcaption>${escape(scanLabel)}</figcaption></figure></div></div><div class="demo-body-grid">${stepsHtml}${watchHtml}</div>`;
    }

    if (slide.kind === 'statement') {
      const guards = slide.guardItems?.length
        ? `<div class="guard-strip">${slide.guardItems.map((g, i) => `<span class="guard-chip ${['blue', 'yellow', 'green'][i % 3]}">${escape(g)}</span>`).join('')}</div>`
        : '';
      const specs = slide.specs?.length ? `<dl class="spec-list">${slide.specs.map(s => `<div class="spec-row"><dt>${escape(s.term)}</dt><dd>${escape(s.detail)}</dd></div>`).join('')}</dl>` : '';
      const demoCards = slide.demoCards?.length ? `<div class="demo-qr-grid">${slide.demoCards.map(d => `<div class="demo-qr-card ${d.tone || 'blue'}"><a class="demo-qr-link" href="${I18N.url(d.href)}" target="_blank" rel="noopener"><strong>${escape(d.title)} ↗</strong><span>${escape(d.sub)}</span></a><figure class="qr-box"><img src="${escape(d.qr)}" alt="QR · ${escape(d.title)}" width="104" height="104"></figure></div>`).join('')}</div>` : '';
      const copyPills = (slide.copyPills || []).map(v => copyButtonHtml(v, true)).join('');
      const links = (slide.links?.length || copyPills)
        ? `<div class="resource-links">${(slide.links || []).map(l => `<a class="resource-pill" href="${I18N.url(l.href)}" target="_blank" rel="noopener">${escape(l.label)} ↗</a>`).join('')}${copyPills}</div>`
        : '';
      return `<p class="eyebrow">${escape(slide.eyebrow || '')}</p><h1 class="compact">${slide.title}</h1><p class="subhead ${slide.builds.length ? 'build' : ''} ${state.step < 1 && slide.builds.length ? 'pending' : ''}"${state.step < 1 && slide.builds.length ? ' aria-hidden="true" inert' : ''}>${slide.subtitle}</p>${guards}${demoCards}${specs}${links}`;
    }

    if (slide.kind === 'qr-spotlight') {
      const q = slide.qrSpotlight || {};
      const displayUrl = q.displayUrl || String(q.href || '').replace(/^https?:\/\//, '');
      const footLabel = q.footLabel || displayUrl;
      const revealStep = q.step ?? 0;
      const pending = revealStep > state.step;
      const thumbHtml = q.thumb
        ? `<figure class="spotlight-thumb"><img src="${escape(q.thumb)}" alt="${escape(q.thumbAlt || clean(slide.title))}" loading="eager"></figure>`
        : '';
      return `<div class="visual-copy${q.thumb ? ' is-dense' : ''}"><p class="closing-pill">${escape(slide.eyebrow || '')}</p><h2>${slide.title}</h2>${slide.subtitle ? `<p class="subhead">${slide.subtitle}</p>` : ''}${thumbHtml}<a class="visual-cta ${q.tone || 'yellow'} visual-cta-lg ${revealStep ? 'build' : ''} ${pending ? 'pending' : ''}" href="${escape(q.href || '#')}" target="_blank" rel="noopener" ${pending ? 'aria-hidden="true" tabindex="-1"' : ''}>${escape(q.ctaLabel || (es ? 'Abrir enlace' : 'Open link'))} ↗</a><a class="visual-url-pill ${revealStep ? 'build' : ''} ${pending ? 'pending' : ''}" href="${escape(q.href || '#')}" target="_blank" rel="noopener" ${pending ? 'aria-hidden="true" tabindex="-1"' : ''}>${escape(displayUrl)}</a></div><div class="visual-stage"><a class="qr-spotlight-card ${revealStep ? 'build' : ''} ${pending ? 'pending' : ''}" href="${escape(q.href || '#')}" target="_blank" rel="noopener" ${pending ? 'aria-hidden="true" tabindex="-1"' : ''}><div class="qr-spotlight-head">${escape(q.cardTitle || (es ? 'Escanea con tu cámara' : 'Scan with your camera'))}</div><div class="qr-spotlight-img"><img src="${escape(q.src || '')}" alt="QR · ${escape(clean(slide.title))}" width="410" height="410" loading="eager"></div><div class="qr-spotlight-foot">${escape(footLabel)}</div></a></div>`;
    }

    if (slide.kind === 'quiz') {
      const revealed = state.step >= 1;
      const opts = (slide.options || []).map(o => {
        const cls = revealed ? (o.correct ? 'is-correct' : 'is-dimmed') : '';
        const badge = revealed && o.correct ? `<span class="quiz-ok-pill">${es ? '✓ Correcta' : '✓ Correct'}</span>` : '';
        const desc = revealed && o.label ? `<span class="quiz-opt-desc">${escape(o.label)}</span>` : '';
        return `<div class="quiz-option ${cls}"><div class="quiz-opt-head"><span class="quiz-letter">${escape(o.letter)}</span><code>${escape(o.code)}</code>${badge}</div>${desc}</div>`;
      }).join('');
      const explain = slide.explanation ? `<div class="quiz-answer-bar build ${revealed ? '' : 'pending'}" ${revealed ? '' : 'aria-hidden="true" inert'}><strong>${es ? 'RESPUESTA' : 'ANSWER'}</strong><span>${escape(slide.explanation)}</span></div>` : '';
      return `<p class="closing-pill quiz-pill">${escape(slide.eyebrow || '')}</p><h2 class="quiz-question">${slide.title}</h2>${slide.subtitle ? `<p class="subhead">${slide.subtitle}</p>` : ''}<div class="quiz-grid">${opts}</div>${explain}`;
    }

    if (slide.kind === 'closing') {
      const socials = (slide.socials || []).map(s => `<a class="social-qr-card ${s.tone || 'blue'}" href="${escape(s.href)}" target="_blank" rel="noopener"><span class="social-qr-head">${escape(s.label)} ↗</span><div class="social-qr-img"><img src="${escape(s.qr)}" alt="QR · ${escape(s.label)}" width="132" height="132"></div><span class="social-qr-handle">${escape(s.handle)}</span></a>`).join('');
      const portrait = slide.photo ? `<div class="closing-speaker"><img class="closing-photo" src="${escape(slide.photo)}" alt="${escape(slide.speakerName || '')}" width="230" height="285">${slide.badge ? `<img class="closing-badge" src="${escape(slide.badge)}" alt="Google Developer Expert · Web Technologies" width="285">` : ''}<div class="closing-meta"><strong>${escape(slide.speakerName || '')}</strong><span>${escape(slide.speakerRole || '')}</span>${slide.speakerTitle ? `<span class="closing-title">${escape(slide.speakerTitle)}</span>` : ''}${slide.speakerSite ? `<a class="closing-site" href="${escape(slide.speakerSiteUrl || 'https://' + slide.speakerSite)}" target="_blank" rel="noopener">${escape(slide.speakerSite)}</a>` : ''}</div></div>` : '';
      const closingTitle = (city.toLowerCase() === 'virtual' && String(slide.title || '').includes('{city}'))
        ? (es ? '¡Gracias!' : 'Thank you!')
        : withCity(slide.title);
      return `<div class="closing-wrap"><div class="closing-copy"><p class="closing-pill">${withCity(slide.eyebrow || '')}</p><h1>${closingTitle}</h1><p class="subhead">${slide.subtitle || ''}</p><div class="social-qr-grid">${socials}</div></div>${portrait}</div>`;
    }

    return `<h2>${slide.title}</h2><p class="subhead">${slide.subtitle || ''}</p>`;
  }

  function ensureControls() {
    const bar = document.querySelector('.controlbar');
    if (!bar || bar.querySelector('#slide-select')) return;
    const select = document.createElement('select');
    select.id = 'slide-select';
    select.setAttribute('aria-label', es ? 'Ir a la diapositiva' : 'Jump to slide');
    select.innerHTML = slides.map((s, i) => `<option value="${i}">${String(i + 1).padStart(2, '0')} · ${escape(clean(withCity(s.title)))}</option>`).join('');
    select.addEventListener('change', e => { navigate(Number(e.target.value), 0); e.target.blur(); });
    const stepBadge = document.createElement('span');
    stepBadge.id = 'step-status';
    stepBadge.className = 'step-status';
    const nextBtn = bar.querySelector('#next');
    bar.insertBefore(select, nextBtn);
    bar.insertBefore(stepBadge, nextBtn);
  }

  function paint() {
    ensureControls();
    syncClockBodyState();
    sendAnimation('SYNC_SLIDE');
    const slide = slides[state.index];
    document.body.style.setProperty('--slide-bg', slide.background || 'var(--paper)');
    const stepSuffix = slide.builds.length ? ` · ${es ? 'paso' : 'step'} ${state.step}/${slide.builds.length}` : '';
    const slideKindClass = slide.kind === 'code'
      ? 'code-slide'
      : (slide.kind === 'meme' || slide.kind === 'media' || slide.kind === 'qr-spotlight' || (slide.kind === 'svg-board' && slide.boardLayout === 'split'))
        ? 'visual-slide'
        : slide.kind === 'svg-board'
          ? 'wide svg-board-slide'
          : slide.kind === 'title'
            ? 'title-slide'
            : slide.kind === 'closing'
              ? 'closing-slide'
              : slide.kind === 'statement' && slide.demoCards?.length
                ? 'wide statement-qr-slide'
                : slide.kind === 'quiz'
                  ? 'wide quiz-slide'
                  : 'wide';

    viewport.innerHTML = `<article class="slide" tabindex="-1" aria-label="${state.index + 1} ${es ? 'de' : 'of'} ${slides.length}"><div class="panel-shape" aria-hidden="true"></div><div class="lockup" aria-label="Web @DevFest ${escape(city)}"><span class="brace" aria-hidden="true">{</span><div class="lockup-copy">Web<br><strong>@DevFest</strong><div class="city">${escape(city)}</div></div><span class="brace" aria-hidden="true">}</span></div><div class="slide-content ${slideKindClass}">${body(slide)}</div><span class="slide-number">${String(state.index + 1).padStart(2, '0')} / ${slides.length}${stepSuffix}</span><img class="gdg-logo" src="assets/gdg-logo.png" alt="Google Developer Groups" width="636" height="192"></article>`;
    document.title = `${state.index + 1}. ${clean(withCity(slide.title))} | ${TALK.title}`;
    const progress = document.querySelector('#progress');
    if (progress) {
      const stepFraction = slide.builds.length ? state.step / (slide.builds.length + 1) : 0;
      progress.style.width = `${((state.index + stepFraction + 1) / slides.length) * 100}%`;
    }
    const select = document.querySelector('#slide-select');
    if (select) select.value = String(state.index);
    const stepBadge = document.querySelector('#step-status');
    if (stepBadge) stepBadge.textContent = slide.builds.length ? `${es ? 'Paso' : 'Step'} ${state.step}/${slide.builds.length}` : `${state.index + 1}/${slides.length}`;
    const prevBtn = document.querySelector('#previous'), nextBtn = document.querySelector('#next');
    const prevFocused = prevBtn === document.activeElement, nextFocused = nextBtn === document.activeElement;
    if (prevBtn) prevBtn.disabled = state.index === 0 && state.step === 0;
    if (nextBtn) nextBtn.disabled = state.index === slides.length - 1 && state.step >= slide.builds.length;
    if (prevFocused && prevBtn?.disabled && nextBtn && !nextBtn.disabled) nextBtn.focus();
    if (nextFocused && nextBtn?.disabled && prevBtn && !prevBtn.disabled) prevBtn.focus();
    announce();
  }

  function announce() {
    const message = { type: 'deck-state', state: { ...state }, slideCount: slides.length, plannedMinutes: planned, city, session: channelName };
    channel?.postMessage(message);
    if (presenter && !presenter.closed) presenter.postMessage(message, location.origin === 'null' ? '*' : location.origin);
  }

  function navigate(index, step = 0, animate = true) {
    stopFlowTimer();
    const prevIndex = state.index;
    const restoreSlideFocus = Boolean(viewport && viewport.contains(document.activeElement) && document.activeElement !== viewport);
    index = Math.max(0, Math.min(slides.length - 1, index));
    step = Math.max(0, Math.min(slides[index].builds.length, step));
    state = { ...state, index, step };
    const hash = `#${index + 1}.${step}`;
    if (location.hash !== hash) history.pushState(null, '', hash);
    sendTransition('SKIP');
    const routeFocus = () => { if (restoreSlideFocus) viewport.querySelector('.slide')?.focus({ preventScroll: true }); };
    if (animate && !reduced() && document.startViewTransition) {
      const transitionType = index > prevIndex ? 'forward' : index < prevIndex ? 'backward' : 'step';
      try {
        const t = typeof ViewTransition !== 'undefined' && 'types' in ViewTransition.prototype
          ? document.startViewTransition({ update: paint, types: [transitionType] })
          : document.startViewTransition(paint);
        sendTransition('START', transitionType, t);
        t.finished.catch(() => {}).finally(() => { if (transitionMachine.handle === t) sendTransition('FINISH'); routeFocus(); });
      } catch { sendTransition('FAIL'); paint(); routeFocus(); }
    } else { sendTransition('FINISH'); paint(); routeFocus(); }
  }

  const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  function syncFullscreenState() {
    const fsBtn = document.querySelector('#fullscreen');
    if (fsBtn) fsBtn.setAttribute('aria-pressed', String(Boolean(fsElement())));
  }
  function toggleFullscreen() {
    try {
      if (fsElement()) {
        const exit = document.exitFullscreen?.bind(document) || document.webkitExitFullscreen?.bind(document);
        exit?.()?.catch?.(() => {});
      } else {
        const el = document.documentElement;
        const req = el.requestFullscreen?.bind(el) || el.webkitRequestFullscreen?.bind(el);
        req?.()?.catch?.(() => {});
      }
    } catch {}
  }
  document.addEventListener('fullscreenchange', syncFullscreenState);
  document.addEventListener('webkitfullscreenchange', syncFullscreenState);

  function next() { const s = slides[state.index]; if (state.step < s.builds.length) navigate(state.index, state.step + 1); else if (state.index < slides.length - 1) navigate(state.index + 1, 0); }
  function previous() { if (state.step > 0) navigate(state.index, state.step - 1); else if (state.index > 0) navigate(state.index - 1, slides[state.index - 1].builds.length); }
  function nextSlide() { if (state.index < slides.length - 1) navigate(state.index + 1, 0); else navigate(state.index, slides[state.index].builds.length); }
  function previousSlide() { if (state.step > 0) navigate(state.index, 0); else if (state.index > 0) navigate(state.index - 1, 0); }
  function openPresenter() {
    const u = new URL('presenter.html', location.href);
    u.searchParams.set('lang', I18N.lang);
    u.searchParams.set('session', channelName);
    u.searchParams.set('minutes', planned);
    u.searchParams.set('city', city);
    presenter = window.open(u.href, 'sg-retrieval-presenter', 'popup,width=1360,height=900');
    if (!presenter) return;
    setTimeout(announce, 300);
  }
  function clock(action) { state = transitionClock(state, action, Date.now()); syncClockBodyState(); announce(); }
  function toggleAnimation() {
    if (!isAmbientSlide(slides[state.index])) return flowAnim.state;
    return sendAnimation('USER_TOGGLE');
  }
  function getAllowedCommands(clockState) {
    const slide = slides[state.index];
    const cmds = ['navigate', 'goto', 'clock'];
    if (state.index > 0 || state.step > 0) cmds.push('previous', 'previousSlide');
    if (state.index < slides.length - 1 || state.step < slide.builds.length) cmds.push('next', 'nextSlide');
    if (clockState === 'idle') cmds.push('start-clock');
    else if (clockState === 'running') cmds.push('pause-clock', 'reset-clock');
    else cmds.push('start-clock', 'reset-clock');
    if (!mockup) cmds.push('openPresenter');
    if (isAmbientSlide(slide)) cmds.push('toggleAnimation');
    return cmds;
  }
  function getState() {
    const { clockState, overrun } = deriveClock(state, planned);
    return { ...state, clockState, overrun, animationState: flowAnim.state, transitionState: transitionMachine.state, allowedCommands: getAllowedCommands(clockState) };
  }
  function getTransitions() {
    return { clock: CLOCK_TRANSITIONS, animation: ANIMATION_TRANSITIONS, transition: TRANSITION_TRANSITIONS };
  }

  function receive(message) {
    if (message?.type === 'presenter-ready') announce();
    if (message?.type === 'deck-command') {
      if (message.id && seenCommands.has(message.id)) return;
      if (message.id) {
        seenCommands.add(message.id);
        if (seenCommands.size > 128) seenCommands.delete(seenCommands.values().next().value);
      }
      const c = message.command;
      if (c === 'next') next();
      if (c === 'previous') previous();
      if (c === 'clock' || c === 'toggle-clock') clock('toggle');
      if (c === 'start-clock') clock('start');
      if (c === 'pause-clock') clock('pause');
      if (c === 'reset-clock') clock('reset');
      if (c === 'goto' && Number.isInteger(message.index)) navigate(message.index, message.step || 0);
    }
  }
  if (channel) channel.addEventListener('message', event => receive(event.data));
  addEventListener('message', event => {
    if (event.source !== presenter) return;
    if (location.origin !== 'null' && event.origin !== location.origin) return;
    receive(event.data);
  });

  addEventListener('keydown', event => {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    if (['Enter', ' '].includes(event.key) && event.target.closest('a,button,summary')) return;
    if (event.shiftKey && event.key === 'ArrowRight') { event.preventDefault(); nextSlide(); return; }
    if (event.shiftKey && event.key === 'ArrowLeft') { event.preventDefault(); previousSlide(); return; }
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(event.key)) { event.preventDefault(); next(); }
    if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(event.key)) { event.preventDefault(); previous(); }
    if (event.key === 'Home') { event.preventDefault(); navigate(0); }
    if (event.key === 'End') { event.preventDefault(); navigate(slides.length - 1); }
    if (event.key.toLowerCase() === 'p' && !mockup) openPresenter();
    if (event.key.toLowerCase() === 'c') document.body.classList.toggle('hide-controls');
    if (event.key.toLowerCase() === 'f') toggleFullscreen();
  });

  viewport.addEventListener('click', event => {
    const copyBtn = event.target.closest('.copy-flag-pill');
    if (copyBtn) {
      event.stopPropagation();
      handleCopyPill(copyBtn);
      return;
    }
    if (event.target.closest('a,button,input,select,textarea,iframe')) return;
    if (window.getSelection?.()?.toString()) return;
    next();
  });
  viewport.addEventListener('touchstart', event => { if (event.touches.length === 1) { touchStartX = event.touches[0].clientX; touchStartY = event.touches[0].clientY; } }, { passive: true });
  viewport.addEventListener('touchend', event => {
    if (touchStartX === null || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - touchStartX, dy = event.changedTouches[0].clientY - touchStartY;
    touchStartX = null; touchStartY = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { if (dx < 0) next(); else previous(); }
  }, { passive: true });

  document.querySelector('#previous')?.addEventListener('click', e => { previous(); if (e.detail > 0) e.currentTarget.blur(); });
  document.querySelector('#next')?.addEventListener('click', e => { next(); if (e.detail > 0) e.currentTarget.blur(); });
  document.querySelector('#presenter')?.addEventListener('click', openPresenter);
  document.querySelector('#fullscreen')?.addEventListener('click', e => { toggleFullscreen(); if (e.detail > 0) e.currentTarget.blur(); });

  addEventListener('hashchange', () => { sendTransition('SKIP'); state = { ...state, ...parse() }; paint(); });
  addEventListener('popstate', () => { sendTransition('SKIP'); state = { ...state, ...parse() }; paint(); });
  addEventListener('resize', scale);
  state = { ...state, ...parse() };
  scale();
  sendTransition('FINISH');
  paint();
  window.deck = { next, previous, nextSlide, previousSlide, navigate, getState, getTransitions, openPresenter, clock, toggleAnimation };
})();
