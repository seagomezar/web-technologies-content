/* Full English parity for all 20 slides of the On-Device Embeddings & Grounded RAG talk (self-contained inside slides-retrieval/). */
window.TALK_EN = {
  title: 'Zero-Server Grounded RAG: On-Device Embeddings & Evidence Thresholds',
  defaults: {
    structure: 'Practical 30-minute talk on browser-native RAG and embeddings: 20 slides and 3 live demos',
    language: 'English',
    city: 'Bogotá',
  },
  sources: [
    { title: 'Explainer: Built-in Semantic Embedder API', url: 'https://github.com/explainers-by-googlers/embedding-api' },
    { title: 'EmbeddingGemma (embeddinggemma-300m) · Google AI', url: 'https://ai.google.dev/gemma/docs/embeddinggemma' },
    { title: 'The Prompt API (LanguageModel) · Chrome 148 Stable', url: 'https://developer.chrome.com/docs/ai/prompt-api' },
    { title: 'Built-in AI APIs overview & status matrix', url: 'https://developer.chrome.com/docs/ai/built-in-apis' },
    { title: 'Get started with built-in AI · Hardware & Diagnostics', url: 'https://developer.chrome.com/docs/ai/get-started' },
    { title: 'Built-in AI APIs: Do’s and Don’ts · Chrome for Developers', url: 'https://developer.chrome.com/docs/ai/built-in-ai-dos-donts' },
    { title: 'Best practices for session management · Prompt API', url: 'https://developer.chrome.com/docs/ai/session-management' },
    { title: 'Best practices to render streamed LLM responses', url: 'https://developer.chrome.com/docs/ai/render-llm-responses' },
    { title: 'Control browser features with Permissions-Policy', url: 'https://developer.chrome.com/docs/privacy-security/permissions-policy' },
    { title: 'W3C WebML Prompt API Spec & Explainer', url: 'https://github.com/webmachinelearning/prompt-api' },
    { title: '@types/dom-chromium-ai · DefinitelyTyped', url: 'https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/dom-chromium-ai' },
  ],
  slides: [
    {
      id: 'opening',
      title: 'Zero-Server Grounded RAG:<br>search by meaning,<br>answer with evidence.',
      subtitle: 'What if semantic search and hallucination gates needed no backend?<br>From zero to SemanticEmbedder, cosine guards, and abstention thresholds.',
      speaker: 'Sebastián Gómez · Google Developer Expert (Web Technologies)',
      notes: [
        'Hi, I am Sebastián Gómez, Google Developer Expert in Web Technologies. Let me open with a direct question: what if you want semantic search and RAG over private user notes without running a vector database or sending a single paragraph off the device?\n\nIf this is your first look at SemanticEmbedder or browser-native RAG, we start from zero: what an on-device embedding is, how Chrome caches EmbeddingGemma once across sites, and which flags apply today.\n\nThen we move to production with four executable code patterns, three live demos, a closing Auditor Prompt gift, and a prize quiz.',
      ],
      builds: [],
    },
    {
      id: 'cloud-vs-local-embeddings',
      eyebrow: 'Act 1 · Foundations from zero',
      title: 'What is an on-device<br>browser embedding?',
      subtitle: 'A vector of numbers capturing intent, without leaving the tab.',
      meme: {
        alt: 'Split scene: on the left a gray cloud filled with locked filing cabinets, tangled cables, coins, and an hourglass; on the right a laptop showing a browser window with a glowing green crystal vector network protected by a shield',
        leftLabel: 'Cloud Vector DB',
        rightLabel: 'SemanticEmbedder (Chrome)',
        bottom: 'Text never leaves the device: zero API keys, zero monthly bill, 100% offline.',
      },
      points: [
        {
          title: 'Meaning as coordinates',
          body: 'Instead of shipping documents to an external vector database, SemanticEmbedder returns a private Float32Array locally.',
        },
      ],
      snippet: {
        label: '3-line Hello World · SemanticEmbedder',
      },
      builds: ['Cloud vs. browser', '3-line Hello World'],
      notes: [
        'Start from first principles. With cloud semantic search or RAG, every document and query travels over the network to a third-party endpoint, incurring latency, token costs, and vector DB hosting.',
        'An embedding is a vector of floats — a Float32Array in JavaScript — that maps meaning into coordinates: related ideas land close together even when wording differs. With Chrome Built-in AI, that math runs right on the device.',
        'Look at the three-line Hello World: check availability(), call create(), and call embed(text, { taskType }). The rest of this talk is about turning those three lines into production code that will not silently misrank or hallucinate.',
      ],
    },
    {
      id: 'embeddings-how-it-works',
      eyebrow: 'Act 1 · Under the hood',
      title: 'How Chrome turns text<br>into shared vectors.',
      subtitle: 'Your app ships ~2 KB of JS; Chrome caches embeddinggemma-300m once.',
      media: [
        {
          badge: '2 KB JS → 1× Shared Cache → Float32Array → Cosine 0.91 vs 0.08',
          alt: 'Four-beat animation: your site serves 2 KB of JS while Chrome downloads embeddinggemma-300m once into a shared cache, converts sentences into Float32Array vectors, and compares cosine proximity 0.91 vs 0.08 with 0 KB sent to any server',
          caption: 'One browser-managed download shared across origins — 0 KB sent over the network.',
        },
      ],
      points: [
        {
          title: 'No 300 MB bundle on your CDN',
          body: 'Chrome manages embeddinggemma-300m in a shared cache across origins; your site still ships tiny JavaScript.',
        },
        {
          title: '2048-token window & 4-step lifecycle',
          body: 'Pre-chunk long documents before calling embed(), and always follow availability() → create() → embed() → destroy().',
        },
      ],
      builds: ['Chrome shared cache', 'Chunking and 4-step lifecycle'],
      notes: [
        'The first question every web developer asks is bundle size: do I have to serve 300 megabytes from my CDN? No. Your app still ships just a couple of kilobytes of JavaScript.',
        'As the animation shows, Chrome downloads and updates embeddinggemma-300m once and shares it across origins. Two paraphrases land close together — around 0.91 cosine similarity — while unrelated text stays near 0.08, with zero bytes sent to a server.',
        'Two rules from day one: the model has a 2048-token input limit, so your app splits long documents into passages before embed(), and every session follows availability(), create(), embed(), and destroy().',
      ],
    },
    {
      id: 'chrome-flags-setup',
      title: 'Chrome flags, permissions & diagnostics.',
      subtitle: 'What ships with zero flags on desktop today and what to copy for SemanticEmbedder:',
      diagram: [
        {
          title: '1. Stable · 0 flags',
          body: 'Local generation ready on desktop (HTTPS or localhost):',
          items: [
            { label: 'LanguageModel (Prompt API)', value: 'Chrome 148+ Web · 0 flags' },
            { label: 'Desktop languages', value: 'en, es, ja, de, fr (Chrome 149+)' },
            { label: 'Hardware floor', value: '≥22 GB disk · >4 GB VRAM or 16 GB RAM' },
          ],
        },
        {
          title: '2. SemanticEmbedder Trial',
          body: 'Developer Trial on Canary 153.0.7979.0+ & iframe policy:',
          items: [
            { label: 'Enable embeddings API', value: 'chrome://flags/#semantic-embedder-api' },
            { label: 'On-device model', value: 'embeddinggemma-300m (2048 tokens)' },
            { label: 'Permissions-Policy tokens', value: 'semantic-embedder · language-model' },
          ],
        },
        {
          title: '3. Official diagnostics',
          body: 'Inspect eligibility, on-disk weights, and TypeScript types:',
          items: [
            { label: 'Broker State & model size', value: 'chrome://on-device-internals' },
            { label: 'Optimization Guide On Device', value: 'chrome://components' },
            { label: 'DevTools + TS types', value: 'Web AI Studio · @types/dom-chromium-ai' },
          ],
        },
      ],
      linksLabel: 'Official docs:',
      links: [
        { label: 'Embedding API', href: 'https://github.com/explainers-by-googlers/embedding-api' },
        { label: 'EmbeddingGemma', href: 'https://ai.google.dev/gemma/docs/embeddinggemma' },
        { label: 'Prompt API', href: 'https://developer.chrome.com/docs/ai/prompt-api' },
        { label: 'Do’s & Don’ts', href: 'https://developer.chrome.com/docs/ai/built-in-ai-dos-donts' },
        { label: 'Get Started', href: 'https://developer.chrome.com/docs/ai/get-started' },
      ],
      builds: ['SemanticEmbedder flag & policy', 'Chrome diagnostics'],
      notes: [
        'Before writing production code, let us check Chrome setup. LanguageModel — the generation side of our RAG pipeline — is web-stable since Chrome 148 with zero flags, and Chrome 149 supports five desktop languages. Hardware requires desktop with at least 22 GB free disk and either >4 GB VRAM or 16 GB RAM.',
        'SemanticEmbedder is currently a Developer Trial in Chrome Canary 153.0.7979.0+: click the pill to copy chrome://flags/#semantic-embedder-api. It runs embeddinggemma-300m with a 2048-token window, and cross-origin RAG iframes must delegate both semantic-embedder and language-model.',
        'Whenever something returns unavailable, inspect chrome://on-device-internals under Broker State, check chrome://components, and lean on Web AI Studio plus @types/dom-chromium-ai.',
      ],
    },
    {
      id: 'lexical-vs-semantic-trap',
      eyebrow: 'Act 2 · Semantic search',
      title: 'Why exact keyword<br>search misses meaning.',
      subtitle: 'Users ask in their own words, not your documentation vocabulary.',
      meme: {
        alt: 'Split panel: on the left a frustrated orange robot inspects a gray puzzle piece with a magnifying glass while a glowing golden piece sits beside it; on the right a calm developer uses a glowing teal compass linking two golden vector crystals on a map',
        leftLabel: 'Lexical word overlap',
        rightLabel: 'Semantic vectors',
        bottom: '"How to stop generation?" vs. "AbortController cancellation" → 0 shared words.',
      },
      points: [
        {
          title: 'The lexical blind spot',
          body: 'When your doc says "AbortController" and a user asks "stop a stuck response", word overlap scores near 0.00.',
        },
        {
          title: 'Ranking by intent',
          body: 'Embeddings place both phrasings in the same neighborhood and lift the exact answer to #1.',
        },
      ],
      builds: ['Lexical overlap near 0', 'Ranking by intent'],
      notes: [
        'Act 2 starts with the failure mode every client-side keyword search hits sooner or later.',
        'Your docs say "AbortController cancellation", while the user types "how do I stop a response halfway through?" They share zero nouns, so lexical overlap buries the right passage near zero.',
        'On-device embeddings compare angles in meaning space instead of matching exact tokens, lifting the right passage to position one.',
      ],
    },
    {
      id: 'tasktype-asymmetry-flow',
      eyebrow: 'Act 2 · Chromium asymmetry',
      title: 'taskType asymmetry:<br>index vs. query.',
      subtitle: 'A short question and a long answer are not embedded the same way.',
      media: [
        {
          badge: 'retrieval-document ≠ retrieval-query · semantic-similarity · embeddingSpace v1→v2',
          alt: 'Four-beat animation: Chromium prepends distinct prefixes for retrieval-document and retrieval-query in asymmetric search, uses semantic-similarity for symmetric deduplication, and shows how changing embeddingSpace from v1 to v2 rotates axes and requires re-indexing',
          caption: 'taskType always goes on embed(input, { taskType }), never on SemanticEmbedder.create().',
        },
      ],
      points: [
        {
          title: 'Real Chromium prefixes',
          body: 'retrieval-document prepends "title: none | text: "; retrieval-query prepends "task: search result | query: " so queries align with answers.',
        },
        {
          title: 'On embed(), never on create()',
          body: 'Mixing taskTypes or using semantic-similarity for search throws no error — it silently degrades ranking.',
        },
      ],
      builds: ['Asymmetric C++ prefixes', 'taskType only on embed()'],
      notes: [
        'Here is a detail that separates prototypes from dependable search: retrieval is asymmetric. A short question does not look like the paragraph that answers it.',
        'Inside Chromium, the browser prepends different task prefixes before running EmbeddingGemma: retrieval-document prepends "title: none | text: ", while retrieval-query prepends "task: search result | query: " so questions align with answers rather than similar questions.',
        'Keep this rule front and center: taskType is strictly an option on embed(), never on SemanticEmbedder.create(). Getting it wrong throws no exception, yet quietly tanks your ranking.',
      ],
    },
    {
      id: 'embed-tasktype-code',
      title: 'Pattern 1: Asymmetric<br>indexing & querying.',
      subtitle: 'Resolve embeddingSpace, probe availability, and always destroy the session.',
      builds: ['Asymmetric taskType on embed()', 'finally { emb?.destroy() }'],
      stepCallouts: [
        'Discover embeddingSpace via params?.() and probe availability(opts) before click; fall back to lexical search if unavailable.',
        'Call create({ ...opts, signal, monitor }) inside the user gesture; batch docs with retrieval-document and query with retrieval-query.',
        'Always release device memory in finally with emb?.destroy() for zero leaks.',
      ],
      codeLegend: [
        { tag: '1. params() + availability()', desc: 'Resolve embeddingSpace dynamically and degrade cleanly when unavailable.' },
        { tag: '2. Asymmetric embed()', desc: 'retrieval-document for the corpus and retrieval-query for the live query.' },
        { tag: '3. finally { destroy() }', desc: 'Release the embedder on completion or abort; never rely on GC.' },
      ],
      notes: [
        'Here is our first executable pattern. Ahead of the click, probe SemanticEmbedder.params?.() to discover the active embeddingSpace and check availability(opts) without downloading a byte. On unavailable, stay on lexical search.',
        'Inside the user click, call create({ ...opts, signal, monitor }) so userActivation stays intact and downloadprogress updates your UI. Batch-embed all documents with retrieval-document, then embed the query with retrieval-query.',
        'Finally, emb?.destroy() runs unconditionally in finally so device memory is freed immediately.',
      ],
      codeDemoTitle: 'Meaning Compass · Search',
    },
    {
      id: 'cosine-guard-code',
      title: 'Pattern 2: NaN-safe<br>cosine similarity.',
      subtitle: 'Verify embeddingSpace before multiplying and guard zero-norm vectors.',
      builds: ['Check dimensions', 'Guard non-finite floats', 'Avoid 0/0 & clamp [-1, 1]'],
      stepCallouts: [
        'Check a.embeddingSpace === b.embeddingSpace first: vectors from different models must never be compared even at equal length.',
        'Confirm both Float32Arrays are non-empty and equal length without hardcoding 256 or 768.',
        'Reject NaN or Infinity values so corrupted IndexedDB records cannot break sorting.',
        'Return 0 on zero-norm vectors (never 0/0 = NaN) and clamp floating-point drift to [-1, 1].',
      ],
      codeLegend: [
        { tag: '1. embeddingSpace', desc: 'Fail fast if vectors come from different models or checkpoints.' },
        { tag: '2. Dynamic length', desc: 'Validate x.length === y.length without assuming a fixed dimension.' },
        { tag: '3. Number.isFinite', desc: 'Stop corrupt values before they poison the ranking.' },
        { tag: '4. Zero-norm + clamp', desc: 'Prevent 0/0 → NaN and clamp float drift cleanly into [-1, 1].' },
      ],
      notes: [
        'Pattern 2 is production cosine math. The first guard is not arithmetic at all — before computing a dot product, confirm a.embeddingSpace matches b.embeddingSpace.',
        'Next, validate that both vectors are non-empty and match in length, without ever hardcoding 256 or 768.',
        'Inside the loop, verify Number.isFinite on every float; one bad entry loaded from IndexedDB would silently corrupt Array.prototype.sort.',
        'At the end, guard zero norms by returning 0 instead of 0/0 = NaN, and clamp the quotient to [-1, 1] so floating-point drift like 1.0000002 never breaks UI bars or thresholds.',
      ],
      codeDemoTitle: 'Meaning Compass · Cosine',
    },
    {
      id: 'demo-meaning-compass',
      demoTitle: 'Meaning Compass',
      title: 'Lexical vs. semantic head to head.',
      subtitle: 'Compare the lexical baseline against live SemanticEmbedder using retrieval-document and retrieval-query.',
      steps: [
        'Open the Chrome Flags & Docs drawer and run the lexical word-overlap baseline on the cancellation query.',
        'Watch the AbortController passage sink because it shares almost no exact words with the question.',
        'Click native SemanticEmbedder: observe inline progress, the jump to #1, and a 0-leak receipt.',
      ],
      watchTitle: 'What to watch live',
      watchItems: [
        'Exactly 2 embed() calls: retrieval-document batch then retrieval-query.',
        'Normalized cosine score bars and immediate rank flip over lexical search.',
        'Clean hygiene receipt after completion: created === destroyed (0 leaks).',
      ],
      builds: [],
      notes: [
        'Let us open Demo 01: Meaning Compass. At the top is the collapsible drawer with the copyable SemanticEmbedder flag and official docs.\n\nFirst I run the deterministic lexical baseline on the cancellation query: because the right note talks about AbortController instead of repeating the prompt words, it ranks near the bottom.\n\nNow I run native SemanticEmbedder: one retrieval-document batch over the six notes, one retrieval-query call for the question. The right passage jumps to #1 and the embedder closes cleanly in finally with zero leaks.',
      ],
    },
    {
      id: 'reindex-dimension-trap',
      eyebrow: 'Act 3 · Versioning & deduplication',
      title: 'Same dimension ≠<br>compatible vector space.',
      subtitle: 'Two 768-float models can have rotated axes and output pure noise.',
      meme: {
        alt: 'Two 3D coordinate cubes on a desk: in the cyan cube on the left a golden arrow hits a green bullseye; in the rotated purple cube on the right the same arrow slams into a brick wall while a surprised developer holds a glowing new model crystal',
        leftLabel: 'embeddingSpace v1 (768d)',
        rightLabel: 'embeddingSpace v2 (768d)',
        bottom: 'x.length === y.length passes with zero errors — yet your cosine now hits a brick wall.',
      },
      points: [
        {
          title: 'The quietest bug in RAG',
          body: 'When Chrome ships a new model checkpoint, vector length can stay identical while coordinate axes rotate.',
        },
        {
          title: 'Persist space & re-index',
          body: 'Store embeddingSpace beside every IndexedDB/OPFS vector and re-index the corpus on space changes or edits.',
        },
      ],
      builds: ['Rotated axes without throwing', 'Re-index on space change'],
      notes: [
        'Act 3 opens with the bug that silently breaks cached IndexedDB indexes months after launch.',
        'Two checkpoints can both output 768 floats. If your code only checks x.length === y.length, nothing throws — yet the coordinate axes rotated, so an arrow that used to hit the bullseye now slams into a brick wall.',
        'The production rule is simple: store the embeddingSpace string with every persisted vector, and whenever that space changes — or the corpus is edited — invalidate the cache and re-index.',
      ],
    },
    {
      id: 'dedup-pairs-code',
      title: 'Pattern 3: Symmetric<br>dedup & invalidation.',
      subtitle: 'Batch-embed once with semantic-similarity, filter live, and invalidate on edit.',
      builds: ['semantic-similarity batch', 'n(n−1)/2 pairs + live filter', 'Clean finally teardown'],
      stepCallouts: [
        'The moment the corpus changes, onCorpusEdit() clears pairs and marks status stale — never show stale scores.',
        'Comparing notes against notes is symmetric: use taskType: "semantic-similarity" in a single O(N) batch.',
        'Compute all n(n−1)/2 unordered pairs with safeCosine in JS and filter live on slider moves with zero extra inference.',
        'Destroy the embedder in finally before returning sorted duplicate pairs.',
      ],
      codeLegend: [
        { tag: '1. Invalidate on edit', desc: 'Adding or editing any note clears pairs and marks the matrix stale.' },
        { tag: '2. semantic-similarity', desc: 'Symmetric mode in 1 O(N) batch for near-duplicate detection.' },
        { tag: '3. n(n−1)/2 matrix', desc: 'Sort once; slider sweeps filter in memory with 0 model calls.' },
        { tag: '4. finally { destroy() }', desc: 'Ephemeral session created for the batch and freed immediately.' },
      ],
      notes: [
        'Pattern 3 shifts from asymmetric search to pairwise note deduplication. Start at onCorpusEdit(): any edit clears pairs and marks state stale so the UI never displays outdated scores.',
        'Because both inputs play the same role — note compared to note — we batch-embed once with taskType: "semantic-similarity". Four notes mean one embed() call, not sixteen.',
        'Then JavaScript computes the n(n-1)/2 unique pairs with safeCosine and sorts them descending. Moving the threshold slider filters in memory with zero model calls.',
        'And finally destroys the embedder in the exact same turn.',
      ],
      codeDemoTitle: 'Duplicate Constellation · Pairs',
    },
    {
      id: 'demo-duplicate-constellation',
      demoTitle: 'Duplicate Constellation',
      title: 'Pairwise similarity & live invalidation.',
      subtitle: 'Spot near-duplicate notes by meaning, sweep the threshold with zero re-embedding, and mutate the corpus.',
      steps: [
        'Compute the initial 6 pairs across 4 notes using SemanticEmbedder with taskType: "semantic-similarity".',
        'Sweep the threshold slider live to isolate near-duplicates without re-running inference.',
        'Add a 5th note: watch immediate invalidation ("recompute") before recomputing all 10 pairs.',
      ],
      watchTitle: 'What to watch live',
      watchItems: [
        '4 notes → 6 pairs; adding a 5th immediately invalidates scores before moving to 10 pairs.',
        'Threshold slider filters in memory with zero additional SemanticEmbedder sessions.',
        'Clean ledger after every run: created === destroyed.',
      ],
      builds: [],
      notes: [
        'Let us test this in Demo 02: Duplicate Constellation. We start with four notes — six pairs — and score them with taskType semantic-similarity.\n\nSweeping the threshold slider filters matching links live in JavaScript with zero extra model calls. Now I add a fifth note: notice the old scores clear immediately and the UI prompts to recompute before displaying the updated ten pairs. No stale cache, no leaked sessions.',
      ],
    },
    {
      id: 'hallucination-gate-trap',
      eyebrow: 'Act 4 · Threshold-gated RAG',
      title: 'When evidence is weak,<br>abstain before the LLM.',
      subtitle: 'Feeding weak chunks to LanguageModel invites confident hallucinations.',
      meme: {
        alt: 'Pink unicorn clouds on the left blocked by a glowing blue barrier shield attached to a green gauge valve; on the right three verified golden evidence cards feed into a blue prism emitting a focused golden beam',
        leftLabel: 'Ungated noise',
        rightLabel: 'Floor gate + Top-3',
        bottom: '0 passages ≥ floor → 0 LanguageModel calls, 0 hallucinations, 0 wasted GPU.',
      },
      points: [
        {
          title: 'Separate retrieval from generation',
          body: 'Show retrieved passages and exact cosine scores before drafting so users see where every claim comes from.',
        },
        {
          title: 'Abstention beats guessing',
          body: 'When no passage clears the similarity floor, keep draft disabled and abstain with zero LLM work.',
        },
      ],
      builds: ['Show evidence first', 'Deterministic abstention'],
      notes: [
        'Act 4 connects on-device embeddings with LanguageModel to run complete grounded RAG inside the browser.',
        'The classic RAG failure is feeding the top-3 passages into an LLM even when nothing matched. Hand a compact on-device model noise scoring 0.05 and it will fill the gap with a confident hallucination.',
        'The fix is a deterministic gate ahead of LanguageModel: inspect retrieval separately, show exact scores, and if zero passages clear the floor, abstain. Zero LLM calls, zero hallucinations, zero wasted GPU.',
      ],
    },
    {
      id: 'threshold-gated-rag-flow',
      eyebrow: 'Act 4 · Complete on-device pipeline',
      title: 'Threshold-gated RAG<br>& citation audit.',
      subtitle: 'Retrieve, gate, draft from Top-3 only, and audit [A]–[F] citations.',
      media: [
        {
          badge: 'Cosine vs floor → 0 hits ABSTAIN · ≥ floor Top-3 → [A]–[F] Audit + 2× destroy()',
          alt: 'Four-beat animation: scores passages A to F against the floor; below floor locks LanguageModel with ABSTAIN and 0 LLM calls; at or above floor sends only Top 3 A, B, C to LanguageModel and runs an A to F citation check with textContent and dual destroy',
          caption: 'Checking [B] proves source-ID traceability — not logical entailment; keep passages visible.',
        },
      ],
      points: [
        {
          title: 'Deterministic citation audit',
          body: 'Extract every [A]–[F] marker from the output: out-of-window IDs or missing citations trigger citation_warning.',
        },
        {
          title: 'Traceability ≠ factual proof',
          body: 'Seeing [B] confirms which passage was in context, not logical truth — always display sources beside the draft.',
        },
      ],
      builds: ['verified vs citation_warning', 'Epistemic honesty'],
      notes: [
        'Here is the end-to-end on-device RAG pipeline. SemanticEmbedder scores passages A through F against your floor. If nothing clears the gate, LanguageModel stays locked: ABSTAIN and zero generation calls.',
        'When at least one passage qualifies, only the Top-3 labeled [A], [B], [C] reach LanguageModel. A deterministic post-check then scans all [A]–[F] citations, raising citation_warning if the model invents an ID outside the window or omits citations.',
        'One crucial epistemic boundary: validating [B] verifies source-ID traceability, not factual truth or logical entailment. Keep the retrieved passages visible right beside the draft for fast human review.',
      ],
    },
    {
      id: 'gated-rag-code',
      title: 'Pattern 4: Abstention<br>gate, citations &<br>dual cleanup.',
      subtitle: 'Abstain on 0 hits, audit [A]–[F], render with textContent, and destroy both sessions.',
      builds: ['AbortController + pagehide', '[A]–[F] audit + textContent', 'finally { session?.destroy() }'],
      stepCallouts: [
        'Filter the Top-3 at or above floor; if eligible is empty, call abstain() without creating a LanguageModel session.',
        'Wire AbortController and pagehide to LanguageModel.create() and prompt() so navigation or query edits abort cleanly.',
        'Audit [A]–[F] citations against eligible IDs and render safely with out.textContent (never unsanitized innerHTML).',
        'Destroy LanguageModel in its own finally: local RAG runs two separate sessions (embedder + LLM) and both must close.',
      ],
      codeLegend: [
        { tag: '1. Floor gate', desc: '0 eligible passages → abstain() with 0 LanguageModel calls.' },
        { tag: '2. Abort + pagehide', desc: 'One signal aborts create() and prompt() while preserving BFCache.' },
        { tag: '3. Citations + textContent', desc: 'Flag out-of-window IDs and eliminate XSS on output.' },
        { tag: '4. Dual destroy()', desc: 'embedder.destroy() and session.destroy() in separate finally blocks.' },
      ],
      notes: [
        'Pattern 4 wraps the generation side of local RAG. The first two lines are your brake pedal: take at most three passages meeting floor, and if none qualify, return abstain() before touching LanguageModel.',
        'Only with real evidence do you create an AbortController, wire pagehide — never unload — and pass the signal to both LanguageModel.create() and session.prompt().',
        'Once the draft arrives, extract every [A]–[F] citation deterministically, verify every cited ID belongs to eligible, and write via out.textContent for zero XSS risk.',
        'Finally closes LanguageModel unconditionally. Because the retrieval phase already destroyed the embedder, your ledger stays exact: two sessions created, two destroyed.',
      ],
      codeDemoTitle: 'Evidence Window · RAG',
    },
    {
      id: 'demo-evidence-window',
      demoTitle: 'Evidence Window',
      title: 'Live threshold-gated RAG.',
      subtitle: 'Verify deterministic abstention on zero evidence, then run a cited draft with [A]–[F] verification.',
      steps: [
        'Enter "zzzznotaword" (or raise the floor) and retrieve: confirm 0 eligible passages keep the draft button disabled.',
        'Switch to a real query, retrieve Top-3 with SemanticEmbedder, and inspect cosine scores before drafting.',
        'Run the cited LanguageModel draft: check the [A]–[F] audit badge and dual cleanup (2 created = 2 destroyed).',
      ],
      watchTitle: 'What to watch live',
      watchItems: [
        'No evidence → insufficient_evidence state with #draft locked (0 LLM calls).',
        'Post-check labels output verified or citation_warning from [A]–[F] IDs.',
        'Editing the query invalidates stale results and preserves created === destroyed (2 === 2).',
      ],
      builds: [],
      notes: [
        'Our final demo is Demo 03: Evidence Window, combining SemanticEmbedder and LanguageModel end to end.\n\nFirst I enter "zzzznotaword" and retrieve: zero passages pass the floor, the machine enters insufficient_evidence, and the draft button stays locked. Zero LanguageModel calls.\n\nNow I switch to a real documentation question: retrieved passages and exact cosine scores appear first, unlocking the draft button. I run LanguageModel, verify the [A]–[F] citation badge, and confirm both sessions closed cleanly: 2 created, 2 destroyed.',
      ],
    },
    {
      id: 'demos-and-docs',
      eyebrow: 'Act 5 · 7-Point Checklist, 3 Live Demos & Official Docs',
      title: 'Your browser-native RAG checklist.',
      subtitle: 'Apply all 7 production guardrails in every PR, try the 3 live demos, and bookmark the official guides.',
      guardItems: [
        '1. availability + gesture + progress',
        '2. taskType on embed()',
        '3. embeddingSpace + re-index',
        '4. NaN-safe safeCosine',
        '5. Abstention floor gate',
        '6. [A]–[F] citations + textContent',
        '7. Dual destroy() + pagehide',
      ],
      demoCards: [
        { title: 'Demo 01 · Meaning Compass', sub: 'Lexical vs. retrieval-query' },
        { title: 'Demo 02 · Duplicate Constellation', sub: 'semantic-similarity + stale' },
        { title: 'Demo 03 · Evidence Window', sub: 'Floor + citations + 2× destroy()' },
      ],
      links: [
        { label: 'Embedding API', href: 'https://github.com/explainers-by-googlers/embedding-api' },
        { label: 'EmbeddingGemma', href: 'https://ai.google.dev/gemma/docs/embeddinggemma' },
        { label: 'Prompt API (148+)', href: 'https://developer.chrome.com/docs/ai/prompt-api' },
        { label: 'Do’s & Don’ts', href: 'https://developer.chrome.com/docs/ai/built-in-ai-dos-donts' },
        { label: 'Permissions-Policy', href: 'https://developer.chrome.com/docs/privacy-security/permissions-policy' },
      ],
      builds: [],
      notes: [
        'Here is your one-screen production recap: the seven guardrails for browser-native embeddings and RAG — availability with gesture and progress, asymmetric taskType on embed(), embeddingSpace versioning and re-indexing, NaN-safe cosine math, abstention floor before the LLM, [A]–[F] citation audit with textContent, and dual destroy() plus pagehide.\n\nYou have QR codes for all three live demos, official Chrome docs, and a 1-click pill for chrome://on-device-internals. Before we wrap, I have a gift so you never have to audit these seven failure modes by hand.',
      ],
    },
    {
      id: 'prompt-gift-qr',
      eyebrow: '🎁 GIFT · LOCAL RAG AUDITOR PROMPT',
      title: 'Audit all 7 bugs by hand?<br>Take the Auditor Prompt.',
      subtitle: 'Inspects any repo read-only and generates a drop-in ai-rag-guard.js module with Node tests.',
      qrSpotlight: {
        thumbAlt: 'Open blue gift box with gold ribbon revealing an architectural blueprint with magnifying glass, green verification shield, and geometric vector polyhedra',
        ctaLabel: '🎁 Open RAG Auditor Prompt',
        cardTitle: 'Scan to open the Local RAG Auditor Prompt',
      },
      builds: ['Reveal the Auditor Prompt'],
      notes: [
        'I know the immediate reaction after seven production rules: do I have to hunt for these failure modes across every file by hand?',
        'That is why I built the On-Device Embeddings & RAG Auditor Prompt as a gift. Pull out your phone and scan this QR: paste it into Antigravity, Gemini, or Claude Code with your repo, and it audits all seven failure modes read-only and generates a drop-in ai-rag-guard.js with deterministic Node.js tests. You own the architecture; the auditor handles the boilerplate.',
      ],
    },
    {
      id: 'closing',
      eyebrow: 'THANK YOU! · BROWSER RAG @ DEVFEST {city}',
      title: 'Thank you, {city}!',
      subtitle: 'Let us keep shipping private semantic search and grounded RAG in the browser with solid engineering. Scan to connect:',
      socials: [
        { label: 'Website' },
        { label: 'LinkedIn' },
        { label: 'X' },
        { label: 'GitHub' },
      ],
      speakerTitle: 'Engineering Manager at Twilio',
      builds: [],
      notes: [
        'Thank you so much! Here are QR codes for my website, LinkedIn, X, and GitHub so we can keep the conversation going. Stay in your seats for one more minute — it is time for our audience prize quiz!',
      ],
    },
    {
      id: 'audience-quiz',
      eyebrow: '🏆 AUDIENCE PRIZE QUIZ · WIN A PRIZE!',
      title: 'You indexed 500 docs with embed(docs, { taskType: "retrieval-document" }). A user asks a question: which call is right, and what do you do if embeddingSpace changes?',
      subtitle: 'Raise your hand and answer — first correct answer wins a prize.',
      options: [
        { letter: 'A', code: "embed(q, { taskType: 'retrieval-document' })", label: 'Reusing the index taskType silently degrades asymmetric search ranking.' },
        { letter: 'B', code: "embed(q, { taskType: 'retrieval-query' }) + re-index", label: 'Uses the asymmetric query prefix and re-indexes the corpus when embeddingSpace changes.' },
        { letter: 'C', code: "SemanticEmbedder.create({ taskType: 'retrieval-query' })", label: 'taskType never belongs on create(); it is strictly an embed() option.' },
        { letter: 'D', code: 'Keep cached vectors if values.length matches', label: 'Matching dimension does not guarantee a compatible space — axes can rotate.' },
      ],
      explanation: 'Retrieval is asymmetric (retrieval-document vs. retrieval-query on embed(), never on create()), and matching dimension does not guarantee a compatible vector space: any embeddingSpace change requires re-indexing.',
      builds: ['Reveal the right answer'],
      notes: [
        'Prize time! Read carefully: you indexed 500 local documents with taskType retrieval-document. Now a user asks a question — which call is right, and what do you do if Chrome updates embeddingSpace? A, B, C, or D — first hand up!',
        'Spot on — it is B: embed(q, { taskType: "retrieval-query" }) and re-index your documents whenever embeddingSpace changes! Retrieval is asymmetric on embed(), never on create(), and matching vector length never guarantees aligned axes. Congrats on the prize and thank you!',
      ],
    },
  ],
};
