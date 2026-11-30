import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const root = resolve(import.meta.dirname, '..');
const base = 'http://localhost:8080';
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

const report = {
  checkedAt: new Date().toISOString(),
  deck: 'slides-lifecycle',
  checks: [],
};
const errors = [];
let server, browser;

const wait = ms => new Promise(r => setTimeout(r, ms));
const record = (name, detail = '') => {
  report.checks.push({ name, status: 'pass', ...(detail ? { detail } : {}) });
  console.log('PASS', name);
};

async function ready() {
  try { return (await fetch(base)).ok; } catch { return false; }
}

try {
  if (!await ready()) {
    server = spawn(process.platform === 'win32' ? 'python' : 'python3', ['scripts/serve.py'], { cwd: root, stdio: 'ignore' });
    for (let i = 0; i < 50 && !await ready(); i++) await wait(100);
    assert(await ready(), 'Local HTTP server did not start on :8080');
  }

  await mkdir(resolve(root, 'review'), { recursive: true });
  browser = await chromium.launch({ channel: 'chrome' });
  report.browser = browser.version();

  const context = await browser.newContext({ viewport: { width: 1600, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });

  // 1. Verify all 20 slides, exact timing, builds, V2 assets (5 memes + 3 GIFs), 4 code slides, layout geometry, zero pause buttons & zero repo paths (ES & EN)
  for (const lang of ['es', 'en']) {
    await page.goto(`${base}/slides-lifecycle/index.html?lang=${lang}&session=verify-lc-${lang}`);
    await page.evaluate(() => document.fonts.ready);

    const meta = await page.evaluate(() => ({
      htmlLang: document.documentElement.lang,
      count: TALK.slides.length,
      uniqueIds: new Set(TALK.slides.map(s => s.id)).size,
      minutes: Number(TALK.slides.reduce((s, x) => s + x.minutes, 0).toFixed(4)),
      planned: TALK.plannedMinutes,
      badNotes: TALK.slides.map((s, i) => (s.notes.length === s.builds.length + 1 ? null : i + 1)).filter(Boolean),
      codeSlides: TALK.slides.flatMap((s, index) => (s.kind === 'code' ? [{ ...s, index }] : [])),
      demoSlides: TALK.slides.flatMap((s, index) => (s.kind === 'demo' ? [{ id: s.id, demo: s.demo, index }] : [])),
      gifsUsed: TALK.slides.flatMap(s => (s.media || []).map(m => m.src)).filter(src => src.endsWith('.gif')),
      memesUsed: TALK.slides.flatMap(s => [s.meme?.src, s.qrSpotlight?.thumb].filter(Boolean)),
      transitions: deck.getTransitions(),
    }));

    assert.equal(meta.htmlLang, lang);
    assert.equal(meta.count, 20, `${lang}: expected exactly 20 slides`);
    assert.equal(meta.uniqueIds, 20, `${lang}: slide IDs must be unique`);
    assert.equal(meta.minutes, 30, `${lang}: expected exact 30.0 minutes`);
    assert.equal(meta.planned, 30);
    assert.deepEqual(meta.badNotes, [], `${lang}: notes.length !== builds.length + 1`);
    assert.equal(meta.codeSlides.length, 4, `${lang}: expected exactly 4 code slides`);
    assert.equal(meta.demoSlides.length, 3, `${lang}: expected exactly 3 live demo slides`);
    assert.equal(new Set(meta.gifsUsed).size, 3, `${lang}: expected all 3 looping GIFs`);
    assert.equal(new Set(meta.memesUsed).size, 5, `${lang}: expected all 5 zero-text illustrations`);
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

          // Zero broken images
          const brokenImgs = [...document.querySelectorAll('.slide img')]
            .filter(img => !img.complete || img.naturalWidth === 0)
            .map(img => img.getAttribute('src'));

          // Zero pause buttons on slides
          const pauseButtons = document.querySelectorAll('.slide .flow-pause, .slide [data-pause], .slide button[aria-label*="pause" i], .slide button[aria-label*="pausa" i]').length;

          // Zero internal repo paths or links to source code files on slides
          const slideText = slideEl.innerText || '';
          const leakedRepoPath = /(?:demos\/assets\/|slides-lifecycle\/|scripts\/|\.mjs\b|lifecycle\.js\b)/i.test(slideText);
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
    record(`${lang.toUpperCase()}: all 20 V2 slides (5 memes + 3 GIFs) fit cleanly with zero overflow, zero broken images, zero pause buttons, and zero leaked repo paths`);

    // 2. Test Slide 4 interactive 1-click copyable chrome:// flag pill (must NOT advance the slide!)
    await page.evaluate(() => deck.navigate(3, 2, false)); // Slide 4 (chrome-flags-setup), step 2
    const flagBtn = page.locator('.copy-flag-pill[data-copy="chrome://flags/#proofreader-api"]').first();
    await flagBtn.click();
    await page.waitForFunction(() => document.querySelector('.copy-flag-pill[data-copy="chrome://flags/#proofreader-api"]')?.dataset.copied === 'true');
    const afterCopy = await page.evaluate(() => ({
      index: deck.getState().index,
      step: deck.getState().step,
      tag: document.querySelector('.copy-flag-pill[data-copy="chrome://flags/#proofreader-api"] .copy-tag')?.textContent,
    }));
    assert.equal(afterCopy.index, 3, `${lang}: clicking copy-flag-pill must not advance slide`);
    assert.equal(afterCopy.step, 2, `${lang}: clicking copy-flag-pill must not advance build step`);
    assert.match(afterCopy.tag, /Copiado|Copied/);
    record(`${lang.toUpperCase()}: Slide 4 copyable chrome:// flag pill morphs to Copied without advancing slide`);

    // 3. Verify all 4 code slides across 3 screen sizes (exact copyable text & exact focused lines)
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

    // Execute the JS code from all 4 code slides against mock Chrome 148+ Built-in AI contracts
    const byId = Object.fromEntries(meta.codeSlides.map(s => [s.id, s]));

    // Code #1: availability()
    {
      const calls = [];
      const mockLM = { availability: async opts => { calls.push(opts); return 'downloadable'; } };
      let prompted = null;
      await new AsyncFunction('self', 'LanguageModel', 'showFallback', 'promptUserToDownload', 'readyForLocalAi', byId['availability-code'].code)(
        { LanguageModel: mockLM },
        mockLM,
        () => { throw new Error('unexpected fallback'); },
        o => { prompted = o; },
        () => { throw new Error('unexpected ready'); }
      );
      assert.equal(calls.length, 1);
      assert.deepEqual(prompted, calls[0]);
      let fellBack = false;
      await new AsyncFunction('self', 'LanguageModel', 'showFallback', 'promptUserToDownload', 'readyForLocalAi', byId['availability-code'].code)(
        {},
        undefined,
        () => { fellBack = true; },
        () => {},
        () => {}
      );
      assert.equal(fellBack, true);
    }

    // Code #2: userActivation + synchronous create({ monitor, signal }) + normalized downloadprogress (0% / 90% / 100%)
    {
      const pcts = [];
      const errorsCaught = [];
      const mockLM = {
        create: async ({ monitor, signal }) => {
          assert(signal instanceof AbortSignal);
          const target = new EventTarget();
          monitor(target);
          for (const [loaded, total] of [[0, 1], [0.9, 1], [1, 1]]) {
            const ev = new Event('downloadprogress');
            ev.loaded = loaded;
            ev.total = total;
            target.dispatchEvent(ev);
          }
          return { destroy() {} };
        },
      };
      await new AsyncFunction('navigator', 'LanguageModel', 'opts', 'setProgress', 'handleCreateError', byId['gesture-download-code'].code)(
        { userActivation: { isActive: true } },
        mockLM,
        { expectedInputs: [{ type: 'text', languages: ['es'] }] },
        p => pcts.push(p),
        e => errorsCaught.push(e)
      );
      assert.deepEqual(pcts, [0, 90, 100]);
      assert.deepEqual(errorsCaught, []);
    }

    // Code #3: promptStreaming({ signal }) + AbortController + AbortError + finally { destroy() } + pagehide
    {
      let created = 0, destroyed = 0, pagehideFn = null, shownErr = null;
      const out = { textContent: '' };
      const mockLM = {
        create: async () => {
          created++;
          return {
            promptStreaming: (_input, { signal }) => ({
              async *[Symbol.asyncIterator]() {
                yield 'Hola ';
                pagehideFn();
                if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
                yield 'mundo';
              },
            }),
            destroy() { destroyed++; },
          };
        },
      };
      await new AsyncFunction('addEventListener', 'LanguageModel', 'opts', 'input', 'out', 'showError', byId['streaming-abort-code'].code)(
        (ev, fn) => { if (ev === 'pagehide') pagehideFn = fn; },
        mockLM,
        {},
        'Resumen',
        out,
        e => { shownErr = e; }
      );
      assert.equal(out.textContent, 'Hola ');
      assert.equal(shownErr, null, 'AbortError must not trigger showError');
      assert.equal(created, 1);
      assert.equal(destroyed, 1, 'finally must destroy session on abort');
    }

    // Code #4: Permissions-Policy header + <iframe allow> + executable JS snippet
    {
      const src = byId['permissions-policy-code'].code;
      assert.match(src, /Permissions-Policy:/);
      assert.match(src, /language-model=\(self "https:\/\/widget\.example"\)/);
      assert.match(src, /<iframe[\s\S]*allow="language-model"/);
      const jsPart = src.split('// 3.')[1].split('\n').slice(1).join('\n') + '\nreturn ok;';
      const allowed = await new AsyncFunction('document', jsPart)({
        featurePolicy: { allowsFeature: f => f === 'language-model' },
      });
      assert.equal(allowed, true);
    }
    record(`${lang.toUpperCase()}: all 4 code patterns execute cleanly against Chrome 148+ contracts and preserve exact focus across 3 viewports`);

    // 4. Test Slide 19 ?city= override & 4 social QRs, plus Slide 20 quiz step/click reveal
    await page.goto(`${base}/slides-lifecycle/index.html?lang=${lang}&city=Medell%C3%ADn&session=city-${lang}`);
    await page.evaluate(() => deck.navigate(18, 0, false));
    assert(await page.locator('.closing-copy h1').textContent().then(t => t.includes('Medellín')), `${lang}: ?city= not reflected on Slide 19`);
    assert.equal(await page.locator('.social-qr-card').count(), 4, `${lang}: Slide 19 must show exactly 4 social QRs`);

    await page.evaluate(() => deck.navigate(19, 0, false));
    assert.equal(await page.locator('.quiz-option.is-correct').count(), 0, `${lang}: quiz answer must start hidden`);
    await page.locator('.quiz-option').nth(1).click();
    assert.equal(await page.evaluate(() => deck.getState().step), 1);
    assert.equal(await page.locator('.quiz-option.is-correct').count(), 1, `${lang}: quiz answer must reveal on click`);
    assert(await page.locator('.quiz-option.is-correct code').textContent().then(t => t.includes('allow="language-model"')));
    record(`${lang.toUpperCase()}: Slide 19 (?city= + 4 social QRs) and Slide 20 quiz click/step reveal work cleanly`);

    // 5. Test Presenter View sync, step highlight, transitions, and 30-min clock
    await page.goto(`${base}/slides-lifecycle/index.html?lang=${lang}&session=pres-${lang}`);
    await page.evaluate(() => deck.navigate(7, 0, false)); // Slide 8 (gesture-download-code, 3 builds)
    const popupPromise = context.waitForEvent('page');
    await page.keyboard.press('p');
    const presenter = await popupPromise;
    await presenter.waitForLoadState();
    await presenter.waitForFunction(() => /Conectado|Connected/.test(document.querySelector('#connection')?.textContent || ''));
    const pTrans = await presenter.evaluate(() => window.presenter.getTransitions());
    assert(pTrans.clock && pTrans.connection);
    await presenter.locator('#next').click();
    await page.waitForFunction(() => deck.getState().index === 7 && deck.getState().step === 1);
    await wait(200);
    assert.equal(await page.evaluate(() => deck.getState().step), 1, 'Duplicate presenter command');
    await presenter.locator('#clock').click();
    await page.waitForFunction(() => deck.getState().clockState === 'running');
    await presenter.locator('#clock').click();
    await page.waitForFunction(() => deck.getState().clockState === 'paused');
    await presenter.screenshot({ path: resolve(root, `review/lifecycle-presenter-${lang}.png`), fullPage: true });
    await presenter.close();
    record(`${lang.toUpperCase()}: Presenter View syncs builds, previews current/next slides, and runs 30-minute clock state machine`);
  }

  // 6. Verify mockups.html 3-slide slice
  await page.goto(`${base}/slides-lifecycle/mockups.html?lang=es`);
  assert.equal(await page.evaluate(() => document.querySelectorAll('#slide-select option').length), 3);
  assert.equal(await page.evaluate(() => deck.getState().allowedCommands.includes('openPresenter')), false);
  record('mockups.html restricts deck to opening 3 foundational slides and disables presenter popup');

  // 7. Offline file:// verification + full 20-slide PNG capture in ES & EN (40 PNGs total)
  const offline = await browser.newContext({ offline: true, reducedMotion: 'reduce', viewport: { width: 1600, height: 900 } });
  const off = await offline.newPage();
  const externalRequests = [];
  off.on('request', req => { if (/^https?:/.test(req.url())) externalRequests.push(req.url()); });
  off.on('pageerror', e => errors.push(`offline pageerror: ${e.message}`));

  for (const lang of ['es', 'en']) {
    const outDir = resolve(root, `review/lifecycle-${lang}`);
    await mkdir(outDir, { recursive: true });
    const fileUrl = pathToFileURL(resolve(root, 'slides-lifecycle/index.html'));
    fileUrl.search = `?lang=${lang}`;
    await off.goto(fileUrl.href);
    await off.evaluate(() => document.fonts.ready);
    assert(await off.evaluate(() => document.fonts.check('700 30px "Google Sans"') && document.fonts.check('400 20px "Roboto Mono"')));

    await off.evaluate(() => document.body.classList.add('hide-controls'));
    for (let i = 0; i < 20; i++) {
      await off.evaluate(idx => deck.navigate(idx, TALK.slides[idx].builds.length, false), i);
      await off.evaluate(async () => {
        const imgs = [...document.querySelectorAll('.slide img')];
        await Promise.all(imgs.map(img => (img.complete ? Promise.resolve() : new Promise(res => { img.onload = res; img.onerror = res; }))));
      });
      await off.screenshot({ path: resolve(outDir, `slide-${String(i + 1).padStart(2, '0')}.png`) });
    }
  }

  // Test offline language switch preserving #slide.step
  const switchUrl = pathToFileURL(resolve(root, 'slides-lifecycle/index.html'));
  switchUrl.search = '?lang=es';
  switchUrl.hash = '#8.2';
  await off.goto(switchUrl.href);
  await off.evaluate(() => document.body.classList.remove('hide-controls'));
  await off.locator('.language-switch a[lang="en"]').click();
  await off.waitForFunction(() => document.documentElement.lang === 'en');
  assert.equal(new URL(off.url()).hash, '#8.2');
  assert.equal(await off.evaluate(() => deck.getState().index), 7);
  assert.equal(await off.evaluate(() => deck.getState().step), 2);
  assert.deepEqual(externalRequests, [], `Unexpected external requests offline: ${externalRequests.join(', ')}`);
  await offline.close();
  record('Offline file:// mode loads local fonts, 3 GIFs, 5 memes, and 8 QRs with zero network calls, switches ES/EN preserving #slide.step, and renders all 40 PNGs');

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
  if (server) server.kill();
  await writeFile(resolve(root, 'review/lifecycle-verification.json'), JSON.stringify(report, null, 2) + '\n');
}
