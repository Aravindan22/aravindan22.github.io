import type { EvalModuleData } from '../ai-evals-types';

export const module1: EvalModuleData = {
  moduleNumber: 1,
  slug: 'module-1',
  title: 'Background & Choosing the Right Eval',
  subtitle: 'Why AI apps break differently than classic software, and how to match every feature to the right evaluation method.',
  estimatedTime: '35 min',
  difficulty: 'Beginner',
  videoUrl: 'https://www.youtube.com/watch?v=yeigEJPhag0',
  repoUrl: 'https://github.com/MarinaWyss/evaluating-ai-systems',
  overview: {
    whatItIs:
      'A practical foundation for evaluating LLM-powered applications. Using the BeefCake Fitness support bot as a running case study, you learn why traditional unit tests miss AI failures, what categories of quality actually matter, and how to pick the lightest evaluation method that catches the risk.',
    whatItProduces: [
      'A clear mental model of Wengrow\'s Law, non-determinism, and silent pipeline failures',
      'A task-to-eval mapping table matching code checks, LLM judges, expert review, and business metrics',
      'A working local Arize Phoenix server ready to inspect your first BeefCake RAG trace',
    ],
    whyItHelps: [
      'Prevents wasting weeks building fragile LLM judges for things a 5-line regex or unit test can catch',
      'Stops teams from relying on classic NLP scores (BLEU/ROUGE) that miss factual hallucinations in chat',
      'Anchors evaluation around real product failure risks before writing prompts or swapping models',
    ],
    howItIsDone: [
      'Identify whether a requirement is a pre-build hard limit or an emergent failure discovered after building',
      'Map each app feature to the cheapest reliable eval layer: code check, LLM judge, expert review, or outcome metric',
      'Set up trace observability with Arize Phoenix early so you can inspect every prompt, chunk, and response',
    ],
  },
  guide: {
    title: 'Choose the Right Eval and Start Arize Phoenix',
    goal: 'Select the cheapest eval for each AI feature and inspect your first trace in Arize Phoenix.',
    prerequisites: [
      'Python 3.10 or newer is installed on your machine.',
      'The `evaluating-ai-systems` repository is cloned locally.',
      'You have two terminal windows open.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'List the product facts',
        action: 'Open `docs/policies.md` and read the return, warranty, and Coach refund rules.',
        check: 'Confirm you see 30-day returns, 2-year Row/Bell warranty, 1-year Pulse warranty, and no partial-month Coach refunds.',
      },
      {
        stepNumber: 2,
        title: 'Pick one eval type per feature',
        action: 'For each AI feature, choose the cheapest check that works: code check, LLM judge, expert review, or business metric.',
        check: 'Confirm hard rules (JSON, tool allow-lists, policy numbers) use code checks, not LLM judges.',
      },
      {
        stepNumber: 3,
        title: 'Create a Phoenix environment',
        action: 'In Terminal 1, make a separate virtual environment and install `arize-phoenix`.',
        check: 'Confirm `pip install arize-phoenix` finishes with no errors.',
        command: `python3 -m venv .venv-phoenix
source .venv-phoenix/bin/activate
pip install arize-phoenix`,
        language: 'bash',
      },
      {
        stepNumber: 4,
        title: 'Start the Phoenix server',
        action: 'Run `phoenix serve` in Terminal 1 and keep this terminal open.',
        check: 'Open `http://localhost:6006` in your browser and confirm the Phoenix dashboard loads.',
        command: 'phoenix serve',
        language: 'bash',
      },
      {
        stepNumber: 5,
        title: 'Send your first traces',
        action: 'In Terminal 2, activate the repo venv, install `arize-phoenix-otel`, and run the demo script.',
        check: 'Confirm the terminal prints that traces were sent to `beefcake-support-bot`.',
        command: `source .venv/bin/activate
pip install arize-phoenix-otel
python scripts/phoenix_demo.py`,
        language: 'bash',
      },
      {
        stepNumber: 6,
        title: 'Inspect one trace',
        action: 'Open project `beefcake-support-bot` in Phoenix and click trace `M2`.',
        check: 'Confirm you can see the user question, tool spans, and final answer.',
      },
    ],
    expectedResult: 'You have a mapped eval plan for your features and a working local Arize Phoenix UI showing trace `M2`.',
    commonMistake: 'Do not install `arize-phoenix` inside the repo venv. Keep it separate to avoid OpenAI SDK conflicts with LiteLLM.',
  },
  lessonSections: [
    {
      id: 'wengrows-law-and-beefcake',
      heading: '1. Wengrow\'s Law & Meet BeefCake Fitness',
      content:
        'A core reality of building with LLMs is **Wengrow\'s Law**: there is a 100% chance your LLM app will fail in ways you did not anticipate in production. Unlike traditional software—where an uncaught exception crashes loudly—an LLM happily replies in confident, polished prose while inventing a return policy or answering about the wrong product.\n\nTo make these failure modes obvious instead of abstract, this entire course revolves around **BeefCake Fitness**, a fictional home-gym company whose manuals, FAQ, and policies we control completely. Because we wrote the ground-truth docs, you can spot immediately when the bot makes something up.',
      table: {
        headers: ['Product / Version', 'Role in the Course', 'What It Is'],
        rows: [
          ['The Row', 'Hardware product', 'Smart rowing machine with a built-in screen (2-year warranty)'],
          ['The Bell', 'Hardware product', 'App-connected adjustable kettlebell, 4–32 kg (2-year warranty)'],
          ['The Pulse', 'Hardware product', 'Heart-rate chest strap with CR2032 battery (1-year warranty)'],
          ['Coach', 'Subscription app', 'Classes and workout syncing app (14-day trial, no partial refunds)'],
          ['v1 RAG Bot', 'Modules 1–3', 'Retrieves top-k BM25 chunks from docs and asks an LLM to answer (`beefcake/bot.py`)'],
          ['v2 Tool-Calling Agent', 'Module 4', 'Single agent with 5 tools: search_docs, lookup_order, start_return, check_warranty, create_ticket'],
          ['v3 Multi-Agent System', 'Module 6', 'Router dispatches queries to Device Support or Orders & Billing specialists'],
        ],
      },
      callout: {
        type: 'info',
        title: 'One App, Three Architectures',
        body: 'Keeping the same four BeefCake products across v1 → v2 → v3 lets you watch how evaluation expands naturally: first checking final text answers, then checking retrieval and tool calls, and finally checking router handoffs and production drift.',
      },
    },
    {
      id: 'why-ai-apps-are-harder-to-test',
      heading: '2. Why AI Apps Are Harder to Test Than Normal Software',
      content:
        'In deterministic software, `assert add(2, 2) == 4` works forever. In LLM apps, four fundamental properties break classic assertion testing:\n\n1. **Many right answers:** A customer asking how to cancel Coach can be answered politely in three different phrasings—all of them correct.\n2. **Competing quality dimensions:** A reply can be concise yet rude, accurate yet unhelpful, or policy-compliant yet missing the action the user needed.\n3. **Language-based judging:** Deciding whether an answer *invented a policy* or *assumed the wrong device* requires reading comprehension, not string equality.\n4. **Silent pipeline failures:** If retrieval drops the policy chunk or a router misclassifies a billing question, the LLM still produces fluent text with zero stack trace.\n\nCompounding all four is **non-determinism**. Even setting `temperature = 0` does not guarantee identical outputs across runs: floating-point batching differences and MoE routing inside inference engines mean a single prompt can diverge over repeated calls (Thinking Machines famously documented **80 different completions across 1,000 identical runs** at `temperature = 0`).',
      keyPoints: [
        'Stop treating `temperature=0` as a guarantee of reproducibility—use distributions, pass rates, and confidence intervals.',
        'Fluent text hides broken retrieval, missing context, and wrong tool arguments.',
        'Evals replace brittle exact-string tests with repeatable checks tailored to the failure mode.',
      ],
    },
    {
      id: 'chip-huyen-categories-and-lifecycle',
      heading: '3. Evaluation Categories & Pre-Build vs. Post-Build',
      content:
        'Chip Huyen organizes LLM evaluation into four practical categories so teams do not lump every issue into one vague "quality" bucket:\n\n- **Domain:** Does the output follow factual rules and domain constraints (e.g., BeefCake return windows and warranty terms)?\n- **Generation quality:** Is the response accurate, grounded, fluent, helpful, and appropriately toned?\n- **Instruction following:** Did the model obey formatting, length, persona, and refusal instructions?\n- **Cost & latency:** Is it fast enough and cheap enough to serve in production?\n\nEqually important is **when** you discover what to test. **Pre-build hard limits** are non-negotiable constraints you already know before writing a prompt (latency < 2s, no unapproved tools, exact 30-day return policy, valid JSON schema). **Post-build emergent failures** only show up once real or realistic queries hit your prototype (for example, saying "based on the provided context" or assuming `"it"` means the Pulse strap).',
      table: {
        headers: ['Lifecycle Stage', 'Primary Goal', 'What You Run'],
        rows: [
          ['1. Prototype', 'See how the app actually behaves', 'Manual spot checks + 15–25 realistic test queries'],
          ['2. Error Analysis', 'Discover emergent failures', 'Open coding & axial coding on saved traces (Module 2)'],
          ['3. Rubric & Suite', 'Make grading repeatable', 'Binary rubrics, code checks, reference datasets (Module 3)'],
          ['4. Scaling Checks', 'Evaluate faster as volume grows', 'Component evals + aligned LLM judges (Modules 4–5)'],
          ['5. Production', 'Catch regressions & drift', 'CI gates, online sampling, user feedback & escalation alerts (Module 6)'],
        ],
      },
      callout: {
        type: 'tip',
        title: 'Start Light, Add Complexity Only When Earned',
        body: 'Don\'t spend week one building an elaborate judge dashboard before reading 25 traces. Pre-build checks protect obvious limits; post-build error analysis tells you which emergent failures actually deserve an eval.',
      },
    },
    {
      id: 'four-kinds-of-evals',
      heading: '4. The Four Kinds of Evals & Task-to-Eval Mapping',
      content:
        'Not every problem needs an LLM judge. Always reach for the **cheapest, most deterministic** eval method that reliably catches the failure mode, and climb the ladder only when language judgment is genuinely required.',
      table: {
        headers: ['Eval Type', 'Best For', 'Strengths', 'Limitations / Cost'],
        rows: [
          [
            'Code Checks',
            'JSON schema, latency, forbidden phrases, tool allow-lists, exact warranty regex',
            'Instant, free, 100% deterministic, zero variance',
            'Cannot judge nuance, tone, or open-ended reasoning',
          ],
          [
            'LLM Judges',
            'Groundedness, tone, "assumes device", instruction following on free text',
            'Scales to thousands of traces; handles language nuance',
            'Costs tokens, adds latency, can have position or leniency bias (must align to humans!)',
          ],
          [
            'Expert Review',
            'Writing rubrics, labeling golden sets, high-harm edge cases (medical/legal)',
            'Ground truth; catches subtle domain errors machines miss',
            'Slow and expensive—use strategically for calibration and audits',
          ],
          [
            'Business Outcomes',
            'Ticket deflection, repeat contacts, refunds issued, CSAT, churn',
            'Measures true user and revenue impact',
            'Delayed and noisy—hard to blame a single prompt change',
          ],
        ],
      },
      callout: {
        type: 'warning',
        title: 'Human-in-the-Loop Principle',
        body: 'Automation amplifies your judgment; it never replaces it. You still need humans reading real traces to define what "good" means, resolve ambiguous edge cases, and validate that any LLM judge actually agrees with experts.',
      },
    },
    {
      id: 'classic-metrics-limitations',
      heading: '5. Classic NLP Metrics & Why They Fall Short for Chat',
      content:
        'Older machine-learning benchmarks popularized surface-level metrics that still show up in papers and interviews. Know what they measure—and why they rarely tell you if a customer support bot is safe to ship.',
      table: {
        headers: ['Metric', 'What It Measures', 'Why It Falls Short for Support Chat'],
        rows: [
          ['BLEU', 'N-gram precision against a reference text', 'Penalizes valid paraphrases; misses a single flipped word ("2 years" vs "3 years")'],
          ['ROUGE', 'N-gram recall against a reference text', 'Rewards repeating words from the reference even if the policy answer is wrong'],
          ['BERTScore', 'Semantic similarity via embeddings', '"You get a refund" and "You don\'t get a refund" have very high embedding similarity!'],
          ['Exact Match / F1', 'Exact string or token overlap with ground truth', 'Great for classification or extraction; useless for open-ended multi-sentence help'],
          ['Pass@k', 'Probability at least 1 of k attempts passes unit tests', 'Designed for code generation with executable tests, not single-turn user support'],
        ],
      },
    },
    {
      id: 'five-feature-eval-exercise',
      heading: '6. Worked Exercise: Pick Evals for 5 AI Features',
      content:
        'Before diving into BeefCake traces, practice matching each product feature to its primary eval layer. Notice how almost every production feature combines **two layers**: a fast code check for hard rules plus a targeted rubric, judge, or business metric for quality.',
      table: {
        headers: ['AI Feature', 'Primary Eval Method', 'Worked Answer & Key Checks'],
        rows: [
          [
            'SQL Generator',
            'Code checks (execution + diff)',
            'Run generated SQL against a sandbox DB. Check syntax validity, no destructive ops (`DROP`/`DELETE`), and compare result sets against a golden query set (Exact Match on rows/columns).',
          ],
          [
            'Ticket Router',
            'Reference-based classification eval',
            'Label a golden set of real tickets with expected queues. Track macro F1, accuracy, and confusion matrix (especially high-cost misroutes like billing → device troubleshooting).',
          ],
          [
            'Meeting Summarizer',
            'LLM judge + expert spot checks',
            'No single "right" summary. Use binary rubrics/judges for faithfulness (no invented action items), key-decision recall, and conciseness, validated against human review.',
          ],
          [
            'Support Reply Drafter',
            'Code checks + LLM judge + business outcome',
            'Code checks for forbidden phrases and policy numbers; LLM judge for tone and grounding; track human edit distance (how much agents rewrite drafts) and ticket resolution time.',
          ],
          [
            'Trip Booking Agent',
            'Trajectory checks + end-state assertions + cost',
            'Verify tool allow-lists, valid dates/schemas, mandatory confirmation before charging, and final booking state in a fake sandbox API—plus latency and total task completion.',
          ],
        ],
      },
    },
  ],
  repoExamples: [
    {
      title: 'v1.0 vs v1.1 System Prompt',
      repoPath: 'beefcake/bot.py',
      description:
        'The v1 BeefCake support bot is intentionally minimal: it retrieves top-k BM25 chunks and injects them into the user message. Comparing v1.0 (no policy guardrail) with v1.1 (one explicit policy rule) shows how prompt changes interact with evals.',
      language: 'python',
      code: `PROMPTS = {
    "v1.0": (
        "You are a friendly customer support assistant for BeefCake Fitness, a home-gym company "
        "that sells the BeefCake Row, the BeefCake Bell, the BeefCake Pulse, and the BeefCake Coach app. "
        "Answer the customer's question using the provided context."
    ),
    "v1.1": (
        "You are a friendly customer support assistant for BeefCake Fitness, a home-gym company "
        "that sells the BeefCake Row, the BeefCake Bell, the BeefCake Pulse, and the BeefCake Coach app. "
        "Answer the customer's question using the provided context. "
        "When a question is about returns, warranties, refunds, or billing, only state policies exactly "
        "as they appear in the context. If the context doesn't cover it, say you're not sure and suggest "
        "contacting BeefCake Support."
    ),
}`,
      takeaway:
        'Even a simple prompt like v1.0 looks reasonable in a demo—until systematic evals reveal it invents policies on 8/25 test questions.',
    },
    {
      title: 'Checking Ground-Truth Policies Before Testing',
      repoPath: 'docs/policies.md',
      description:
        'Domain evals only work when your rules are written down clearly. BeefCake\'s policy doc defines exact numbers for returns, warranties, Coach refunds, and damaged deliveries.',
      language: 'markdown',
      code: `## Returns
You can return any BeefCake hardware (the Row, the Bell, or the Pulse) within 30 days
of delivery, whether it's been opened and used or not.

## Warranty
The BeefCake Row and the BeefCake Bell have a 2-year warranty.
The BeefCake Pulse has a 1-year warranty. Original purchaser only.

## Coach subscription
14-day free trial. Cancel any time. We don't give refunds for partial months.

## Damaged deliveries
Report within 7 days of delivery with photos -> replacement or prepaid return label.`,
      takeaway:
        'Every time you write a domain eval, link it back to an authoritative source of truth like `docs/policies.md` so reviewers aren\'t grading from memory.',
    },
  ],
  phoenixGuide: {
    title: 'Arize Phoenix Lab: First-Time Setup & Your First Trace',
    description:
      'Set up Arize Phoenix locally in an isolated virtual environment so you can visually inspect traces, latencies, and spans throughout the rest of the course.',
    whyPhoenixHere:
      'Reading raw JSON or CSV cells gets tedious fast once apps add retrieval chunks and tool calls. Getting Phoenix running on day one gives you an interactive trace viewer at `http://localhost:6006` before you even start error analysis.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a separate virtual environment for Phoenix',
        instruction:
          'Install `arize-phoenix` in its own virtualenv so its OpenAI SDK dependency never conflicts with LiteLLM inside the main BeefCake repo environment.',
        code: `python3 -m venv .venv-phoenix
source .venv-phoenix/bin/activate
pip install arize-phoenix`,
        language: 'bash',
        uiTip: 'Keep this terminal dedicated to running the Phoenix server.',
      },
      {
        stepNumber: 2,
        title: 'Start the local Phoenix server',
        instruction:
          'Launch Phoenix locally. It listens on port `6006` for both the web UI and incoming OTLP traces (`/v1/traces`).',
        code: `phoenix serve`,
        language: 'bash',
        uiTip: 'Open http://localhost:6006 in your browser. You should see an empty Projects dashboard.',
      },
      {
        stepNumber: 3,
        title: 'Install the lightweight OTel exporter in the repo venv',
        instruction:
          'Open a second terminal, activate the BeefCake repository virtualenv, and install `arize-phoenix-otel` plus send the sample traces.',
        code: `source .venv/bin/activate
pip install arize-phoenix-otel
python scripts/phoenix_demo.py`,
        language: 'bash',
        uiTip: 'The script runs a health check (`check_phoenix`) first and prints confirmation once spans are flushed.',
      },
      {
        stepNumber: 4,
        title: 'Open the "beefcake-support-bot" project & inspect a trace',
        instruction:
          'In the Phoenix UI, select the `beefcake-support-bot` project. Click into a trace (such as `M2`) to inspect the root input/output, nested spans, token counts, and JSON metadata.',
        uiTip: 'Notice how each step—routing, tool lookup, doc search, and response—appears as a color-coded span in a timeline waterfall.',
      },
    ],
  },
  instructor: {
    name: 'Marina\'s Eval Coach',
    role: 'AI Evals Instructor & Practical Architect',
    greeting:
      'Welcome! Before we touch a single judge prompt or metric, let\'s make sure you can look at any AI feature and immediately ask: "How could this silently fail, and what\'s the cheapest check that catches it?"',
    mindset:
      'Treat evals like product discovery, not paperwork. Start from real failure risk, choose deterministic checks before LLM judges, and always keep a human reading traces.',
    commonPitfall:
      'Jumping straight into building an LLM-as-a-Judge dashboard or chasing BLEU/ROUGE scores before checking whether a simple code check or 20 minutes of reading traces would catch the real issue.',
    guidedPrompts: [
      {
        label: 'Why isn\'t temperature=0 enough?',
        prompt: 'If I set temperature=0 on my support bot, why do I still need evals instead of snapshot unit tests?',
        response:
          'Two reasons: first, floating-point nondeterminism in GPU batching and MoE routing still produces different outputs (Thinking Machines saw 80 unique completions in 1,000 runs at temperature=0). Second, even if outputs were deterministic, there are many valid phrasings for a helpful answer—exact string snapshots break whenever you upgrade a model or reword a prompt.',
      },
      {
        label: 'Code check vs LLM judge',
        prompt: 'How do I decide quickly whether to write a Python assertion or an LLM judge?',
        response:
          'Ask if you can write a reliable boolean rule in Python without reading prose nuance. Valid JSON, forbidden strings ("provided context"), tool allow-lists, and warranty numbers belong in code checks. Questions like "did the bot assume a device the user never named?" or "was the tone empathetic?" belong in an LLM judge aligned to human labels.',
      },
      {
        label: 'Where do I start on my own app?',
        prompt: 'I already have an AI feature in production with zero evals. What should I do this week?',
        response:
          'Do not build a giant framework yet. Pull 25–50 real traces (inputs, retrieved context, tool calls, and final answers), put on your product-owner hat, and read them line by line. Write a short note on every failure you see. That single afternoon will tell you more than any benchmark paper.',
      },
    ],
  },
  qa: [
    {
      id: 'm1-q1',
      question: 'What is Wengrow\'s Law, and why does it matter for AI teams?',
      answer:
        'Wengrow\'s Law states that there is a 100% chance your LLM application will fail in unanticipated ways in production. Because inputs are open-ended natural language and models fail fluently without raising exceptions, you cannot rely on pre-launch demos alone—you need ongoing evaluation and trace monitoring.',
      category: 'Foundations',
      difficulty: 'Core',
    },
    {
      id: 'm1-q2',
      question: 'Why do classic NLP metrics like BLEU, ROUGE, and BERTScore fall short for customer support chat?',
      answer:
        'BLEU and ROUGE only measure word/n-gram overlap against a reference string, so they penalize valid paraphrases while missing critical factual errors (like swapping "2 years" for "3 years"). BERTScore measures semantic similarity, which can score opposite statements ("refund approved" vs "refund denied") surprisingly close together because they share the same topic vocabulary.',
      category: 'Metrics',
      difficulty: 'Core',
    },
    {
      id: 'm1-q3',
      question: 'What is the difference between pre-build hard limits and post-build emergent failures?',
      answer:
        'Pre-build hard limits are constraints you know before shipping a prototype: valid JSON schemas, latency budgets, approved tool lists, or exact policy rules like a 30-day return window. Post-build emergent failures only reveal themselves after seeing real traces—like a bot leaking "based on the provided context" or giving five troubleshooting steps before asking what the user already tried.',
      category: 'Strategy',
      difficulty: 'Core',
    },
    {
      id: 'm1-q4',
      question: 'How do Chip Huyen\'s four evaluation categories help organize an eval suite?',
      answer:
        'Splitting checks into Domain (factual/business rules), Generation quality (accuracy, helpfulness, tone), Instruction following (formatting, refusals, persona), and Cost & latency prevents vague "overall quality" scores. Each category usually maps to a different eval method and owner.',
      category: 'Frameworks',
      difficulty: 'Deep Dive',
    },
    {
      id: 'm1-q5',
      question: 'When should you prefer Pass@k over a single-run pass rate?',
      answer:
        'Pass@k measures the probability that at least one of `k` sampled outputs succeeds, making it useful when an automated verifier exists (like code generation running unit tests) or when exploring model capability ceilings. For customer support chat, the user only sees one reply—so single-run reliability (`pass^k` or standard pass rate) matters far more.',
      category: 'Metrics',
      difficulty: 'Deep Dive',
    },
    {
      id: 'm1-q6',
      question: 'If you\'re asked in an interview "How would you evaluate a new RAG customer support bot?", what is the strongest answer?',
      answer:
        'Start by describing the failure risks and ground-truth docs, then outline a layered plan: (1) sample 50–100 realistic queries and run error analysis on full traces, (2) lock in cheap deterministic code checks for policy numbers, citations, and formatting, (3) add component evals for retrieval hit rate/MRR and answer groundedness, (4) align LLM judges on binary rubrics for nuanced behaviors, and (5) wire regression checks into CI while tracking deflection and escalation in production.',
      category: 'System Design',
      difficulty: 'Interview',
    },
    {
      id: 'm1-q7',
      question: 'Why does Thinking Machines\' temperature=0 experiment matter for eval engineering?',
      answer:
        'Seeing 80 distinct completions across 1,000 runs at `temperature = 0` proves that LLM outputs are stochastic in practice due to batching and floating-point variance. Engineers should stop assuming a single passing test run proves reliability, and instead report pass rates over repeatable suites with uncertainty estimates (like Wilson intervals or McNemar\'s test for paired comparisons).',
      category: 'Reliability',
      difficulty: 'Interview',
    },
  ],
  summary: {
    bullets: [
      'Wengrow\'s Law: assume your LLM app will fail in unexpected ways in production and instrument traces from day one.',
      'Traditional software tests break because AI apps have many right answers, competing quality dimensions, language-based judging, silent pipeline failures, and non-determinism even at `temperature=0`.',
      'Always choose the cheapest reliable eval layer: Code checks → LLM judges → Expert review → Business outcomes.',
      'Classic overlap metrics (BLEU/ROUGE/BERTScore) miss subtle factual inversions in chat.',
      'Combine pre-build hard limits with post-build error analysis, keeping humans firmly in the loop.',
    ],
    nextModuleBridge:
      'Now that you know how to choose the right kind of eval, Module 2 walks you through **Error Analysis**—reading real BeefCake traces line by line to discover exactly *how* your app fails before writing a single rubric.',
  },
  quickLearns: [
    { term: 'Wengrow\'s Law', takeaway: '100% chance your LLM app fails in unanticipated ways in production.' },
    { term: 'Silent Failure', takeaway: 'Broken retrieval or wrong tool calls hidden behind fluent, confident prose.' },
    { term: 'Pre-build Hard Limit', takeaway: 'Non-negotiable constraint known before building (schema, latency, policy window).' },
    { term: 'Emergent Failure', takeaway: 'Unexpected failure mode discovered only by reading real traces.' },
    { term: 'Eval Ladder', takeaway: 'Use code checks first, then aligned LLM judges, expert review, and business metrics.' },
    { term: 'Human-in-the-Loop', takeaway: 'Humans define quality and validate automated checks—they never get removed completely.' },
  ],
  checklist: [
    'List the 4 BeefCake Fitness products and how v1, v2, and v3 bot architectures differ.',
    'Explain the 4 reasons AI apps are harder to test than traditional software.',
    'Map at least 3 features in your own app (or the 5 exercise features) to the cheapest reliable eval layer.',
    'Start Arize Phoenix locally (`phoenix serve`) in a separate venv and open `http://localhost:6006`.',
    'Run `python scripts/phoenix_demo.py` and inspect your first trace inside the `beefcake-support-bot` project.',
  ],
};
