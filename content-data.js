/* Technical modules and interactive demos for Chrome Built-in AI & WebMCP. */
window.CONTENT_TOPICS = [
  {
    id: 'webmcp', rank: 1, color: '#c3ecf6', title: 'WebMCP: Page Tools for Browser Agents',
    subtitle: 'document.modelContext, declarative forms, security hints, and evals', stage: 'Origin Trial · document.modelContext',
    angle: 'Expose existing page functions and HTML forms as typed WebMCP tools with security hints, spotlighting, character budgets, and evals.',
    value: 'Demonstrates how a single application layer serves human UI clicks, declarative forms, and structured agent calls safely.',
    format: 'Architecture guide + 30-minute talk deck (20 slides) + 4 interactive WebMCP demos',
    outline: ['Bind UI buttons, declarative forms, and registerTool() to one state layer.', 'Validate inputs with JSON Schema, character budgets, and retryable error codes.', 'Apply readOnlyHint, consequentialHint, untrustedContentHint, and human confirmation gates.', 'Inspect tools in Chrome DevTools and test non-deterministic agents with webmcp-evals.'],
    rows: [14, 23, 27],
    sources: [
      'https://developer.chrome.com/docs/ai/webmcp',
      'https://developer.chrome.com/docs/ai/webmcp/imperative-api',
      'https://developer.chrome.com/docs/ai/webmcp/declarative-api',
      'https://developer.chrome.com/docs/ai/webmcp/secure-tools',
      'https://developer.chrome.com/docs/agents/security',
      'https://developer.chrome.com/docs/devtools/application/webmcp',
      'https://github.com/GoogleChromeLabs/webmcp-extension',
      'https://github.com/GoogleChromeLabs/webmcp-tools/tree/main/demos/smart-home',
      'https://github.com/GoogleChromeLabs/webmcp-tools/tree/main/webmcp-evals'
    ],
    demos: [
      {id:'reading-route', title:'Reading List · Shared State', hook:'Two-way state sync across human clicks, declarative HTML forms (<form toolname>), and imperative tools on document.modelContext.', action:'Ask the agent or use the UI buttons and declarative filter form to manage your reading list.', lesson:'UI controls, declarative forms, and imperative WebMCP tools should share one validation and state layer.'},
      {id:'error-recovery', title:'Error Recovery & Self-Correction', hook:'Compare a bare "Not found" error against structured UNKNOWN_ARTICLE + validOptions + retryable: true on a dynamic catalog without enum.', action:'Switch between Naive and Guided errors and ask the agent to add "small models" or "GTA6" to watch Turn 1 → Turn 2 recovery.', lesson:'When catalogs cannot use an enum, returning valid hints and retryable: true lets the LLM self-correct instead of giving up.'},
      {id:'consent-cart', title:'WebMCP Security & Human Consent Sandbox', hook:'Toggle the 3 official security hints live (readOnlyHint, consequentialHint, untrustedContentHint), test Indirect Prompt Injection, and enforce an in-page confirmation gate.', action:'Toggle hints in Developer Controls, inspect the injected guest note, and test Reject vs. Confirm on a ticket order.', lesson:'Annotations are hints for trusted agents; combine spotlighting with application-enforced confirmation.'},
      {id:'tool-observatory', title:'Tool Observatory, Budgets & Evals', hook:'Inspect JSON Schemas (input/output), Google official character budgets, debugging: true filtering, recoverable errors, and webmcp-evals blueprints.', action:'Inspect character budgets, run valid/empty/malformed inputs, toggle debugging tools, and explore webmcp-evals.', lesson:'Keep contracts within recommended character budgets and pair unit tests with non-deterministic evals.'}
    ]
  },
  {
    id:'lifecycle', rank:2, color:'#ccf6c5', title: 'Session Lifecycle & Permissions Policy',
    subtitle:'availability(), streaming cancellation, and cross-origin iframe delegation', stage:'Chrome 148+ Stable · Built-in AI APIs',
    angle: 'Handle capability states, user-initiated model preparation, AbortController cancellation, and iframe Permissions-Policy headers.',
    value: 'Provides reusable patterns for session management, memory cleanup, and embedded cross-origin demos.',
    format: 'Architecture guide + 30-minute talk deck (20 slides) + 3 lifecycle & policy demos',
    outline:['Check availability() without triggering automatic model downloads.', 'Create sessions on explicit user action and monitor downloadprogress.', 'Pass an AbortSignal to promptStreaming() and destroy sessions on completion.', 'Delegate access to cross-origin iframes via allow="language-model".'],
    rows:[16,18,19,21,24,25,26],
    sources:[
      'https://developer.chrome.com/docs/ai/built-in-ai-dos-donts',
      'https://developer.chrome.com/docs/ai/prompt-api',
      'https://developer.chrome.com/docs/ai/session-management',
      'https://developer.chrome.com/docs/ai/get-started',
      'https://developer.chrome.com/docs/ai/summarizer-api',
      'https://developer.chrome.com/docs/ai/translator-api',
      'https://developer.chrome.com/docs/ai/language-detection',
      'https://developer.chrome.com/docs/ai/proofreader-api'
    ],
    demos:[
      {id:'model-concierge',title:'API Availability Inspector',hook:'Inspect the 4-state availability() machine across 6 Chrome Built-in AI APIs, monitor downloadprogress, and verify destroy() cleanup.',action:'Click Check Browser APIs to inspect all 6 APIs without downloading, then create and release a session on user gesture.',lesson:'Treat availability() as a 4-state machine, require userActivation for downloads, and release sessions via destroy().'},
      {id:'stream-garden',title:'Streaming & AbortController',hook:'Stream incremental chunks with live telemetry, abort mid-generation via AbortController, preserve partial output, and release sessions in finally.',action:'Start a native LanguageModel stream, click Cancel midway to inspect AbortError handling, and verify 0 leaked sessions.',lesson:'Pass an AbortSignal to create() and promptStreaming(), preserve partial text on AbortError, and destroy sessions in finally and pagehide.'},
      {id:'iframe-passport',title:'Cross-Origin Iframe Policy',hook:'Test real two-origin (:8080 ↔ :8081) Permissions-Policy delegation for allow="language-model" with origin-checked postMessage.',action:'Load the cross-origin probe without allow="language-model", then enable delegation and reload to compare the policy verdict.',lesson:'Cross-origin iframes default to denied; effective access requires both the host Permissions-Policy header and allow="language-model".'}
    ]
  },
  {
    id:'retrieval',rank:3,color:'#ffe7a5',title:'On-Device Embeddings & Grounded RAG',
    subtitle:'SemanticEmbedder, cosine similarity, and threshold-gated prompting',stage:'Developer Trial · SemanticEmbedder',
    angle:'Compare lexical word overlap against on-device vector embeddings, inspect similarity thresholds, and gate RAG prompts on retrieved evidence.',
    value:'Shows how to combine SemanticEmbedder task types with LanguageModel prompting in client-side RAG pipelines.',
    format:'Architecture guide + 30-minute talk deck (20 slides) + 3 retrieval & grounding demos',
    outline:['Index documents with taskType: "retrieval-document" and queries with "retrieval-query".', 'Compute cosine similarity and re-index whenever the embedding model changes.', 'Use taskType: "semantic-similarity" for pairwise deduplication.', 'Abstain from calling LanguageModel when no passage clears the similarity threshold.'],
    rows:[12],
    sources:[
      'https://github.com/explainers-by-googlers/embedding-api',
      'https://ai.google.dev/gemma/docs/embeddinggemma',
      'https://developer.chrome.com/docs/ai/prompt-api',
      'https://developer.chrome.com/docs/ai/get-started',
      'https://developer.chrome.com/docs/ai/built-in-ai-dos-donts',
      'https://developer.chrome.com/docs/ai/session-management',
      'https://developer.chrome.com/docs/ai/render-llm-responses',
      'https://developer.chrome.com/docs/privacy-security/permissions-policy'
    ],
    demos:[
      {id:'meaning-compass',title:'Semantic vs. Lexical Search',hook:'Rank passages by cosine similarity vs. deterministic word overlap.',action:'Run lexical search and native embedding search on the same query to compare rankings.',lesson:'Use retrieval-document and retrieval-query task hints when generating embeddings.'},
      {id:'duplicate-constellation',title:'Pairwise Similarity Matrix',hook:'Compute all-pairs similarity scores across short notes and filter by threshold.',action:'Add a note, compute similarity scores, and adjust the threshold slider.',lesson:'Cosine similarity thresholds must be calibrated to the specific embedding model.'},
      {id:'evidence-window',title:'Threshold-Gated RAG',hook:'Inspect retrieved passages and block generation when similarity falls below the floor.',action:'Run retrieval, raise the threshold until 0 passages match, and verify drafting is disabled.',lesson:'Gate LLM generation on retrieval quality so weak matches abstain early.'}
    ]
  },
  {
    id:'performance',rank:4,color:'#f8d8d8',title:'Latency Profiling & Context Budgets',
    subtitle:'Setup vs. first-chunk timing, Summarizer options, and measureContextUsage()',stage:'Developer Trial · Gemma 4 / MTP / Summarizer',
    angle:'Instrument session creation time, time-to-first-chunk, total generation time, Summarizer option constraints, and token usage.',
    value:'Replaces anecdotal speed claims with structured client-side telemetry and runtime context checks.',
    format:'Benchmark methodology + 3 profiling & validation demos',
    outline:['Record session setup, first-chunk latency, and total generation time separately.', 'Export JSON trial logs with browser version and configuration metadata.', 'Validate Summarizer preference: "speed" constraints (English, key-points/tldr, short/medium).', 'Query session.contextWindow and measureContextUsage() at runtime.'],
    rows:[10,11,13,17,20,22,25],
    sources:['https://docs.google.com/document/d/1g7bv9LHSqFWqeQUM2C6EQ5PiZ8UWTz8UibxnlD4ipDE/edit','https://docs.google.com/document/d/1rpaV4la7WtpLr4Ueb0NttJVETlVL_5a9TNHsrBMBkWk/edit','https://docs.google.com/document/d/1RnSlXRAy8ffdbehvCcH7msBwmTvsxHJJQiwcw374tMw/edit','https://developer.chrome.com/docs/ai/prompt-api'],
    demos:[
      {id:'latency-lens',title:'Streaming Latency Profiler',hook:'Measure setupMs, firstChunkMs, generationMs, and chars/sec on native sessions.',action:'Run a native streaming trial and export the recorded JSON telemetry.',lesson:'Separate cold session initialization from warm token generation latency.'},
      {id:'preference-kitchen',title:'Summarizer Option Validator',hook:'Check option compatibility for Summarizer speed vs. capability modes.',action:'Inspect the default incompatible combination, click Apply Valid Speed Options, and compare.',lesson:'The Summarizer speed specialist only supports English key-points/tldr in short/medium lengths.'},
      {id:'context-backpack',title:'Context Window Token Counter',hook:'Measure prompt token consumption against session.contextWindow.',action:'Toggle context passages and run measureContextUsage() to inspect token counts.',lesson:'Read contextWindow and measureContextUsage() dynamically instead of hardcoding token limits.'}
    ]
  },
  {
    id:'recipes',rank:5,color:'#c3ecf6',title:'Prompt Templates & Task Polyfills',
    subtitle:'Structured prompt builders, citation checks, and Task API comparisons',stage:'Prompt API & Task API Polyfills',
    angle:'Build explicit prompt templates over LanguageModel, verify output identifiers, and compare custom prompts against Summarizer.',
    value:'Shows when to use a dedicated Task API versus a custom prompt template over LanguageModel.',
    format:'Implementation patterns + 3 prompt engineering demos',
    outline:['Separate user data from system instructions in reusable prompt builders.', 'Validate generated outputs against input reference IDs ([R1], [R2]).', 'Compare Summarizer.summarize() against custom LanguageModel prompts on identical inputs.', 'Keep human review in the loop before publishing generated text.'],
    rows:[8,9,15],
    sources:['https://developer.chrome.com/docs/ai/task-api-polyfill','https://github.com/GoogleChromeLabs/web-ai-demos/tree/main/writer-rewriter-polyfills','https://github.com/GoogleChromeLabs/web-ai-demos/blob/main/built-in-ai-task-apis-polyfills/summarizer-prompt-builder.js','https://developer.chrome.com/docs/ai/prompt-api'],
    demos:[
      {id:'voice-remix',title:'Parameterized Rewrite Prompt',hook:'Assemble a constrained rewrite prompt from tone and audience parameters.',action:'Change Tone and Audience, inspect the assembled prompt string, and run generation.',lesson:'Keep prompt templates inspectable and separate source data from instructions.'},
      {id:'release-kitchen',title:'Changelog Citation Checker',hook:'Draft release notes from tagged items ([R1]–[R3]) and verify cited IDs.',action:'Test duplicate IDs to see validation fail, then generate a draft and check cited tags.',lesson:'Pair generative drafting with deterministic post-checks on required identifiers.'},
      {id:'recipe-arena',title:'Summarizer vs. Custom Prompt',hook:'Compare Summarizer API output with a custom LanguageModel prompt side by side.',action:'Run both native paths on the same passage and record your evaluation.',lesson:'Benchmark task-specific APIs against custom prompts on your own domain text.'}
    ]
  },
  {
    id:'languages',rank:6,color:'#ccf6c5',title:'Translation, Detection & Proofreading',
    subtitle:'Translator, LanguageDetector, and Proofreader API workflows',stage:'Translator & Detector Stable/Origin · Proofreader Trial',
    angle:'Combine on-device language detection, bidirectional translation, and reviewable proofreading while preserving the user’s original text.',
    value:'Practical UI patterns for multilingual inputs without auto-overwriting user text.',
    format:'UI pattern guide + 3 multilingual API demos',
    outline:['Check Translator language-pair availability before initiating translation.', 'Display LanguageDetector candidate rankings and confidence scores.', 'Keep original text visible alongside translated or proofread output.', 'Let users accept or reject Proofreader corrections explicitly.'],
    rows:[10,18,26],
    sources:['https://developer.chrome.com/docs/ai/language-detection','https://developer.chrome.com/docs/ai/translator-api','https://developer.chrome.com/docs/ai/proofreader-api','https://docs.google.com/document/d/1RnSlXRAy8ffdbehvCcH7msBwmTvsxHJJQiwcw374tMw/edit'],
    demos:[
      {id:'bilingual-relay',title:'Bidirectional Translator',hook:'Check language-pair availability and translate between Spanish and English.',action:'Check pair availability, run native translation, and switch direction.',lesson:'Preserve the source message alongside its translation so users can verify accuracy.'},
      {id:'language-radar',title:'Language Detector Confidence',hook:'Inspect ranked language candidates on long, short, and code-switched inputs.',action:'Switch between the long, short, and mixed samples and run native detection.',lesson:'Short or mixed-language strings produce lower-confidence candidate distributions.'},
      {id:'proofread-review',title:'Proofreader Diff & Review',hook:'Run on-device English proofreading and accept or discard the proposed fix.',action:'Run proofreading, test Keep Original, then run again and click Accept Correction.',lesson:'Stage grammar corrections for review instead of silently mutating the user’s input.'}
    ]
  },
  {
    id:'decisions',rank:7,color:'#ffe7a5',title:'Structured Output & Abstention Routing',
    subtitle:'JSON Schema responseConstraint, deterministic rules, and review lanes',stage:'Prompt API responseConstraint',
    angle:'Use LanguageModel with JSON Schema responseConstraint for classification, combine it with deterministic rules, and route ambiguous cases to human review.',
    value:'Concrete implementation of structured classification with an explicit abstention/review lane.',
    format:'Architecture guide + 3 structured decision demos',
    outline:['Enforce output structure with responseConstraint JSON Schema.', 'Include an explicit review/abstain enum value for ambiguous inputs.', 'Combine deterministic regex/length rules with model classification.', 'Measure accepted error rate vs. abstention coverage on a labeled test set.'],
    rows:[15],
    sources:['https://developer.chrome.com/docs/ai/prompt-api','https://developer.chrome.com/docs/ai/task-api-polyfill'],
    demos:[
      {id:'issue-router',title:'JSON Schema Ticket Router',hook:'Classify support messages into billing, technical, or review with responseConstraint.',action:'Run the deterministic keyword baseline, then compare with native structured classification.',lesson:'Always include an explicit review/abstain category in classification schemas.'},
      {id:'comment-airlock',title:'Rule + Model Pre-Moderation',hook:'Combine deterministic link/length checks with structured Prompt API routing.',action:'Test a comment containing a URL with deterministic rules and native classification.',lesson:'Enforce hard invariants with deterministic code before consulting a language model.'},
      {id:'abstention-lab',title:'Abstention vs. Error Evaluator',hook:'Evaluate coverage, abstentions, and accepted errors across 8 labeled test cases.',action:'Run the baseline evaluator, adjust the margin slider, and inspect per-item results.',lesson:'Routing uncertain cases to review reduces accepted errors at the cost of coverage.'}
    ]
  }
];

if (window.I18N?.lang === "es") window.CONTENT_TOPICS = I18N.translateData(CONTENT_TOPICS);
