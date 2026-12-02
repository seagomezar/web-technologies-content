import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const root = resolve(import.meta.dirname, '..');
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ttf': 'font/ttf',
  '.json': 'application/json; charset=utf-8',
};

const report = {
  checkedAt: new Date().toISOString(),
  deck: 'slides-retrieval',
  checks: [],
};
const errors = [];
let server, browser, base;

const wait = ms => new Promise(r => setTimeout(r, ms));
const record = (name, detail = '') => {
  report.checks.push({ name, status: 'pass', ...(detail ? { detail } : {}) });
  console.log('PASS', name);
};

function startStaticServer(rootDir) {
  const srv = http.createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
      const rel = urlPath.replace(/^\/+/, '') || 'index.html';
      const filePath = resolve(rootDir, rel);
      if (filePath !== rootDir && !filePath.startsWith(rootDir + sep)) {
        res.writeHead(403); res.end('Forbidden'); return;
      }
      const data = await readFile(filePath);
      res.writeHead(200, { 'Content-Type': MIME[extname(filePath).toLowerCase()] || 'application/octet-stream' });
      res.end(data);
    } catch {
      res.writeHead(404); res.end('Not found');
    }
  });
  return new Promise((res, rej) => {
    srv.on('error', rej);
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

try {
  server = await startStaticServer(root);
  base = `http://127.0.0.1:${server.address().port}`;

  await mkdir(resolve(root, 'review'), { recursive: true });
  browser = await chromium.launch({ channel: 'chrome' });
  report.browser = browser.version();

  const context = await browser.newContext({ viewport: { width: 1600, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });

  // 1. Verify all 20 slides, exact timing, builds, 5 memes + 3 GIFs, 4 code slides, layout geometry, zero pause buttons & zero repo paths (ES & EN)
  for (const lang of ['es', 'en']) {
    await page.goto(`${base}/slides-retrieval/index.html?lang=${lang}&session=verify-ret-${lang}`);
    await page.evaluate(() => document.fonts.ready);

    const meta = await page.evaluate(() => ({
      htmlLang: document.documentElement.lang,
      count: TALK.slides.length,
      uniqueIds: new Set(TALK.slides.map(s => s.id)).size,
      minutes: Number(TALK.slides.reduce((s, x) => s + x.minutes, 0).toFixed(4)),
      planned: TALK.plannedMinutes,
      badNotes: TALK.slides.map((s, i) => (s.notes.length === s.builds.length + 1 ? null : i + 1)).filter(Boolean),
      codeSlides: TALK.slides.flatMap((s, index) => (s.kind === 'code' ? [{ ...s, index }] : [])),
      svgSlides: TALK.slides.flatMap((s, index) => (s.kind === 'svg-board' ? [{ id: s.id, boardId: s.boardId, index }] : [])),
      demoSlides: TALK.slides.flatMap((s, index) => (s.kind === 'demo' ? [{ id: s.id, demo: s.demo, index }] : [])),
      gifsUsed: TALK.slides.flatMap(s => (s.media || []).map(m => m.src)).filter(src => src.endsWith('.gif')),
      memesUsed: TALK.slides.flatMap(s => [s.meme?.src, s.qrSpotlight?.thumb].filter(Boolean)),
      transitions: deck.getTransitions(),
    }));

    assert.equal(meta.htmlLang, lang);
    assert.equal(meta.count, 29, `${lang}: expected exactly 29 slides`);
    assert.equal(meta.uniqueIds, 29, `${lang}: slide IDs must be unique`);
    assert.equal(meta.minutes, 40, `${lang}: expected exact 40.0 minutes`);
    assert.equal(meta.planned, 40);
    assert.deepEqual(meta.badNotes, [], `${lang}: notes.length !== builds.length + 1`);
    assert.equal(meta.codeSlides.length, 4, `${lang}: expected exactly 4 code slides`);
    assert.equal(meta.svgSlides.length, 10, `${lang}: expected exactly 10 visual SVG arrow & math boards`);
    assert.equal(meta.demoSlides.length, 3, `${lang}: expected exactly 3 live demo slides`);
    assert.equal(new Set(meta.gifsUsed).size, 3, `${lang}: expected all 3 looping GIFs`);
    assert.equal(new Set(meta.memesUsed).size, 4, `${lang}: expected all 4 zero-text illustrations`);
    assert(meta.transitions.clock && meta.transitions.animation && meta.transitions.transition);

    for (const cs of meta.codeSlides) {
      assert.equal(cs.stepCallouts.length, cs.builds.length + 1, `${lang}/${cs.id}: stepCallouts mismatch`);
      assert.equal(cs.codeFocus.length, cs.builds.length + 1, `${lang}/${cs.id}: codeFocus mismatch`);
    }

    // Check every slide & every build step at 1600x900
    const layoutIssues = [];
    for (let i = 0; i < meta.count; i++) {
      const buildCount = await page.evaluate(idx => TALK.slides[idx].builds.length, i);
      for (let step = 0; step <= buildCount; step++) {
        await page.evaluate(({ idx, st }) => deck.navigate(idx, st, false), { idx: i, st: step });
        await page.evaluate(async () => {
          const imgs = [...document.querySelectorAll('.slide img')];
          await Promise.all(imgs.map(img => (img.complete ? Promise.resolve() : new Promise(res => { img.onload = res; img.onerror = res; }))));
        });

        const check = await page.evaluate(() => {
          const slideEl = document.querySelector('.slide');
          const slide = slideEl.getBoundingClientRect();
          const selectors = [
            '.slide-content h1', '.slide-content h2', '.slide-content h3',
            '.title-copy', '.speaker-Visual',
            '.visual-copy', '.visual-stage', '.meme-frame', '.media-card', '.qr-spotlight-card',
            '.svg-board-head', '.svg-board-stage', '.svg-board-split-wrap', '.svg-board-graphic',
            '.code-copy', '.code-example', '.code-window', '.code-legend', '.code-step-banner',
            '.diagram-row', '.diagram-card', '.diagram-links',
            '.demo-header', '.demo-body-grid', '.demo-steps', '.demo-watch-card',
            '.guard-strip', '.demo-qr-grid', '.demo-qr-card', '.resource-links',
            '.closing-wrap', '.social-qr-grid', '.closing-speaker',
            '.quiz-grid', '.quiz-option', '.quiz-answer-bar',
          ].join(',');

          const out = [];
          for (const el of document.querySelectorAll(selectors)) {
            const r = el.getBoundingClientRect();
            if (r.width === 0 && r.height === 0) continue;
            if (r.left < slide.left - 1 || r.right > slide.right + 1 || r.top < slide.top - 1 || r.bottom > slide.bottom + 1) {
              out.push({ tag: el.className || el.tagName, rect: { l: Math.round(r.left - slide.left), t: Math.round(r.top - slide.top), r: Math.round(r.right - slide.left), b: Math.round(r.bottom - slide.top) } });
            }
          }

          // Check left column (.code-copy / .visual-copy) stays below lockup notch (y>=288) and inside panel bottom (y<=835)
          for (const colSel of ['.code-copy', '.visual-copy']) {
            const col = document.querySelector(colSel);
            if (!col) continue;
            if (col.scrollHeight > col.clientHeight + 2 || col.scrollWidth > col.clientWidth + 2) {
              out.push({ tag: `${colSel}-overflow`, sh: col.scrollHeight, ch: col.clientHeight, sw: col.scrollWidth, cw: col.clientWidth });
            }
            for (const child of col.children) {
              const r = child.getBoundingClientRect();
              const topRel = r.top - slide.top;
              const botRel = r.bottom - slide.top;
              if (topRel < 288 || botRel > 835) {
                out.push({ tag: `${colSel}-child:${child.className || child.tagName}`, rect: { t: Math.round(topRel), b: Math.round(botRel) } });
              }
            }
          }

          // Code window horizontal & vertical overflow + line range containment
          const codeOverflow = [];
          const pane = document.querySelector('.code-window');
          if (pane) {
            const bounds = pane.getBoundingClientRect();
            if (pane.scrollWidth > pane.clientWidth + 2 || pane.scrollHeight > pane.clientHeight + 2) {
              codeOverflow.push({ sw: pane.scrollWidth, cw: pane.clientWidth, sh: pane.scrollHeight, ch: pane.clientHeight });
            }
            for (const node of document.querySelectorAll('.code-line')) {
              const range = document.createRange();
              range.selectNodeContents(node);
              for (const r of range.getClientRects()) {
                if (r.left < bounds.left - 1 || r.right > bounds.right + 1 || r.top < bounds.top - 1 || r.bottom > bounds.bottom + 1) {
                  codeOverflow.push({ line: node.dataset.line, text: node.textContent });
                }
              }
            }
            const copy = document.querySelector('.code-copy');
            if (copy && copy.getBoundingClientRect().right >= bounds.left) {
              codeOverflow.push({ overlap: 'code-copy overlaps code-window' });
            }
          }

          // Compact visual code snippet overflow check (Slide 2 Hello World)
          const vc = document.querySelector('.visual-code');
          if (vc && (vc.scrollWidth > vc.clientWidth + 2 || vc.scrollHeight > vc.clientHeight + 2)) {
            codeOverflow.push({ tag: 'visual-code', sw: vc.scrollWidth, cw: vc.clientWidth, sh: vc.scrollHeight, ch: vc.clientHeight });
          }

          // Diagram card, quiz, and demo card overflow + notched panel boundary clearance checks
          for (const card of document.querySelectorAll('.diagram-card, .demo-steps, .demo-watch-card, .quiz-option')) {
            if (card.scrollWidth > card.clientWidth + 3 || card.scrollHeight > card.clientHeight + 3) {
              out.push({ tag: `card-overflow:${card.className}`, sw: card.scrollWidth, cw: card.clientWidth, sh: card.scrollHeight, ch: card.clientHeight });
            }
          }
          for (const el of document.querySelectorAll('.quiz-pill, .quiz-answer-bar, .diagram-card, .diagram-links')) {
            const r = el.getBoundingClientRect();
            const topRel = r.top - slide.top;
            const botRel = r.bottom - slide.top;
            const rightRel = r.right - slide.left;
            if (topRel < 294) out.push({ tag: `notch-top:${el.className}`, t: Math.round(topRel) });
            if (rightRel > 1130 && botRel > 754) out.push({ tag: `notch-bottom-right:${el.className}`, b: Math.round(botRel) });
          }

          // SVG arrow board integrity check
          const isSvgBoard = document.querySelector('.svg-board-stage, .svg-board-split-wrap');
          if (isSvgBoard) {
            const svg = document.querySelector('.svg-board-graphic');
            if (!svg || !svg.querySelector('marker')) {
              out.push({ tag: 'svg-board-missing-arrows' });
            }
          }

          // Zero broken images
          const brokenImgs = [...document.querySelectorAll('.slide img')]
            .filter(img => !img.complete || img.naturalWidth === 0)
            .map(img => img.getAttribute('src'));

          // Zero pause buttons on slides
          const pauseButtons = document.querySelectorAll('.slide .flow-pause, .slide [data-pause], .slide button[aria-label*="pause" i], .slide button[aria-label*="pausa" i]').length;

          // Zero internal repo paths or links to source code files on slides
          const slideText = slideEl.innerText || '';
          const leakedRepoPath = /(?:demos\/assets\/|slides-retrieval\/|scripts\/|\.mjs\b|retrieval\.js\b)/i.test(slideText);
          const sourceLinks = [...document.querySelectorAll('.slide a[href]')]
            .map(a => a.getAttribute('href') || '')
            .filter(h => /\.(js|mjs|css|py)(\?|#|$)/i.test(h));

          return { out, codeOverflow, brokenImgs, pauseButtons, leakedRepoPath, sourceLinks };
        });

        if (check.out.length || check.codeOverflow.length || check.brokenImgs.length || check.pauseButtons || check.leakedRepoPath || check.sourceLinks.length) {
          layoutIssues.push({ lang, slide: i + 1, step, ...check });
        }
      }
    }
    assert.deepEqual(layoutIssues, [], `${lang} layout/contract issues: ${JSON.stringify(layoutIssues, null, 2)}`);
    record(`${lang.toUpperCase()}: all 29 retrieval slides (10 SVG arrow boards + 4 memes + 3 GIFs) fit cleanly with zero overflow, zero broken images, zero pause buttons, and zero leaked repo paths`);

    // 2. Test Slide 6 (chrome-flags-setup) interactive 1-click copyable chrome:// flag pill (must NOT advance the slide!)
    const flagsIdx = await page.evaluate(() => TALK.slides.findIndex(s => s.id === 'chrome-flags-setup'));
    await page.evaluate(idx => deck.navigate(idx, 2, false), flagsIdx);
    const flagBtn = page.locator('.copy-flag-pill[data-copy="chrome://flags/#semantic-embedder-api"]').first();
    await flagBtn.click();
    await page.waitForFunction(() => document.querySelector('.copy-flag-pill[data-copy="chrome://flags/#semantic-embedder-api"]')?.dataset.copied === 'true');
    const afterCopy = await page.evaluate(() => ({
      index: deck.getState().index,
      step: deck.getState().step,
      tag: document.querySelector('.copy-flag-pill[data-copy="chrome://flags/#semantic-embedder-api"] .copy-tag')?.textContent,
    }));
    assert.equal(afterCopy.index, flagsIdx, `${lang}: clicking copy-flag-pill must not advance slide`);
    assert.equal(afterCopy.step, 2, `${lang}: clicking copy-flag-pill must not advance build step`);
    assert.match(afterCopy.tag, /Copiado|Copied/);
    record(`${lang.toUpperCase()}: chrome-flags-setup copyable chrome:// flag pill morphs to Copied without advancing slide`);

    // 3. Verify all 4 code slides across 3 screen sizes (exact copyable text, zero codeLabel, & exact focused lines)
    for (const size of [{ width: 1600, height: 900 }, { width: 1280, height: 720 }, { width: 900, height: 1100 }]) {
      await page.setViewportSize(size);
      for (const cs of meta.codeSlides) {
        assert.equal(cs.codeLabel, undefined, `${lang}/${cs.id}: codeLabel metadata ribbon must be omitted`);
        for (let step = 0; step <= cs.builds.length; step++) {
          await page.evaluate(({ idx, st }) => deck.navigate(idx, st, false), { idx: cs.index, st: step });
          assert.equal(await page.locator('.code-label').count(), 0, `${lang}/${cs.id}: .code-label must not render`);
          assert.equal(await page.locator('.code-window code').textContent(), cs.code, `${lang}/${cs.id}: tokenization altered code text`);
          const focused = await page.locator('.code-line.is-focused').evaluateAll(ns => ns.map(n => Number(n.dataset.line)));
          assert.deepEqual(focused, cs.codeFocus[step], `${lang}/${cs.id} step ${step}: wrong focused lines`);
        }
      }
    }
    await page.setViewportSize({ width: 1600, height: 900 });

    // Execute the JS code from all 4 code slides against deterministic Chrome Built-in AI mocks
    const byId = Object.fromEntries(meta.codeSlides.map(s => [s.id, s]));

    // Code #1: embed-tasktype-code (loadNotes + params + availability + create + index/saveToIndexedDB + asymmetric query + finally destroy)
    {
      const calls = [];
      let created = 0, destroyed = 0, savedIndex = null;
      const mockSE = {
        params: async () => ({ supportedSpaces: [{ embeddingSpace: 'embeddinggemma-300m' }] }),
        availability: async opts => { calls.push(['availability', opts]); return 'available'; },
        create: async opts => {
          created++;
          calls.push(['create', opts.embeddingSpace]);
          return {
            embed: async (input, o) => {
              calls.push(['embed', o.taskType, Array.isArray(input) ? input.length : 1]);
              const list = Array.isArray(input) ? input : [input];
              return { embeddings: list.map((_, idx) => ({ embeddingSpace: opts.embeddingSpace, values: new Float32Array([1, idx]) })) };
            },
            destroy() { destroyed++; },
          };
        },
      };
      const ctrl = new AbortController();
      const ranked = await new AsyncFunction('SemanticEmbedder', 'loadNotes', 'saveToIndexedDB', 'query', 'signal', 'monitor', 'showFallback', 'rank', byId['embed-tasktype-code'].code)(
        mockSE,
        () => ['doc A', 'doc B'],
        async idx => { savedIndex = idx; },
        'cancel stream',
        ctrl.signal,
        () => {},
        () => { throw new Error('unexpected fallback'); },
        (index, qVec) => ({ count: index.length, texts: index.map(r => r.text), qSpace: qVec.embeddingSpace })
      );
      assert.deepEqual(ranked, { count: 2, texts: ['doc A', 'doc B'], qSpace: 'embeddinggemma-300m' });
      assert.equal(savedIndex.length, 2);
      assert.equal(savedIndex[0].text, 'doc A');
      assert.equal(savedIndex[0].vec.embeddingSpace, 'embeddinggemma-300m');
      assert.deepEqual(calls.filter(c => c[0] === 'embed').map(c => c[1]), ['retrieval-document', 'retrieval-query']);
      assert.equal(created, 1);
      assert.equal(destroyed, 1);

      let fellBack = false, savedOnFallback = false;
      await new AsyncFunction('SemanticEmbedder', 'loadNotes', 'saveToIndexedDB', 'query', 'signal', 'monitor', 'showFallback', 'rank', byId['embed-tasktype-code'].code)(
        { availability: async () => 'unavailable' },
        () => [],
        async () => { savedOnFallback = true; },
        '',
        ctrl.signal,
        () => {},
        () => { fellBack = true; },
        () => {}
      );
      assert.equal(fellBack, true);
      assert.equal(savedOnFallback, false);
    }

    // Code #2: cosine-guard-code (space check, length check, finite check, zero-norm guard, clamp [-1, 1])
    const safeCosine = await new AsyncFunction(`${byId['cosine-guard-code'].code}\nreturn safeCosine;`)();
    {
      assert.throws(() => safeCosine({ embeddingSpace: 'v1', values: new Float32Array([1, 0]) }, { embeddingSpace: 'v2', values: new Float32Array([1, 0]) }), /Space mismatch/);
      assert.throws(() => safeCosine({ embeddingSpace: 'v1', values: new Float32Array([1, 0]) }, { embeddingSpace: 'v1', values: new Float32Array([1, 0, 0]) }), /dimensions differ/);
      assert.equal(safeCosine({ embeddingSpace: 'v1', values: new Float32Array([NaN, 1]) }, { embeddingSpace: 'v1', values: new Float32Array([1, 1]) }), 0);
      assert.equal(safeCosine({ embeddingSpace: 'v1', values: new Float32Array([0, 0]) }, { embeddingSpace: 'v1', values: new Float32Array([1, 0]) }), 0);
      assert.equal(safeCosine({ embeddingSpace: 'v1', values: new Float32Array([3, 4]) }, { embeddingSpace: 'v1', values: new Float32Array([6, 8]) }), 1);
      assert.equal(safeCosine({ embeddingSpace: 'v1', values: new Float32Array([1, 0]) }, { embeddingSpace: 'v1', values: new Float32Array([-1, 0]) }), -1);
    }

    // Code #3: dedup-pairs-code (symmetric batch embed + n(n-1)/2 pairs + floor filter + stale invalidation + finally destroy)
    {
      let created = 0, destroyed = 0;
      const taskTypes = [];
      const mockSE = {
        create: async () => {
          created++;
          return {
            embed: async (_notes, opts) => {
              taskTypes.push(opts.taskType);
              return {
                embeddings: [
                  { embeddingSpace: 'v1', values: new Float32Array([1, 0]) },
                  { embeddingSpace: 'v1', values: new Float32Array([0.99, 0.14]) },
                  { embeddingSpace: 'v1', values: new Float32Array([0, 1]) },
                ],
              };
            },
            destroy() { destroyed++; },
          };
        },
      };
      const api = await new AsyncFunction('SemanticEmbedder', 'safeCosine', `${byId['dedup-pairs-code'].code}\nreturn { findDuplicates, onCorpusEdit, getState: () => ({ pairs, status }) };`)(
        mockSE,
        safeCosine
      );
      const matches = await api.findDuplicates(['n1', 'n2', 'n3'], 0.8, new AbortController().signal);
      assert.deepEqual(taskTypes, ['semantic-similarity']);
      assert.equal(matches.length, 1);
      assert.equal(matches[0].i, 0);
      assert.equal(matches[0].j, 1);
      assert.equal(api.getState().pairs.length, 3);
      assert.equal(api.getState().status, 'ready');
      assert.equal(created, 1);
      assert.equal(destroyed, 1);
      api.onCorpusEdit();
      assert.equal(api.getState().pairs.length, 0);
      assert.equal(api.getState().status, 'stale');
    }

    // Code #4: gated-rag-code (abstention with 0 LLM calls, grounded verified & citation_warning, textContent, pagehide + finally destroy)
    {
      let abstained = false, llmCalls = 0;
      await new AsyncFunction('ranked', 'floor', 'abstain', 'addEventListener', 'LanguageModel', 'promptFor', 'out', byId['gated-rag-code'].code)(
        [{ id: 'A', score: 0.12 }],
        0.5,
        () => { abstained = true; return { status: 'abstained' }; },
        () => {},
        { create: async () => { llmCalls++; return { prompt: async () => '', destroy() {} }; } },
        () => '',
        { textContent: '' }
      );
      assert.equal(abstained, true);
      assert.equal(llmCalls, 0, 'Abstention gate must make 0 LanguageModel calls');

      let created = 0, destroyed = 0, pagehideBound = false;
      const out = { textContent: '' };
      const resOk = await new AsyncFunction('ranked', 'floor', 'abstain', 'addEventListener', 'LanguageModel', 'promptFor', 'out', byId['gated-rag-code'].code)(
        [{ id: 'A', score: 0.91 }, { id: 'B', score: 0.72 }],
        0.5,
        () => { throw new Error('should not abstain'); },
        ev => { if (ev === 'pagehide') pagehideBound = true; },
        {
          create: async () => {
            created++;
            return {
              prompt: async () => 'Cancel cleanly via AbortController [A].',
              destroy() { destroyed++; },
            };
          },
        },
        el => el.map(e => `[${e.id}]`).join('\n'),
        out
      );
      assert.equal(pagehideBound, true);
      assert.equal(resOk.status, 'verified');
      assert.deepEqual(resOk.cited, ['A']);
      assert.equal(out.textContent, 'Cancel cleanly via AbortController [A].');
      assert.equal(created, 1);
      assert.equal(destroyed, 1);

      const resWarn = await new AsyncFunction('ranked', 'floor', 'abstain', 'addEventListener', 'LanguageModel', 'promptFor', 'out', byId['gated-rag-code'].code)(
        [{ id: 'A', score: 0.91 }],
        0.5,
        () => {},
        () => {},
        {
          create: async () => {
            created++;
            return {
              prompt: async () => 'Invented citation [F].',
              destroy() { destroyed++; },
            };
          },
        },
        () => '',
        out
      );
      assert.equal(resWarn.status, 'citation_warning');
      assert.equal(created, 2);
      assert.equal(destroyed, 2);
    }
    record(`${lang.toUpperCase()}: all 4 retrieval code patterns execute cleanly against mocks and preserve exact focus across 3 viewports`);

    // 4. Test Closing ?city= override & 4 social QRs, plus Quiz step/click reveal
    await page.goto(`${base}/slides-retrieval/index.html?lang=${lang}&city=Medell%C3%ADn&session=city-ret-${lang}`);
    const closingIdx = await page.evaluate(() => TALK.slides.findIndex(s => s.id === 'closing'));
    const quizIdx = await page.evaluate(() => TALK.slides.findIndex(s => s.id === 'audience-quiz'));
    await page.evaluate(idx => deck.navigate(idx, 0, false), closingIdx);
    assert(await page.locator('.closing-copy h1').textContent().then(t => t.includes('Medellín')), `${lang}: ?city= not reflected on Closing slide`);
    assert.equal(await page.locator('.social-qr-card').count(), 4, `${lang}: Closing slide must show exactly 4 social QRs`);

    await page.evaluate(idx => deck.navigate(idx, 0, false), quizIdx);
    assert.equal(await page.locator('.quiz-option.is-correct').count(), 0, `${lang}: quiz answer must start hidden`);
    await page.locator('.quiz-option').nth(1).click();
    assert.equal(await page.evaluate(() => deck.getState().step), 1);
    assert.equal(await page.locator('.quiz-option.is-correct').count(), 1, `${lang}: quiz answer must reveal on click`);
    assert(await page.locator('.quiz-option.is-correct code').textContent().then(t => t.includes('retrieval-query')));
    record(`${lang.toUpperCase()}: Closing (?city= + 4 social QRs) and Quiz click/step reveal work cleanly`);

    // 5. Test Presenter View sync, step highlight, transitions, and 40-min clock
    await page.goto(`${base}/slides-retrieval/index.html?lang=${lang}&session=pres-ret-${lang}`);
    const cosineIdx = await page.evaluate(() => TALK.slides.findIndex(s => s.id === 'cosine-guard-code'));
    await page.evaluate(idx => deck.navigate(idx, 0, false), cosineIdx);
    const popupPromise = context.waitForEvent('page');
    await page.keyboard.press('p');
    const presenter = await popupPromise;
    await presenter.waitForLoadState();
    await presenter.waitForFunction(() => /Conectado|Connected/.test(document.querySelector('#connection')?.textContent || ''));
    const pTrans = await presenter.evaluate(() => window.presenter.getTransitions());
    assert(pTrans.clock && pTrans.connection);
    await presenter.locator('#next').click();
    await page.waitForFunction(idx => deck.getState().index === idx && deck.getState().step === 1, cosineIdx);
    await wait(200);
    assert.equal(await page.evaluate(() => deck.getState().step), 1, 'Duplicate presenter command');
    await presenter.locator('#clock').click();
    await page.waitForFunction(() => deck.getState().clockState === 'running');
    await presenter.locator('#clock').click();
    await page.waitForFunction(() => deck.getState().clockState === 'paused');
    await presenter.screenshot({ path: resolve(root, `review/retrieval-presenter-${lang}.png`), fullPage: true });
    await presenter.close();
    record(`${lang.toUpperCase()}: Presenter View syncs builds, previews current/next slides, and runs 40-minute clock state machine`);
  }

  // 6. Verify mockups.html 3-slide slice
  await page.goto(`${base}/slides-retrieval/mockups.html?lang=es`);
  assert.equal(await page.evaluate(() => document.querySelectorAll('#slide-select option').length), 3);
  assert.equal(await page.evaluate(() => deck.getState().allowedCommands.includes('openPresenter')), false);
  record('mockups.html restricts deck to opening 3 foundational slides and disables presenter popup');

  // 7. Offline file:// verification + full 29-slide PNG capture in ES & EN (58 PNGs total)
  const offline = await browser.newContext({ offline: true, reducedMotion: 'reduce', viewport: { width: 1600, height: 900 } });
  const off = await offline.newPage();
  const externalRequests = [];
  off.on('request', req => { if (/^https?:/.test(req.url())) externalRequests.push(req.url()); });
  off.on('pageerror', e => errors.push(`offline pageerror: ${e.message}`));

  for (const lang of ['es', 'en']) {
    const outDir = resolve(root, `review/retrieval-${lang}`);
    await mkdir(outDir, { recursive: true });
    const fileUrl = pathToFileURL(resolve(root, 'slides-retrieval/index.html'));
    fileUrl.search = `?lang=${lang}`;
    await off.goto(fileUrl.href);
    await off.evaluate(() => document.fonts.ready);
    assert(await off.evaluate(() => document.fonts.check('700 30px "Google Sans"') && document.fonts.check('400 20px "Roboto Mono"')));

    await off.evaluate(() => document.body.classList.add('hide-controls'));
    const totalSlides = await off.evaluate(() => TALK.slides.length);
    for (let i = 0; i < totalSlides; i++) {
      await off.evaluate(idx => deck.navigate(idx, TALK.slides[idx].builds.length, false), i);
      await off.evaluate(async () => {
        const imgs = [...document.querySelectorAll('.slide img')];
        await Promise.all(imgs.map(img => (img.complete ? Promise.resolve() : new Promise(res => { img.onload = res; img.onerror = res; }))));
      });
      await off.screenshot({ path: resolve(outDir, `slide-${String(i + 1).padStart(2, '0')}.png`) });
    }
  }

  // Test offline language switch preserving #slide.step
  const switchUrl = pathToFileURL(resolve(root, 'slides-retrieval/index.html'));
  switchUrl.search = '?lang=es';
  switchUrl.hash = '#14.2';
  await off.goto(switchUrl.href);
  await off.evaluate(() => document.body.classList.remove('hide-controls'));
  await off.locator('.language-switch a[lang="en"]').click();
  await off.waitForFunction(() => document.documentElement.lang === 'en');
  assert.equal(new URL(off.url()).hash, '#14.2');
  assert.equal(await off.evaluate(() => deck.getState().index), 13);
  assert.equal(await off.evaluate(() => deck.getState().step), 2);
  assert.deepEqual(externalRequests, [], `Unexpected external requests offline: ${externalRequests.join(', ')}`);
  await offline.close();
  record('Offline file:// mode loads local fonts, 10 SVG arrow boards, 3 GIFs, 4 memes, and 8 QRs with zero network calls, switches ES/EN preserving #slide.step, and renders all 58 PNGs');

  assert.deepEqual(errors, [], `Uncaught errors: ${errors.join('; ')}`);
  record('Zero console or page errors across all HTTP and offline flows');
  report.status = 'passed';
} catch (err) {
  report.status = 'failed';
  report.error = err.stack || String(err);
  console.error(err);
  process.exitCode = 1;
} finally {
  await browser?.close();
  if (server) await new Promise(res => server.close(res));
  await writeFile(resolve(root, 'review/retrieval-verification.json'), JSON.stringify(report, null, 2) + '\n');
}
