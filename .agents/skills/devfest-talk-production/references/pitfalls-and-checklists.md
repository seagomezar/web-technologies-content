# Pitfalls, Anti-Failure Checklist & Remaining Topics

## Remaining Repository Topics Ready for This Pipeline

| # | `topic.id` | Talk Focus | Existing 3 Baseline Demos (`demos/`) |
|---|---|---|---|
| 3 | `retrieval` | On-Device Embeddings & Grounded RAG | `meaning-compass`, `duplicate-constellation`, `evidence-window` |
| 4 | `performance` | Latency Profiling & Context Budgets | `latency-lens`, `preference-kitchen`, `context-backpack` |
| 5 | `recipes` | Task APIs vs. Prompt API & Citation Audits | `voice-remix`, `release-kitchen`, `recipe-arena` |
| 6 | `languages` | Multilingual UX: Translator, Detector & Proofreader | `bilingual-relay`, `language-radar`, `proofread-review` |
| 7 | `decisions` | Structured JSON Output & Abstention Routing | `issue-router`, `comment-airlock`, `abstention-lab` |

## Anti-Failure Table (Battle-Tested Across WebMCP & Lifecycle)

1. **Proofreader failing on download:** Always pass `{ expectedInputLanguages: ['en'] }` to both `availability()` and `create()`, avoid deprecated correction flags, and guide users to `chrome://flags/#proofreader-api` + `chrome://on-device-internals` + `≥22 GB` free disk.
2. **Stale `userActivation` (`NotAllowedError`):** Never put an extra `await api.availability()` inside a click handler right before `api.create()`; invoke `create({ ...opts, signal, monitor })` synchronously inside the click event.
3. **Frozen `0%` or resetting `downloadprogress`:** Pipe `monitor` events straight into the FSM; render Phase 0 (`0%` shimmer for 2–15 s component checks), Phase 1 (`1–89%` normalized `e.total > 0 ? e.loaded / e.total : e.loaded`), Phase 2 (`90%` pulsing unpack/load holdback), and Phase 3 (`100%` release + `availability()` re-check). Never block when `scripts/native-contracts.mjs` omits `monitor`.
4. **Stitch hallucinations:** Visually inspect every Stitch PNG/HTML with `read_file`; strip any hallucinated `window.ai`, retired flags (`#optimization-guide-on-device-model`), fake browser versions (`Canary 128`), duplicate navbars, or sticky footer overlaps before implementing. If `edit_screens` returns `DomOperationEvent` without updating downloadable files, regenerate cleanly with `generate_screen_from_text`.
5. **Audience slide clutter:** Add a Playwright regression assertion verifying `codeLabel === undefined`, `.code-label` count `=== 0`, zero `.flow-pause` buttons, and zero `demos/assets/` strings on slides.
6. **File-protocol breakage:** Always verify interactive demos over `python scripts/serve.py` (`127.0.0.1:8080` + `:8081`) or HTTPS; show a non-blocking banner if opened via `file://`, and declare explicit `allow="..."` on embedded iframes.
7. **Windows Python UTF-8:** Run Python build scripts with `$env:PYTHONUTF8=1` so `Path.read_text()`/`write_text()` never corrupt accents or emojis.
8. **GitHub Pages artifact race (`#451`):** Keep `.github/workflows/deploy-pages.yml` split into `build` and `deploy` (`needs: build`) with Node 24 actions (`checkout@v7`, `configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`).
9. **Slide 18 Auditor QR 404:** Always stage and commit `output/<topic>-auditor/GIST-READY-<topic>-auditor.md` in the release commit if Slide 18 points to GitHub `main` before a Gist URL exists.
10. **Clean release commits:** Stage allowlisted talk/demo/review/script/EGM files only; leave local drafts (`output/blog-posts/`, `output/stitch-demos*/`, `output/youtube*/`, `output/animations/`, `output/*-research/`) untracked unless explicitly requested.
11. **YouTube crisp code quality:** Upload `2560×1440 @ 60 fps` as `Unlisted` for 30–45 min until 2K/HD (VP9/AV1) finishes processing, disable automatic chapters, and add the retroactive video QR SVG to Slides 16 & 19 after publishing.
12. **Hygraph Draft safety:** Keep Hygraph open alongside `chrome://inspect/#remote-debugging`, upload assets first, save strictly as `DRAFT`, and capture `hygraph-draft-verified.png`.
