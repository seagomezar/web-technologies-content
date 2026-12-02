/* Full English parity for all 29 slides of the On-Device Embeddings & Grounded RAG talk (self-contained inside slides-retrieval/). */
window.TALK_EN = {
  title: 'Zero-Server Grounded RAG: On-Device Embeddings & Evidence Thresholds',
  defaults: {
    structure: 'Step-by-step 40-minute talk from first principles on browser embeddings, visual math, and grounded RAG: 29 slides and 3 live demos',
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
      subtitle: 'From zero to on-device embeddings, visual math, and hallucination gates.<br>Step by step with explicit arrows, 4 code patterns, and 3 live demos.',
      speaker: 'Sebastián Gómez · Google Developer Expert (Web Technologies)',
      notes: [
        'Hi, I am Sebastián Gómez, Google Developer Expert in Web Technologies. Let me start with a direct question: what if you want semantic search and RAG over private user notes without running a vector database or sending a single paragraph off the device?\n\nToday we assume zero background. We begin at level zero — with treasure maps, directional arrows, and tiny arithmetic an 8-year-old can count on their fingers — to see what an embedding is, how cosine similarity works, and how RAG connects text to evidence.\n\nThen we take it to production in Chrome with four executable patterns, three live demos, a closing Auditor Prompt gift, and a prize quiz.',
      ],
      builds: [],
    },
    {
      id: 'computers-only-read-numbers',
      eyebrow: 'Act 1 · Level zero foundations',
      title: 'Computers do not read words: they read numbers.',
      subtitle: 'Compare letters alone and "dog" and "puppy" look like two different planets.',
      builds: ['Why exact letters fail', 'The fix: numeric embeddings'],
      notes: [
        'Start from absolute zero. When a human reads "dog" and "puppy", our brain instantly knows they mean almost the same thing even though they are spelled differently.',
        'Now look at the center: a computer does not understand language. Compare d-o-g against p-u-p-p-y letter by letter and it finds zero exact word matches, concluding they are unrelated.',
        'That is why embeddings exist: instead of comparing letters, a model turns each phrase into an ordered list of numbers. On the right, "dog" and "puppy" get nearly identical numbers so simple arithmetic can measure meaning.',
      ],
    },
    {
      id: 'treasure-map-embeddings',
      eyebrow: 'Act 1 · Visual intuition (ELI8)',
      title: 'An embedding is<br>a treasure map.',
      subtitle: 'Every sentence turns into two numbers (x, y) marking where it lands on the map.',
      points: [
        {
          title: '1. Text becomes coordinates',
          body: 'Picture two rulers: how much about code (X) and how much about cooking (Y). "stop response" lands at [9.0, 1.4].',
        },
        {
          title: '2. Similar phrases land close',
          body: '"AbortController" lands at [8.1, 2.3]. It repeats zero words, yet its arrow points almost to the same spot (8°).',
        },
        {
          title: '3. Another topic points away',
          body: '"pasta recipe" jumps to [1.3, 8.8] (77°). In Chrome, EmbeddingGemma uses 768 rulers at once and returns Float32Array[768].',
        },
      ],
      builds: ['Map neighbors ([A] AbortController)', 'Unrelated topic & 768 axes in Chrome'],
      notes: [
        'If you ever want to explain embeddings to an 8-year-old, draw a treasure map. Bottom axis measures code and cancellation; left axis measures cooking. The phrase "stop response" gets coordinates 9 across and 1.4 up — an arrow pointing right.',
        'Now place document [A] talking about "AbortController". Even though it shares zero words with "stop response", the model places it at [8.1, 2.3] — right next door, separated by only 8 degrees.',
        'Meanwhile "pasta recipe" jumps to [1.3, 8.8], nearly 77 degrees away. Real language needs more than two rulers, so EmbeddingGemma in Chrome uses 768 axes at once and returns a Float32Array of 768 numbers.',
      ],
    },
    {
      id: 'cloud-vs-local-embeddings',
      eyebrow: 'Act 1 · Why run them in the browser?',
      title: 'Those exact vectors,<br>zero servers or API keys.',
      subtitle: 'Compute meaning coordinates inside your tab, private and 100% offline.',
      meme: {
        alt: 'Split scene: on the left a gray cloud filled with locked filing cabinets, tangled cables, coins, and an hourglass; on the right a laptop showing a browser window with a glowing green crystal vector network protected by a shield',
        leftLabel: 'Cloud Vector DB',
        rightLabel: 'SemanticEmbedder (Chrome)',
        bottom: 'Text never leaves the device: zero API keys, zero monthly bill, 100% offline.',
      },
      points: [
        {
          title: 'What each line of code does',
          body: '1) availability() checks if the device supports the model. 2) create() opens a local session. 3) embed() turns text into a Float32Array inside your tab.',
        },
      ],
      snippet: {
        label: 'Hello World · 1) check  2) open session  3) get vector',
      },
      builds: ['What each line does', '3-line Hello World'],
      notes: [
        'We just saw that an embedding is a list of coordinates on a meaning map. The practical question is where to compute it: in the cloud, every paragraph leaves the device, costs tokens, and needs a separate vector database.',
        'With Chrome Built-in AI, it runs locally in three lines: availability() checks device readiness, create() opens a local session, and embed() returns a Float32Array without sending bytes to any server.',
        'Those three lines work for a prototype, but production still needs safeguards: choosing the right taskType, avoiding division by zero, and freeing memory. That is what we break down next.',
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
        'Before stepping into math and code, here is what Chrome needs today. LanguageModel is web-stable since Chrome 148 with zero flags and supports five desktop languages since Chrome 149.',
        'SemanticEmbedder is a Developer Trial starting in Chrome Canary 153.0.7979.0: click the pill to copy chrome://flags/#semantic-embedder-api, and remember both Permissions-Policy tokens for cross-origin iframes.',
        'Whenever availability() returns unavailable, inspect chrome://on-device-internals under Broker State, verify chrome://components, and use Web AI Studio plus @types/dom-chromium-ai.',
      ],
    },
    {
      id: 'lexical-vs-semantic-trap',
      eyebrow: 'Act 2 · Step-by-step math',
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
        'Act 2 opens the math black box of both search methods, starting with why exact keyword search breaks down.',
        'Your docs say "AbortController cancel button", while the user types "how do I handle cancellation while generating?". They miss the core keywords.',
        'Let us trace both formulas with explicit arrows and real numbers.',
      ],
    },
    {
      id: 'lexical-math-arrows',
      eyebrow: 'Act 2 · Lexical math with arrows',
      title: 'What keyword search actually computes (and why it goes blind).',
      subtitle: 'Arrows connecting Demo 01’s exact query to the right document [A]:',
      builds: ['Green arrows (only "a" and "an") vs. red misses', 'Exact formula: 2 ÷ √(11×19) = 0.138'],
      notes: [
        'On the left is Demo 01’s exact query split into 11 unique words. On the right is corpus document [A], which is the exact right answer about AbortController.',
        'Follow the arrows in the center. Lexical search only connects identical strings: two green arrows match "a" and "an", while red dashed arrows fail to link "cancellation" to "cancel" or "generating" to "AbortController".',
        'Look at the formula at bottom right: 2 matches divided by square root of 11 times 19 gives 2 ÷ 14.46 = 0.138. The right answer scored poorly because the only matching words were two articles.',
      ],
    },
    {
      id: 'cosine-compass-eli8',
      eyebrow: 'Act 2 · Cosine similarity (ELI8)',
      title: 'Cosine similarity: a compass that only measures angle θ.',
      subtitle: 'Skip intimidating formulas — picture two arrows starting from the same center.',
      builds: ['14° (paraphrase) and 90° (unrelated)', '180° (opposites) and the arrow-length rule'],
      notes: [
        'How do we fix keyword blindness? Cosine similarity. To make it click for an 8-year-old, picture a compass with two arrows: blue for your query and colored for a document. Exact same direction (0 degrees) gives +1.00 — twin meanings.',
        'Almost aligned — around 14 degrees — scores +0.97: different words, same intent. An L-shaped right angle (90 degrees) scores exactly 0.00: completely unrelated topics.',
        'Back-to-back (180 degrees) gives −1.00: opposite ideas. And the golden rule at the bottom: short query arrow vs. long document arrow does not distort the score — cosine ONLY measures the angle between them.',
      ],
    },
    {
      id: 'cosine-math-step-by-step',
      eyebrow: 'Act 2 · Formula with tiny numbers',
      title: 'Cosine math in 3 steps (numbers you can multiply on your fingers).',
      subtitle: 'Using q = [3, 4] and d = [4, 3]: the exact math Chrome runs across 768 floats.',
      builds: ['Step 2: measure lengths via Pythagoras (5×5 = 25)', 'Step 3: divide 24÷25 = 0.96 vs. 0.00'],
      notes: [
        'Let us walk through the real arithmetic with two tiny arrows: query q = [3, 4] and doc [A] d = [4, 3]. Step 1: pair up matching positions, multiply, and add. 3×4 is 12, 4×3 is 12, and 12 + 12 = 24. Textbooks call that dot product, but it is literally multiply pairs and add.',
        'Step 2: measure each arrow’s length using the classic 3-4-5 right triangle: square root of 3² + 4² is √25 = 5. Both arrows have length 5, so 5 × 5 = 25.',
        'Step 3: divide 24 by 25 to get 0.96 — just 16 degrees apart! Now contrast the red box with unrelated topic e = [4, −3]: 3×4 + 4×(−3) = 12 − 12 = 0, so 0 ÷ 25 = 0.00 (90 degrees). Chrome’s loop over 768 floats is literally these exact three steps.',
      ],
    },
    {
      id: 'query-to-corpus-arrows',
      eyebrow: 'Act 2 · Arrows across the real corpus',
      title: 'From searched text to all 6 documents [A]–[F] in Demo 01.',
      subtitle: 'Compare lexical scores (yellow) against vector cosine scores (green/dark):',
      builds: ['Green arrow lifts [A] to #1 (0.91)', 'The other 5 docs [B]–[F] stay low'],
      notes: [
        'Now wire that math directly into the 6 real documents [A]–[F] living in Demo 01. On the left, the cancellation query becomes a 768-float vector q shown as green (+) and red (−) bands.',
        'Follow the thick green arrow to document [A] "Session init + AbortController": its sign bands line up with q, jumping to cosine 0.91 (24°) and #1 — whereas lexical overlap gave it just 0.138.',
        'Meanwhile the dashed arrows to [B] through [F] stay down between 0.09 and 0.28. What felt like magic is now transparent math.',
      ],
    },
    {
      id: 'tasktype-asymmetry-flow',
      eyebrow: 'Act 3 · Semantic search in Chrome',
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
        'With the math clear, Act 3 moves to Chrome’s API contract. Retrieval is asymmetric: a short question does not look like the paragraph that answers it.',
        'Inside Chromium, the browser prepends distinct task prefixes before running EmbeddingGemma so query vectors point toward answer vectors rather than toward other questions.',
        'Keep this rule front and center: taskType belongs strictly on embed(), never on SemanticEmbedder.create().',
      ],
    },
    {
      id: 'embed-tasktype-code',
      title: 'Pattern 1: Turn docs<br>and query into<br>vectors safely.',
      subtitle: 'Check Chrome support first, embed notes and question with distinct prefixes, and free memory on exit.',
      builds: ['Embed docs & live query', 'Free memory in finally'],
      stepCallouts: [
        'Lines 1–5: ask Chrome which vector space it supports (params) and if the model is ready (availability); fall back to lexical search if not.',
        'Lines 8–12: open the session on click, embed the full doc array with retrieval-document, and the question with retrieval-query.',
        'Lines 6–7 & 13–14: return the ranking and run emb?.destroy() inside finally so RAM and GPU are freed even on errors.',
      ],
      codeLegend: [
        { tag: 'L1–L5 · Check first', desc: 'Read supported space and call availability(). If unavailable, fall back to lexical search.' },
        { tag: 'L8–L12 · Embed both', desc: 'Send docs as retrieval-document and the question as retrieval-query, then rank.' },
        { tag: 'L6–L14 · Free RAM', desc: 'try / finally guarantees emb?.destroy() on completion or abort without waiting for GC.' },
      ],
      notes: [
        'Let us walk line by line through Pattern 1. Lines 1 through 5 ask Chrome which embeddingSpace it supports via params?.() — so we never hardcode a model name — and check availability(opts) without downloading anything. If the browser reports unavailable, we return showFallback() cleanly.',
        'Lines 8 through 12 run inside the user click: create() opens the session with signal for cancellation and monitor for download progress. First we embed every document with retrieval-document, then embed the question with retrieval-query, and pass both to rank().',
        'Finally, lines 6, 7, 13, and 14 wrap everything in try / finally so emb?.destroy() releases local memory right away whether the search succeeds or fails.',
      ],
      codeDemoTitle: 'Meaning Compass · Search',
    },
    {
      id: 'cosine-guard-code',
      title: 'Pattern 2: Measure how<br>close two vectors<br>point (NaN-safe).',
      subtitle: 'The exact 3-step math (24 ÷ 25), written in JavaScript so it never breaks sorting.',
      builds: ['Verify matching length', 'Steps 1 & 2 in one loop', 'Divide without 0/0 or NaN'],
      stepCallouts: [
        'Lines 1–3: stop immediately if a and b came from different models (mismatched embeddingSpace).',
        'Lines 4–6: verify both vectors have floats and share the exact same length before looping.',
        'Lines 7–11: multiply pairs (dot) and sum squares for Pythagoras (na, nb), returning 0 on any NaN.',
        'Lines 12–14: return 0 instead of 0/0 = NaN on zero-length vectors and clamp the output to [-1, 1].',
      ],
      codeLegend: [
        { tag: 'L1–L3 · Same map', desc: 'Throw fast if two vectors came from different models or checkpoints.' },
        { tag: 'L4–L6 · Same length', desc: 'Confirm x and y have the same float count without assuming 256 or 768.' },
        { tag: 'L7–L11 · Steps 1 & 2', desc: 'Compute dot += x[i]*y[i] and squared norms na/nb while blocking NaN.' },
        { tag: 'L12–L14 · Safe Step 3', desc: 'Avoid dividing by 0 and clamp floating-point drift cleanly into [-1, 1].' },
      ],
      notes: [
        'This function translates our 3-step example with [3, 4] and [4, 3] straight into JavaScript. Lines 1 to 3 run the first check: confirm a and b share the same embeddingSpace so we never compare rotated coordinate maps.',
        'Lines 4 to 6 verify both arrays are non-empty and match in length, never hardcoding 256 or 768.',
        'Lines 7 to 11 execute Steps 1 and 2 inside one loop: dot accumulates pair products (our 24), while na and nb sum squares for Pythagoras (our 5 and 5). Number.isFinite catches any corrupted IndexedDB float.',
        'Lines 12 to 14 finish Step 3 safely: zero norms return 0 instead of NaN, and Math.max/Math.min clamps float drift into [-1, 1].',
      ],
      codeDemoTitle: 'Meaning Compass · Cosine',
    },
    {
      id: 'demo-meaning-compass',
      demoTitle: 'Meaning Compass',
      title: 'Lexical vs. semantic head to head.',
      subtitle: 'Inspect all 6 docs [A]–[F], the live token X-Ray, Float32Array bands, and exact formulas.',
      steps: [
        'Inspect the 6 upfront docs [A]–[F] and run lexical overlap first: see crossed-out query tokens and 2 / √(11×19) = 0.138.',
        'Click native SemanticEmbedder: inspect the real Float32Array barcode for query q stacked above document [A].',
        'Try the sample query pills (RAG, latency) and confirm clean teardown: created === destroyed (0 leaks).',
      ],
      watchTitle: 'What to watch live',
      watchItems: [
        'Exactly 2 embed() calls: retrieval-document batch then retrieval-query.',
        'Live X-Ray: crossed-out lexical tokens vs. real Float32Array color bands + angle θ.',
        'Clean hygiene receipt after completion: created === destroyed (0 leaks).',
      ],
      builds: [],
      notes: [
        'Let us open Demo 01: Meaning Compass. All 6 local documents [A]–[F] are visible immediately on load.\n\nRun lexical search first: the Query X-Ray crosses out missed tokens and highlights only "a" and "an" on [A] with 2 ÷ √(11×19) = 0.138.\n\nNow run native SemanticEmbedder: see the real Float32Array barcode for q stacked over every doc with exact cosine math and angle θ, lifting [A] to #1 with zero leaks.',
      ],
    },
    {
      id: 'handshake-dedup-math',
      eyebrow: 'Act 4 · Deduplication (ELI8)',
      title: 'Deduplication explained<br>with handshakes.',
      subtitle: 'Comparing every pair of notes uses the exact party handshake formula.',
      points: [
        {
          title: '1. How many handshakes among 4 friends?',
          body: 'Each note greets 3 others (4×3 = 12), and since #1↔#2 equals #2↔#1, divide by 2 → 6 unique pairs.',
        },
        {
          title: '2. #1 and #2 mean the same thing differently',
          body: 'Lexical only shares "to" and "an" (0.25); semantic-similarity connects #1↔#2 at cos = 0.89.',
        },
        {
          title: '3. Add a 5th friend and pairs jump to 10',
          body: 'Mutating the corpus invalidates old scores (stale) before recomputing 5×4÷2 = 10 pairs.',
        },
      ],
      builds: ['Highlight duplicate pair #1 ↔ #2 (0.89)', 'Handshake rule n(n−1)/2: 6 → 10 pairs'],
      notes: [
        'Act 4 tackles semantic deduplication. Picture 4 friends in a room — our 4 notes #1–#4 from Demo 02. Each shakes hands with 3 others (12), and dividing by 2 removes duplicates: exactly 6 pairs.',
        'Look at the arrows: #1 talks about cancelling a stream and #2 talks about an AbortController button. Lexical scores them at 0.25, while semantic-similarity jumps #1↔#2 to 0.89 and keeps the other 5 pairs low.',
        'We embed all 4 notes once in a single batch; dragging the threshold slider filters 6 numbers in JS in 0 ms. Add a 5th note and pairs jump to 5×4÷2 = 10, purging stale scores immediately.',
      ],
    },
    {
      id: 'reindex-dimension-trap',
      eyebrow: 'Act 4 · Vector space versioning',
      title: 'Same dimension ≠<br>compatible vector space.',
      subtitle: 'Two 768-axis maps can be rotated and output pure noise.',
      meme: {
        alt: 'Two 3D coordinate cubes on a desk: in the cyan cube on the left a golden arrow hits a green bullseye; in the rotated purple cube on the right the same arrow slams into a brick wall while a surprised developer holds a glowing new model crystal',
        leftLabel: 'embeddingSpace v1 (768d)',
        rightLabel: 'embeddingSpace v2 (768d)',
        bottom: 'x.length === y.length passes with zero errors — yet your cosine now hits a brick wall.',
      },
      points: [
        {
          title: 'The quietest bug in RAG',
          body: 'When Chrome ships a new model checkpoint, vector length can stay 768 while map north rotates.',
        },
        {
          title: 'Persist space & re-index',
          body: 'Store embeddingSpace beside every IndexedDB/OPFS vector and re-index the corpus on space changes or edits.',
        },
      ],
      builds: ['Rotated axes without throwing', 'Re-index on space change'],
      notes: [
        'Here is the quietest IndexedDB bug in RAG. Back to our treasure map: imagine someone rotates the map 90 degrees while keeping 768 coordinates.',
        'Checking only x.length === y.length throws zero errors — yet an arrow that used to hit the target now slams into a brick wall.',
        'Store the embeddingSpace string beside every persisted vector, and whenever that space changes or the corpus is edited, invalidate and re-index.',
      ],
    },
    {
      id: 'dedup-pairs-code',
      title: 'Pattern 3: Spot<br>duplicate notes<br>& clear stale cache.',
      subtitle: 'Embed all notes in one call, score every unique pair, and wipe old scores on edits.',
      builds: ['1 semantic-similarity call', 'Score every pair & filter', 'Close session in finally'],
      stepCallouts: [
        'Lines 1–2: when someone adds or edits a note, onCorpusEdit() wipes pairs and sets stale so old scores never appear.',
        'Lines 6–8: pass the full notes array to embed() with semantic-similarity (note-to-note comparison in one batch).',
        'Lines 9–14: nested loops score every unique pair (j = i + 1) with safeCosine, sort descending, and filter by floor in 0 ms.',
        'Lines 4–5 & 15: destroy the embedder inside finally as soon as scores are ready.',
      ],
      codeLegend: [
        { tag: 'L1–L2 · Wipe stale cache', desc: 'Any corpus edit clears pairs and marks stale to force a fresh run.' },
        { tag: 'L6–L8 · 1 batch call', desc: 'semantic-similarity embeds every note at once instead of once per pair.' },
        { tag: 'L9–L14 · Pairs & filter', desc: 'Compute all n(n−1)/2 pairs with safeCosine and filter by floor in memory.' },
        { tag: 'L4–L15 · Close session', desc: 'finally calls emb?.destroy() right after embedding completes.' },
      ],
      notes: [
        'This code implements our handshake rule directly. Lines 1 and 2 define onCorpusEdit(): any added or edited note clears pairs and flips status to stale so the UI never shows outdated scores.',
        'Lines 6 to 8 embed the whole notes array in one call using taskType "semantic-similarity", since every note plays the same role.',
        'Lines 9 to 14 loop over every unique pair (starting j at i + 1 so handshakes never double-count), score with safeCosine, sort once, and filter by floor in 0 ms.',
        'Lines 4, 5, and 15 run emb?.destroy() inside finally right after the batch.',
      ],
      codeDemoTitle: 'Duplicate Constellation · Pairs',
    },
    {
      id: 'demo-duplicate-constellation',
      demoTitle: 'Duplicate Constellation',
      title: 'Pairwise similarity & live invalidation.',
      subtitle: 'Inspect per-note tokens and vectors (#1–#4), pairwise formulas, and 6 → 10 pair invalidation.',
      steps: [
        'Run lexical overlap and inspect the pairs drawer: see #1↔#2 only share "to" and "an" (0.252).',
        'Run SemanticEmbedder (semantic-similarity): inspect each note’s v#1–v#4 vector bar and the glowing #1↔#2 pair.',
        'Add a 5th note: watch immediate invalidation ("recompute") before computing all 10 pairs.',
      ],
      watchTitle: 'What to watch live',
      watchItems: [
        '4 notes → 6 pairs; adding a 5th immediately invalidates scores before moving to 10 pairs.',
        'Each note card displays words(#i) or its real Float32Array bar alongside pairwise formulas.',
        'Slider filters in 0 ms in JS and session counts stay exact: created === destroyed.',
      ],
      builds: [],
      notes: [
        'Let us test this in Demo 02: Duplicate Constellation. All 4 notes and their tokens appear right away.\n\nLexical puts zero pairs above 0.50; SemanticEmbedder renders each note’s real vector bar and lights up #1↔#2 with cosine and angle θ. Sweeping the threshold runs in 0 ms, and adding a 5th note invalidates the cache immediately before recomputing 10 pairs.',
      ],
    },
    {
      id: 'rag-open-book-eli8',
      eyebrow: 'Act 5 · What is RAG? (ELI8)',
      title: 'RAG made simple: closed-book exam vs. open-book exam.',
      subtitle: 'Three letters linked by arrows: Retrieve (Find) → Augment (Paste) → Generate (Write).',
      builds: ['R (Find the page) + A (Paste <evidence>)', 'G (Draft strictly from <evidence>)'],
      notes: [
        'Act 5 joins embeddings with LanguageModel for full in-browser RAG. How do you explain RAG to an 8-year-old? Compare two tests. Top row is an LLM without RAG — a closed-book exam: asked about your private notes, it cannot see them, so it guesses confidently and hallucinates.',
        'Bottom row is RAG — an open-book exam in three letters. R for Retrieve: an arrow searches your 6 notes [A]–[F] via SemanticEmbedder and finds exact page [B] (0.89). A for Augment: paste that passage inside <evidence> next to <question>.',
        'And G for Generate: hand that open page to LanguageModel with one strict rule — answer ONLY from <evidence> and cite [B].',
      ],
    },
    {
      id: 'rag-full-arrows-math',
      eyebrow: 'Act 5 · Master arrow & math map',
      title: 'How searched text connects to the RAG prompt (and when it blocks).',
      subtitle: 'Follow the green arrows (evidence ≥ 0.50) and red arrows (abstention with 0 LLM calls):',
      builds: ['Green gate: [B] → <evidence> → [B] ✓ verified', 'Red path: "pasta" (0.04) → 🔒 0 LLM calls'],
      notes: [
        'This slide is the master map of the entire talk — follow the arrows left to right. Column 1 takes the searched query and turns it into a 768-float vector q. Column 2 runs cos(q, d) across [A]–[F]: [B] scores 0.89 while the others stay at or below 0.21.',
        'Column 3 is the math gate: did at least one passage clear 0.50? Follow the green arrow: ONLY [B] enters <evidence>[B]…</evidence>, goes to LanguageModel, produces "Abstain [B].", passes regex audit /\\[([A-F])\\]/g, and both sessions destroy cleanly.',
        'Now follow the red arrow at the bottom when someone asks "Pasta recipe?": max cosine is 0.04, well below 0.50. Zero passages pass, the gate stays locked, and LanguageModel.create() is NEVER called: zero tokens, zero hallucinations, zero wasted GPU.',
      ],
    },
    {
      id: 'hallucination-gate-trap',
      eyebrow: 'Act 5 · Why the gate matters',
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
        'The classic RAG mistake is passing Top-3 chunks unconditionally even when they scored 0.04. Feed noise to a compact local LLM and it fills the gap with confident hallucinations.',
        'Keep retrieval visibly separate from generation so users inspect sources and scores first.',
        'When zero passages clear the floor, abstain deterministically before touching LanguageModel.',
      ],
    },
    {
      id: 'threshold-gated-rag-flow',
      eyebrow: 'Act 5 · End-to-end flow in motion',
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
        'Here is the complete pipeline animated: below floor locks at ABSTAIN with 0 LLM calls; above floor drafts from Top-3 and audits citations.',
        'The deterministic check verifies every [A]–[F] citation against the retrieved window, raising citation_warning if anything is fabricated or missing.',
        'And keep epistemic honesty clear: verifying [B] proves ID traceability, not factual truth, so sources always remain visible beside the draft.',
      ],
    },
    {
      id: 'gated-rag-code',
      title: 'Pattern 4: Answer<br>only with evidence<br>& verify citations.',
      subtitle: 'Skip the model when zero notes clear floor; otherwise check [A]–[F] citations and close both sessions.',
      builds: ['Cancel with AbortController', 'Audit [A]–[F] without XSS', 'Close LanguageModel in finally'],
      stepCallouts: [
        'Lines 1–2: keep up to 3 notes with score ≥ floor; if 0 qualify, call abstain() without opening LanguageModel.',
        'Lines 3–5 & 8–9: attach AbortController and pagehide to create() and prompt() so tab navigation aborts cleanly.',
        'Lines 10–14: verify every [A]–[F] tag belongs to eligible and render plain text via out.textContent (0 XSS).',
        'Lines 6–7 & 15: close LanguageModel in finally so both embedder and LLM end cleanly (2 = 2).',
      ],
      codeLegend: [
        { tag: 'L1–L2 · Brake before LLM', desc: 'If 0 notes clear floor, call abstain() — zero GPU work, zero hallucinations.' },
        { tag: 'L3–L9 · Abort + pagehide', desc: 'One signal aborts both create() and prompt() when leaving the tab.' },
        { tag: 'L10–L14 · Citations + XSS', desc: 'Validate every [A]–[F] against eligible and render via out.textContent.' },
        { tag: 'L6–L15 · Second cleanup', desc: 'session?.destroy() in finally closes the LLM separately from the embedder.' },
      ],
      notes: [
        'This is the exact code behind our green and red arrows. Lines 1 and 2 act as the brake: keep at most 3 notes above floor, and if none qualify, return abstain() before opening LanguageModel.',
        'Lines 3 to 5 and 8 to 9 wire AbortController and pagehide into both LanguageModel.create() and session.prompt() so leaving the page cancels cleanly.',
        'Lines 10 to 14 audit the output: extract every [A]–[F] tag, confirm at least one valid citation with zero invented IDs, and write plain text through out.textContent.',
        'Lines 6, 7, and 15 run session?.destroy() in finally, closing our dual-session ledger at exact 2 created = 2 destroyed.',
      ],
      codeDemoTitle: 'Evidence Window · RAG',
    },
    {
      id: 'demo-evidence-window',
      demoTitle: 'Evidence Window',
      title: 'Live threshold-gated RAG.',
      subtitle: 'Inspect the exact &lt;evidence&gt; prompt, test "pasta carbonara" abstention, and verify [A]–[F] citations.',
      steps: [
        'Click "Out-of-domain (0 docs)" and retrieve: confirm 0 passages, prompt locked (0 bytes), and draft disabled.',
        'Switch to "Abstention rule (→ [B])" and retrieve: inspect [B]’s math/vector bar and the exact XML prompt built for LanguageModel.',
        'Click draft with LanguageModel: check the [A]–[F] citation badge and dual cleanup (2 created = 2 destroyed).',
      ],
      watchTitle: 'What to watch live',
      watchItems: [
        'Out-of-domain → insufficient_evidence, 0 bytes sent, and #draft locked.',
        'Right panel shows the verbatim prompt (<question> + <evidence>) live before drafting.',
        '[A]–[F] audit + guaranteed dual cleanup: Embedder 1/1 and LanguageModel 1/1.',
      ],
      builds: [],
      notes: [
        'Our final demo is Demo 03: Evidence Window. All 6 docs [A]–[F] and the live 3-stage pipeline appear immediately.\n\nClick "Out-of-domain (pasta carbonara)" and retrieve: 0 passages clear the floor, all 6 rejected docs open with 0.000, the prompt inspector displays 0 bytes blocked, and draft stays disabled.\n\nSwitch back to the threshold rule: [B] clears the floor with its formula and vector bar, the exact <evidence>[B]…</evidence> prompt renders on the right, LanguageModel drafts a cited answer, and both sessions close cleanly at 2 === 2.',
      ],
    },
    {
      id: 'demos-and-docs',
      eyebrow: 'Act 6 · 7-Point Checklist, 3 Live Demos & Official Docs',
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
        'Here is your one-screen production recap: all seven guardrails for browser-native embeddings and RAG, QR codes for all three live demos, official Chrome docs, and a 1-click pill for chrome://on-device-internals. Before we wrap, I have a gift so you never have to audit these seven failure modes by hand.',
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
        'That is why I built the On-Device Embeddings & RAG Auditor Prompt as a gift. Scan this QR and paste it into Antigravity, Gemini, or Claude Code with your repo: it audits all seven failure modes read-only and generates a drop-in ai-rag-guard.js with deterministic Node.js tests.',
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
