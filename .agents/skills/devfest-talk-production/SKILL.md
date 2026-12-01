---
name: devfest-talk-production
description: >-
  End-to-end production runbook for creating or upgrading a complete bilingual
  DevFest technical talk suite in this repository: live Chrome API verification,
  multi-project Google Stitch demo designs with microinteractions, upgraded
  Playwright-verified demos, a foundations-first 20-slide offline deck with
  silent HTML/GIF animations, zero-text memes, OpenCV-verified SVG QRs,
  teleprompter, Auditor Prompt gift, YouTube launch kit, and clarity blog series
  for Hygraph. Use whenever the user asks to produce, replicate, or polish any
  of the repo's topic talks (lifecycle, retrieval, performance, recipes,
  languages, decisions, or new web AI topics), with or without /swarm.
---

# DevFest Technical Talk Production Runbook

Follow this 7-stage pipeline to take any topic in `content-data.js` from research
and baseline demos to a complete, verified multi-channel talk suite with zero
regressions. Read [pitfalls-and-checklists.md](./references/pitfalls-and-checklists.md)
for the complete anti-failure table, exact CLI verification commands, and topic
inventory.

## Swarm Coordination Rule (When Running Under `/swarm`)

Swarm workers do **not** have `StitchMCP` or the `image-generator` subagent
exposed. To prevent stalls:
- Keep technical code, writing, animation, and QA work in disjoint swarm workers
  (zero overlapping file ownership).
- Have the coordinator run `StitchMCP` calls via a dedicated `define_subagent`
  (`EnableMCPTools: true`, `EnableWriteTools: true`) using `stitch-designer`'s
  brief, and run `image-generator` subagents directly in parallel for zero-text
  memes, YouTube thumbnails, and blog covers, handing output paths to workers
  for visual verification (`read_file`).

## Stage 1 — Live API Verification & Foundations-First Blueprint

1. Read `content-data.js`, `demos/assets/<topic>.js`, `demos/assets/lab.js`,
   `research/topic-review.md`, `scripts/advocu-autofill.js`, `scripts/verify.mjs`,
   and `scripts/verify-languages.mjs`.
2. Verify current Chrome API contracts, options, events, and flags against live
   `developer.chrome.com` docs and Chromium `about_flags.cc` / IDL behavior
   (never reuse pre-148 retired flags or assume `monitor(m)` behaves linearly).
3. Write `output/<topic>-research/contract-brief.md` documenting:
   - Exact verified API signatures, required options, flags, and diagnostics.
   - Exact DOM IDs, FSM IDs, and `verify.mjs` / `verify-languages.mjs` invariants
     that must not break.
   - A **Foundations-First 20-slide (`30.0 min` exact)** blueprint:
     - **Act 1 (S1–S4):** Speaker intro, Cloud vs. Local mental model + 3-line
       Hello World, how browser model download/shared cache works, and interactive
       Chrome Flags & Docs setup slide.
     - **Acts 2–4 (S5–S16):** Core patterns, 4 executable code slides, 2–3
       looping silent animations, and 3 live demos with scannable QRs.
     - **Act 5 (S17–S20):** Production checklist + demo QRs + docs, Slide 18
       Audience Gift Auditor Prompt QR, Slide 19 Social QRs (`?city=`), Slide 20
       Prize Quiz.

## Stage 2 — Multi-Project Google Stitch Designs & Microinteraction Spec

1. Create `output/stitch-demos-<topic>/design-brief.md` giving each of the 3
   demos a **radically distinct visual identity** (different color mode, palette,
   typography, and spatial metaphor) plus a collapsible **Chrome Flags & Docs
   Setup Drawer**, per-API progress/status feedback, and a microinteraction
   token table (`prefers-reduced-motion` safe).
2. Generate 1 independent Stitch project + Design System per demo via `StitchMCP`
   (preserving all prior Stitch projects untouched), downloading PNG + HTML into
   `output/stitch-demos-<topic>/<demoId>/`.
3. Visually inspect **every** downloaded PNG via `read_file` against C1–C6
   (differentiation, exact API contracts, state clarity, didactic value,
   projector legibility, Spanish chrome with English API names). Apply at most
   1 repair pass if needed; if `edit_screens` returns `DomOperationEvent`
   without refreshing downloadable files, materialize a clean replacement with
   `generate_screen_from_text`.
4. Record all IDs, paths, and audit notes in `output/stitch-demos-<topic>/manifest.json`.

## Stage 3 — Silent Animations, GIFs & Zero-Text Illustrations

1. Build 2–3 self-contained 16:9 silent HTML/SVG animations under
   `slides-<topic>/animations/` inheriting `slides/theme.css` tokens (4 causal
   beats, 1–2 word micro-labels only, zero sentences, zero pause button).
   Always include a foundational *"how it works"* explainer animation for Act 1.
2. Audit every beat in headless Chrome/Playwright (`D1` label length, `D2` zero
   clipping, `D3` zero overlap, `D4` zero console errors), inspect beat PNGs
   via `read_file`, assemble optimized looping GIFs (`< 5 MB`, `1280×720`,
   `loop=0`) into `output/animations/<slug>/` AND copy them into
   `slides-<topic>/assets/<topic>/`.
3. Generate 4–5 **strictly zero-text** editorial comic illustrations (4:3 JPEG,
   DevFest ink/pastel style) into `slides-<topic>/assets/<topic>/` and inspect
   every image via `read_file` to guarantee zero garbled text.

## Stage 4 — Demos Engineering, Hardening & Microinteractions

1. Upgrade `demos/assets/<topic>.js` and append cleanly scoped rules in
   `demos/assets/lab.css` matching the 3 Stitch visual systems and microinteraction
   tokens without altering styles or behavior of other topics.
2. Preserve all `verify.mjs` / `verify-languages.mjs` invariants, zero auto-create
   on load, `window.__created === window.__destroyed`, `Lab.createMachine()`
   explicit state tables, synchronous user-gesture `create()`, 3-phase
   `downloadprogress` handling, and Chrome Flags & Docs Setup Drawers.
3. Update `content-data.js` (target topic only), `index.html` (link new deck),
   `locales/es.json`, and run:
   ```powershell
   $env:PYTHONUTF8=1; python scripts/build-locales.py; python scripts/build-pages.py
   ```
4. Sync `demos/README.md`, `demos/assets/README.md`, `README.md`, and `README.es.md`.

## Stage 5 — Audience Gift: Universal Auditor Prompt

1. Follow `claude-prompt-architect` methodology to write under
   `output/<topic>-auditor/`:
   - `<topic>-auditor-prompt-architecture.md` (XML System + User Prompt,
     deterministic Node.js validator, 6 evals, Decision Log).
   - `GIST-READY-<topic>-auditor.md` (Spanish-primary copy-paste Gist gift for
     Slide 18 QR).
   - `sample-audit-report.md` (real read-only audit proving the prompt and
     running the deterministic Node.js validator to 100% pass).

## Stage 6 — Foundations-First 20-Slide Deck, QRs & Teleprompter

1. Build self-contained `slides-<topic>/` (cloned from `slides-lifecycle/`'s
   explicit FSM + View Transitions + Presenter View architecture, with its own
   `talk-en.js` / `i18n.js` so root `locales/talk.en.json` is never modified).
2. Author all 20 slides (`30.0 min` exact) with `clarity` from the first draft:
   zero `codeLabel` ribbons, zero internal file paths, zero source links, zero
   pause buttons, copyable `.copy-flag-pill` microinteractions on the setup slide,
   and all 4 code blocks executable against mocks.
3. Generate offline SVG QRs (`slides-<topic>/assets/qr/`) for the 3 live GitHub
   Pages demos, the Slide 18 Auditor Prompt, and 4 social profiles; decode-verify
   every QR with OpenCV `QRCodeDetector` / `jsQR`.
4. Write `slides-<topic>/youtube-teleprompter-script.es.md`,
   `slides-<topic>/README.md` (EGM contract), `assets/SOURCES.{md,es.md}`,
   `scripts/verify-<topic>-talk.mjs`, and `scripts/build-<topic>-contact-sheets.py`.

## Stage 7 — YouTube Kit, Bilingual `clarity` Blog Series & Final QA

1. **YouTube Launch Kit (`output/youtube-<topic>/`):** Resize 3 A/B/C thumbnails
   to exact `1280×720` PNG `< 2 MB`, write 1:1 `chapters.txt` (`00:00` → `29:30`),
   and produce `YOUTUBE-UPLOAD-KIT.md` (5 titles `≤65` chars, description, tags
   `≤500` chars, pinned comment, `Unlisted`-until-1440p checklist, LinkedIn/X
   posts).
2. **3-Part Bilingual Blog Series (`output/blog-posts/<slug>/`):** Load `clarity`,
   write `draft.md` + `draft.en.md` (zero invented anecdotes; place crisp `[TK]`
   author questions + `provenance-note.md`), run `strip_markdown.py` +
   `prose_stats.py` + 1 `edit.md` pass, convert 3 `1280×720` covers, record 3
   real Playwright live-demo GIFs (`< 5 MB`, `1280×720`, `loop=0`), and write
   Hygraph `DRAFT`-only `hygraph-mapping.json`.
3. **Final Verification Gate (all must pass 100%):**
   - `npm test` (`verify.mjs` + `verify-keyboard.mjs`)
   - `node scripts/verify-languages.mjs`
   - `node scripts/verify-slide-code.mjs`
   - `node scripts/verify-<topic>-talk.mjs`
   - `python scripts/build-<topic>-contact-sheets.py` + visual `read_file` check
   - `node scripts/verify-trustable-ai-workshop.mjs`
   - Verify `git status` shows zero unintended edits in finished sibling talks;
     commit only allowlisted release files locally and wait for explicit user
     approval before `git push` or Hygraph `Publish`.
