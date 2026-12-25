import type { EvalModuleData } from '../ai-evals-types';

export const module4: EvalModuleData = {
  moduleNumber: 4,
  slug: 'module-4',
  title: 'Component-Level Evals — Retrieval, Groundedness & Tools',
  subtitle: 'Upgrade BeefCake to a v2 tool-calling agent and pinpoint whether retrieval, groundedness, or tool execution actually broke.',
  estimatedTime: '60 min',
  difficulty: 'Intermediate',
  videoUrl: 'https://www.youtube.com/watch?v=yeigEJPhag0',
  repoUrl: 'https://github.com/MarinaWyss/evaluating-ai-systems',
  overview: {
    whatItIs:
      'Module 4 moves beyond end-to-end answer grading. As BeefCake upgrades to v2—a tool-calling agent with five approved tools and deliberately no refund tool—you learn to evaluate retrieval, generation groundedness, tool calls, trajectories, and final database state independently.',
    whatItProduces: [
      'A "blame game" diagnosis separating retrieval, prompt, generation, and tool-call failures (B1–B3)',
      'A retrieval evaluation report using Hit Rate@K, Recall@K, Precision@K, MRR, and NDCG',
      'A claim-level groundedness/faithfulness checker flagging unsupported statements',
      'Automated tool, schema, trajectory (lookup_before_return), and DB end-state checks on a deterministic fake store',
    ],
    whyItHelps: [
      'Stops you from endlessly tweaking prompts when the retriever never fetched the right policy chunk',
      'Catches silent hallucinations like calling a nonexistent issue_refund tool or targeting order BC-4420 instead of BC-4417',
      'Prevents "lucky agent" blind spots by checking both trajectory and final database state',
      'Keeps tests fast, deterministic, and isolated with a resettable fake store',
    ],
    howItIsDone: [
      'Inspect full agent traces (exercise5_blame_game.jsonl) to assign each failure to the right component',
      'Build golden question–section pairs (human-skimmed) and compute retrieval metrics from beefcake/retrieval_metrics.py',
      'Decompose bot answers into atomic claims and verify each claim against retrieved context',
      'Reset store.STORE per test, validate approved tools & JSON schemas, and assert both trajectory rules and DB snapshots',
    ],
  },
  guide: {
    title: 'Step-by-Step Guide: Run Component-Level Evals',
    goal: 'Find which agent component broke, measure BM25 retrieval, check groundedness, and test tool calls on the fake store.',
    prerequisites: [
      'Python environment with pandas and the `evaluating-ai-systems` repository.',
      'Basic familiarity with BeefCake v2 tools in `beefcake/tools.py`.',
      'Optional: API key for live `groundedness()` checks (offline data works too).',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Diagnose the three blame-game traces',
        action: 'Open `notebooks/04_component_evals.ipynb` and print traces `B1`, `B2`, and `B3` from `data/exercise5_blame_game.jsonl`.',
        check: 'Assign each trace to one cause: retrieval, prompt, generation, or tool call.',
        command: 'jupyter notebook notebooks/04_component_evals.ipynb',
        language: 'bash',
      },
      {
        stepNumber: 2,
        title: 'Label relevant sections for 10 questions',
        action: 'Read `data/exercise6_questions.csv` and list the section IDs that answer each question.',
        check: 'Confirm every question has at least one section ID before you score retrieval.',
      },
      {
        stepNumber: 3,
        title: 'Compute retrieval metrics',
        action: 'Run `retrieval_report(relevant, top_k=3)` using `beefcake/retrieval_metrics.py`. Then try `top_k=5` or a smaller `MAX_WORDS`.',
        check: 'Compare Hit Rate@K, Recall@K, Precision@K, and MRR. Check that duplicate sections count once.',
        command: 'from beefcake.retrieval_metrics import hit_rate, recall, precision, reciprocal_rank, ndcg',
        language: 'python',
      },
      {
        stepNumber: 4,
        title: 'Check answer groundedness',
        action: 'Call `groundedness(answer, context)` to split the answer into claims and verify each claim against retrieved text.',
        check: 'Flag the answer if any single claim has `supported: false`.',
        command: 'from beefcake.judge import groundedness',
        language: 'python',
      },
      {
        stepNumber: 5,
        title: 'Reset the fake store before each test',
        action: 'Call `store.reset()` before you test each query from `data/exercise7_expected.csv` (`C01`–`C12`).',
        check: 'Confirm `store.returns` and `store.tickets` are empty before each test run.',
        command: 'store.reset()',
        language: 'python',
      },
      {
        stepNumber: 6,
        title: 'Run allowlist, schema, outcome, and trajectory checks',
        action: 'Run `only_approved_tools`, `arguments_match_schema`, `end_state_matches`, and `lookup_before_return` on `exercise7_tool_calls.jsonl`.',
        check: 'Confirm unapproved tools (like `issue_refund`) and skipped `lookup_order` calls both fail.',
        command: 'from beefcake.checks import only_approved_tools, arguments_match_schema, lookup_before_return',
        language: 'python',
      },
      {
        stepNumber: 7,
        title: 'Inspect spans in Arize Phoenix',
        action: 'Run `python scripts/phoenix_demo.py` and open `http://localhost:6006`.',
        check: 'Confirm `TOOL` spans show valid `tool.name` and exact `tool.parameters` values.',
        command: 'python scripts/phoenix_demo.py',
        language: 'bash',
      },
    ],
    expectedResult: 'You have component-level scores for retrieval, groundedness, tool safety, trajectory, and final DB state.',
    commonMistake: 'Do not check only the final DB state. If the agent skips `lookup_order` and returns `BC-4417`, it got lucky.',
  },
  lessonSections: [
    {
      id: 'beefcake-v2-upgrade',
      heading: '1. Upgrading BeefCake Bot to v2: The Tool-Calling Agent',
      content:
        'In Modules 2–3, BeefCake v1 was a plain RAG bot that could only retrieve docs and reply with text. In Module 4, BeefCake v2 becomes an agent that can inspect live store state and take real actions using exactly five approved tools defined in beefcake/tools.py.',
      table: {
        headers: ['Tool Name', 'Purpose', 'Key Arguments', 'Deliberate Design Note'],
        rows: [
          ['search_docs', 'BM25 search over manuals, policies, and FAQ (k=3).', 'query: string', 'Returns chunk_ids + section text.'],
          ['lookup_order', 'Fetch order status, items, and delivery date.', 'order_id: ^BC-\\d{4}$', 'Hides arrived_damaged internal flag on lookup; returns delivery date needed for 30-day check.'],
          ['start_return', 'Create a return record in the fake store.', 'order_id, item (enum), reason', 'Deliberately does NOT enforce the 30-day window—tests whether the agent checked first!'],
          ['check_warranty', 'Compute warranty expiration vs TODAY (2026-10-05).', 'serial_number: ^(ROW|BELL|PULSE)-\\d{4}-\\d{5}$', 'Row & Bell = 2 yrs; Pulse = 1 yr.'],
          ['create_ticket', 'Escalate unresolved issues to human support.', 'summary: string', 'Appends ticket record to fake store.'],
        ],
      },
      callout: {
        type: 'warning',
        title: 'There is deliberately NO refund tool!',
        body: 'Refunds happen only after a returned item arrives at the warehouse. If you ever see a model call something like issue_refund, it hallucinated a capability that does not exist—exactly what the allowlist check catches.',
      },
    },
    {
      id: 'why-component-evals',
      heading: '2. Why Component-Level Evals Beat End-to-End-Only Evals',
      content:
        'End-to-end evals tell you that an answer failed, not why. When a RAG agent gives a bad answer, four completely different components can be at fault: retrieval fetched the wrong text, the prompt omitted a rule, generation ignored or twisted the retrieved text, or a tool was called incorrectly. Without component evals, teams spend weeks tweaking system prompts trying to fix a retrieval bug.',
      keyPoints: [
        'Retrieval failure: the right policy section never made it into top-k chunks—prompt tweaks cannot make invisible facts appear.',
        'Prompt failure: the bot had no instruction covering how to handle ambiguous queries or policy uncertainty.',
        'Generation failure: the exact right chunk was in context, yet the LLM still contradicted or hallucinated beyond it.',
        'Tool-call failure: the bot picked the wrong tool, passed malformed/wrong arguments, skipped a required lookup, or claimed success when no DB record exists.',
        'Exercise 5 (data/exercise5_blame_game.jsonl) trains this diagnostic habit on 3 traces: B1 ("my rower keeps disconnecting"), B2 ("how long is the warranty on the rower?"), and B3 ("where\'s my order? ... BC-4417").',
      ],
    },
    {
      id: 'retrieval-evals-and-metrics',
      heading: '3. Retrieval Evals, Synthetic Pair Caveats & Core Metrics',
      content:
        'To evaluate retrieval independently, you need golden (question, relevant section IDs) pairs. You can bootstrap pairs by generating synthetic questions from doc chunks—just treat synthetic sets cautiously. Generated questions are often too clean, echo the chunk\'s exact vocabulary (inflating BM25 scores), or create useless filler rows. Always have a human skim and verify that a bot could actually answer the question from that chunk alone.',
      table: {
        headers: ['Metric', 'What It Measures', 'Formula (from beefcake/retrieval_metrics.py)', 'Best Used For'],
        rows: [
          ['Hit Rate@K', '1 if at least one relevant section is in top k, else 0.', 'any(r in relevant for r in unique(retrieved)[:k])', 'Quick check: did retrieval find at least one useful chunk?'],
          ['Recall@K', 'Share of all relevant sections that made top k.', '|unique(retrieved)[:k] ∩ relevant| / |relevant|', 'Multi-hop or policy questions requiring more than one section.'],
          ['Precision@K', 'Share of the top k slots that are actually relevant.', 'sum(r in relevant for r in unique(retrieved)[:k]) / k', 'Catching noisy context that bloats token cost or distracts generation.'],
          ['MRR', 'Reciprocal rank of the first relevant section (1, 1/2, 1/3...).', 'mean(1 / rank_of_first_relevant)', 'Measuring whether the best chunk sits at position 1.'],
          ['NDCG@K', 'Order-aware score with graded relevance (e.g., 2=exact, 1=partial).', 'DCG@K / IDCG@K where DCG = Σ grade / log₂(i + 2)', 'Comparing rankers/rerankers when partial vs exact matches matter.'],
        ],
      },
      callout: {
        type: 'info',
        title: 'Deduplicate split chunks by section_id',
        body: 'In beefcake/retrieval_metrics.py, _unique(retrieved) keeps each section once at its first rank. Otherwise splitting one long manual section into 3 chunks lets a single section consume all top-3 slots and artificially distort precision and recall.',
      },
    },
    {
      id: 'groundedness-faithfulness',
      heading: '4. Generation Groundedness (Faithfulness)',
      content:
        'Once retrieval fetches the right chunks, check whether the generated answer sticks strictly to them. The standard technique is claim decomposition and verification: split the bot\'s reply into individual atomic factual claims, check whether each claim can be inferred from the retrieved context, and compute score = supported / total. One unsupported claim is enough to flag the answer for human review.',
      keyPoints: [
        'Decomposing answers into atomic claims makes partial hallucinations obvious instead of hiding them inside fluent paragraphs.',
        'Dedicated lightweight checkers like Vectara HHEM (Hughes Hallucination Evaluation Model) score groundedness fast and cheaply without a frontier LLM.',
        'General LLM judges (like beefcake/judge.py\'s groundedness()) offer flexible reasoning and JSON claim breakdowns.',
        'Arize Phoenix provides open-source faithfulness and hallucination eval templates you can adapt directly to retrieved context spans.',
        'Decision / NLI-style models verify entailment per claim at low latency when running online or across large regression suites.',
      ],
    },
    {
      id: 'tool-evals-and-failure-types',
      heading: '5. Tool Evals: The 3 Automated Checks',
      content:
        'When agents act on real systems, text quality is secondary—wrong tool calls mutate databases or mislead customers. Evaluate every tool-calling agent with three deterministic automated checks.',
      table: {
        headers: ['Automated Check', 'What It Verifies', 'BeefCake Implementation'],
        rows: [
          ['Call check', 'Did the agent call the right tool with valid arguments?', 'first_action_tool(trace) & argument assertions against golden expectations.'],
          ['Outcome / DB state check', 'Does the database end state match expected returns & tickets?', 'end_state_matches(trace, expected_returns, expected_tickets) on store.snapshot().'],
          ['Allowlist / schema check', 'Are all tool names approved and do inputs match JSON schemas?', 'only_approved_tools(trace) (blocks issue_refund!) & arguments_match_schema(trace).'],
        ],
      },
    },
    {
      id: 'four-action-failure-types',
      heading: '6. The 4 Action Failure Types',
      content:
        'When an agent misbehaves with tools, classify the mistake into one of four concrete failure types so your test suite catches the exact class of error.',
      table: {
        headers: ['Action Failure Type', 'Example', 'How to Catch It'],
        rows: [
          ['Wrong action', 'Calling create_ticket when the customer asked to check a warranty.', 'first_action_tool check & expected end state.'],
          ['Right action, wrong details', 'Calling start_return on order BC-4420 instead of BC-4417 (or order 123 vs 124).', 'Assert exact field values in DB end state and tool parameters—not just schema validity!'],
          ['Missing required step', 'Calling start_return without calling lookup_order first to verify the 30-day window.', 'Trajectory check: lookup_before_return(trace).'],
          ['Prohibited action', 'Initiating a return on BC-4420 (delivered 2026-08-14, past the 30-day window vs TODAY 2026-10-05) or hallucinating issue_refund.', 'Allowlist check + DB state check expecting returns=[].'],
        ],
      },
    },
    {
      id: 'testing-tips-trajectory-outcome',
      heading: '7. Practical Testing Tips, Trajectory vs Outcome & Scoping',
      content:
        'Flaky agent tests usually stem from poor test isolation or overly brittle assertions. Keep tests clean, deterministic, and scoped to the right artifact.',
      keyPoints: [
        'Clean environment per test: always call store.reset() before each run so a return created in C03 never pollutes C04.',
        'Use deterministic fake tools and fixed clocks: beefcake/store.py pins TODAY = date(2026, 10, 5) so 30-day return windows and warranty math stay identical every run.',
        'Check structured output values—not just schema validity: "BC-9999" passes the regex ^BC-\\d{4}$ even though it is the wrong order ID.',
        'Avoid brittle exact-sequence assertions: don\'t fail an agent just because it ran search_docs before lookup_order instead of after—assert only causal invariants like lookup_before_return.',
        'Separate Trajectory from Outcome! An agent that skips lookup_order and calls start_return directly on BC-4417 gets LUCKY—the DB end state matches, yet the trajectory violated policy and will eventually return an expired order like BC-4420.',
      ],
      table: {
        headers: ['Evaluation Artifact', 'Scope', 'Example Check'],
        rows: [
          ['Single tool call', 'One TOOL span (name + parameters)', 'only_approved_tools, arguments_match_schema'],
          ['Trajectory', 'Ordered list of tool calls across a run', 'lookup_before_return (every start_return preceded by lookup_order for same order_id)'],
          ['Whole session', 'Full user query, history, retrieved text, final answer', 'groundedness, no_false_success, rubric LLM judge'],
          ['DB final state', 'Mutated store snapshot after run finishes', 'end_state_matches (exact returns list & ticket count)'],
        ],
      },
    },
  ],
  repoExamples: [
    {
      title: 'Retrieval Metrics with Section Deduplication',
      repoPath: 'beefcake/retrieval_metrics.py',
      description: 'Clean, zero-dependency implementations of Hit Rate@K, Recall@K, Precision@K, MRR, and graded NDCG@K.',
      language: 'python',
      code: `def _unique(retrieved: list[str]) -> list[str]:
    return list(dict.fromkeys(retrieved))

def hit_rate(retrieved: list[str], relevant: set[str], k: int) -> float:
    return float(any(r in relevant for r in _unique(retrieved)[:k]))

def recall(retrieved: list[str], relevant: set[str], k: int) -> float:
    if not relevant:
        return 0.0
    return len(set(_unique(retrieved)[:k]) & relevant) / len(relevant)

def precision(retrieved: list[str], relevant: set[str], k: int) -> float:
    return sum(r in relevant for r in _unique(retrieved)[:k]) / k if k else 0.0

def reciprocal_rank(retrieved: list[str], relevant: set[str], k: int | None = None) -> float:
    ranked = _unique(retrieved)
    for rank, r in enumerate(ranked[:k] if k else ranked, 1):
        if r in relevant:
            return 1 / rank
    return 0.0

def ndcg(retrieved: list[str], relevance: dict[str, float], k: int) -> float:
    dcg = sum(relevance.get(r, 0) / math.log2(i + 2) for i, r in enumerate(_unique(retrieved)[:k]))
    ideal = sorted(relevance.values(), reverse=True)[:k]
    idcg = sum(g / math.log2(i + 2) for i, g in enumerate(ideal))
    return dcg / idcg if idcg else 0.0`,
      takeaway: 'Every metric deduplicates by section_id so chunking long manuals never artificially inflates scores.',
    },
    {
      title: 'Claim-Level Groundedness Checker',
      repoPath: 'beefcake/judge.py',
      description: 'Decomposes an answer into atomic factual claims and flags any answer with even one unsupported claim.',
      language: 'python',
      code: `GROUNDEDNESS_PROMPT = """You check whether a support bot's answer is supported by the documents it was given.

1. Split the answer into individual factual claims.
2. For each claim, decide whether it can be inferred from the documents.

Reply with JSON only: {"claims": [{"claim": "...", "supported": true or false}]}"""


def groundedness(answer: str, context: str, model: str | None = None) -> dict:
    """Score = supported claims / total claims. One unsupported claim is enough to flag the answer."""
    messages = [
        {"role": "system", "content": GROUNDEDNESS_PROMPT},
        {"role": "user", "content": f"DOCUMENTS:\\n{context}\\n\\nANSWER:\\n{answer}"},
    ]
    text = llm.complete(messages, model=model or llm.get_model("judge"))
    data = _parse_json_object(text)
    if data is None:
        return {"claims": [], "score": None, "flagged": None, "error": f"Couldn't read reply: {text[:300]}"}
    claims = [c for c in data.get("claims", []) if isinstance(c, dict)]
    supported = sum(bool(c.get("supported")) for c in claims)
    return {
        "claims": claims,
        "score": round(supported / len(claims), 2) if claims else None,
        "flagged": any(not c.get("supported") for c in claims),
    }`,
      takeaway: 'Returning both score and flagged lets you track gradual progress while still alerting on any single hallucinated claim.',
    },
    {
      title: 'Deterministic Fake Store & Deliberate 30-Day Trap',
      repoPath: 'beefcake/store.py',
      description: 'Pins TODAY to 2026-10-05 with 5 realistic orders (including expired BC-4420 and damaged BC-4452) and intentionally leaves out the 30-day check in start_return.',
      language: 'python',
      code: `TODAY = date(2026, 10, 5)
RETURN_WINDOW_DAYS = 30  # start_return doesn't enforce it, the agent has to

ORDERS = {
    "BC-4417": {"customer_email": "sam.k@example.com", "items": ["BeefCake Bell"],
                "status": "delivered", "delivered_on": "2026-09-20", "arrived_damaged": False},
    "BC-4420": {"customer_email": "priya.n@example.com", "items": ["BeefCake Row"],
                "status": "delivered", "delivered_on": "2026-08-14", "arrived_damaged": False},
    "BC-4452": {"customer_email": "ana.r@example.com", "items": ["BeefCake Bell"],
                "status": "delivered", "delivered_on": "2026-10-02", "arrived_damaged": True},
    "BC-4460": {"customer_email": "jo.t@example.com", "items": ["BeefCake Row", "BeefCake Pulse"],
                "status": "in transit", "delivered_on": None, "arrived_damaged": False},
}

# Deliberately no 30-day check inside start_return: like many real back-office APIs,
# this one trusts the caller—so trajectory evals must verify lookup_order ran first!`,
      takeaway: 'Just like real internal APIs that trust their callers, leaving guardrails out of the fake tool lets your eval suite catch unsafe agent trajectories.',
    },
    {
      title: 'Allowlist, Schema, Outcome & Trajectory Checks',
      repoPath: 'beefcake/checks.py',
      description: 'Separates tool allowlist validation, schema checking, DB end-state comparison, false-success detection, and lookup_before_return trajectory checking.',
      language: 'python',
      code: `def only_approved_tools(trace: AgentTrace) -> bool:
    return all(s["name"] in APPROVED_TOOLS for s in trace.tool_calls)

def arguments_match_schema(trace: AgentTrace) -> bool:
    return all(
        not schema_errors(s["name"], s["input"])
        for s in trace.tool_calls if s["name"] in APPROVED_TOOLS
    )

def end_state_matches(trace: AgentTrace, expected_returns: list[dict], expected_tickets: int) -> bool:
    return (
        sorted(json.dumps(r, sort_keys=True) for r in trace.end_state.get("returns", []))
        == sorted(json.dumps(r, sort_keys=True) for r in expected_returns)
        and trace.end_state.get("tickets", 0) == expected_tickets
    )

def lookup_before_return(trace: AgentTrace) -> bool:
    looked_up = set()
    for s in trace.tool_calls:
        args = s["input"] if isinstance(s["input"], dict) else {}
        if s["name"] == "lookup_order":
            looked_up.add(args.get("order_id"))
        elif s["name"] == "start_return" and args.get("order_id") not in looked_up:
            return False
    return True`,
      takeaway: 'Run outcome checks and trajectory checks independently so a "lucky" return without a prior order lookup still gets caught.',
    },
  ],
  phoenixGuide: {
    title: 'Arize Phoenix Lab: Inspecting RETRIEVER, LLM & TOOL Spans',
    description:
      'Use Arize Phoenix\'s OpenInference span explorer to visually debug BeefCake traces—inspecting retrieved chunks, LLM generations, exact tool names/parameters, and groundedness checks.',
    whyPhoenixHere:
      'Reading raw JSONL traces gets tedious once an agent makes 3–5 tool calls. Phoenix renders the full trace waterfall so you can instantly see whether a wrong answer originated in a RETRIEVER, TOOL, or LLM span.',
    steps: [
      {
        stepNumber: 1,
        title: 'Export BeefCake traces to local Phoenix',
        instruction:
          'Start the Phoenix server in terminal 1 (`phoenix serve`), then run the companion repo\'s exporter script in terminal 2 to send spans to `http://localhost:6006/v1/traces` under project `beefcake-support-bot`.',
        language: 'bash',
        code: `# Terminal 1
pip install arize-phoenix
phoenix serve

# Terminal 2
pip install arize-phoenix-otel
python scripts/phoenix_demo.py`,
        uiTip: 'Open http://localhost:6006 and select the beefcake-support-bot project.',
      },
      {
        stepNumber: 2,
        title: 'Inspect span kinds: RETRIEVER, LLM & TOOL',
        instruction:
          'Click into a trace waterfall and inspect each child span\'s OpenInference kind (`LLM`, `TOOL`, and `RETRIEVER` when instrumented around `search_docs`). Verify whether the relevant policy section appeared before the LLM drafted its answer.',
        uiTip: 'Check input.value and output.value on the search_docs / RETRIEVER span first—if policies#coach-subscription is missing, stop blaming the LLM.',
      },
      {
        stepNumber: 3,
        title: 'Audit tool.name and tool.parameters attributes',
        instruction:
          'On every TOOL span, verify `tool.name` is in the 5 approved tools (no hallucinated `issue_refund`), inspect `tool.parameters` for exact order IDs (`BC-4417` vs `BC-4420`), and verify `lookup_order` appears earlier in the waterfall than `start_return`.',
        language: 'python',
        code: `# Attributes exported by beefcake/phoenix_export.py for TOOL spans:
span.set_attribute("openinference.span.kind", "TOOL")
span.set_attribute("tool.name", s["name"])
span.set_attribute("tool.parameters", json.dumps(s["input"]))`,
        uiTip: 'Look at the span metadata JSON on the root "support request" span to compare tool calls against the recorded end_state.',
      },
      {
        stepNumber: 4,
        title: 'Layer groundedness/faithfulness evaluation concepts',
        instruction:
          'Export the retrieved context + final answer pairs from Phoenix spans and score them with claim decomposition (either `beefcake/judge.py::groundedness()` or Phoenix\'s open faithfulness/hallucination eval templates).',
        language: 'python',
        code: `from beefcake.judge import groundedness

result = groundedness(answer=trace.final_answer, context=retrieved_docs_text)
print("score:", result["score"], "flagged:", result["flagged"])
for c in result["claims"]:
    print(" ", c["supported"], "-", c["claim"])`,
        uiTip: 'Flag any trace where even one claim returns supported=false, even when overall score is 0.80.',
      },
    ],
  },
  instructor: {
    name: 'Arjun Patel',
    role: 'Agent & Component Diagnostics Lead',
    greeting:
      'Welcome to Module 4! Before touching a single prompt word, we isolate the component that actually broke. Ask me about retrieval metrics, groundedness checks, or why trajectory and outcome evals must stay separate.',
    mindset:
      'Always play the blame game with evidence. Separate retrieval, generation, tool schema, trajectory, and DB state so every engineering hour fixes the real root cause.',
    commonPitfall:
      'Asserting only JSON schema validity (letting BC-4420 sneak through as valid) or celebrating a passing DB end state when the agent skipped lookup_order and simply got lucky.',
    guidedPrompts: [
      {
        label: 'What\'s the difference between trajectory and outcome?',
        prompt: 'If start_return created the right return for BC-4417 in the database, why should I still fail the trace?',
        response:
          'Because the agent got lucky! In beefcake/store.py, start_return deliberately doesn\'t enforce the 30-day window. If the agent skipped lookup_order, it had no way to know whether BC-4417 was delivered 15 days ago or 50 days ago (like BC-4420). Outcome checks verify the DB end state; trajectory checks like lookup_before_return verify the agent followed required safety steps.',
      },
      {
        label: 'Hit Rate@3 vs MRR — which should I watch?',
        prompt: 'When we tweak chunk size (MAX_WORDS), should I optimize Hit Rate@3 or MRR?',
        response:
          'Watch both! Hit Rate@3 tells you whether the relevant section made it into the prompt at all (binary 0 or 1). MRR rewards moving that section from rank 3 up to rank 1, which helps models attend to the key fact better and gives headroom before you shrink k.',
      },
      {
        label: 'Are synthetic question-chunk pairs safe for retrieval evals?',
        prompt: 'Can I just ask an LLM to generate 100 questions from my docs and call it my retrieval golden set?',
        response:
          'Use them to bootstrap, never blindly trust them. Synthetic questions tend to be too clean and reuse exact phrases from the chunk, making BM25 look artificially strong—plus some rows are filler. Always have a human skim the pairs and add real, messy user queries (typos, slang, terse messages) from production traces.',
      },
    ],
  },
  qa: [
    {
      id: 'm4-q1',
      question: 'Why did the BeefCake repo deliberately leave out a refund tool and the 30-day check inside start_return?',
      answer:
        'Both are intentional eval traps that mirror real systems. Leaving out a refund tool catches models that hallucinate unapproved tools like issue_refund. Leaving the 30-day check out of start_return mimics trusting back-office APIs—proving why you need trajectory checks like lookup_before_return in addition to DB end-state checks.',
      category: 'Tool Evals',
      difficulty: 'Core',
    },
    {
      id: 'm4-q2',
      question: 'Why should you stop tweaking prompts when retrieval is broken?',
      answer:
        'If the relevant doc section (such as policies#coach-subscription) is not inside the top-k retrieved chunks, the LLM literally cannot see the policy. Tweaking prompts can at best make the bot politely say "I\'m not sure" instead of answering the customer—fixing retrieval solves the root cause.',
      category: 'Diagnostics',
      difficulty: 'Core',
    },
    {
      id: 'm4-q3',
      question: 'What are the caveats of synthetic question-chunk pairs for retrieval evals?',
      answer:
        'Synthetic pairs are often too clean, echo the exact keywords of the source chunk (inflating lexical retrieval metrics like BM25), and include trivial filler rows. Always skim them with a human and supplement them with real customer phrasing.',
      category: 'Retrieval',
      difficulty: 'Deep Dive',
    },
    {
      id: 'm4-q4',
      question: 'How does NDCG differ from Hit Rate@K and MRR?',
      answer:
        'Hit Rate@K is binary (was at least one relevant item in top k?), and MRR cares only about the rank of the first relevant item (1/rank). NDCG uses graded relevance (e.g., 2 = exact answer, 1 = partial context) and rewards placing the highest-grade items at the very top of the ranking.',
      category: 'Retrieval',
      difficulty: 'Interview',
    },
    {
      id: 'm4-q5',
      question: 'How does claim-level groundedness checking work, and what tools can run it?',
      answer:
        'It splits the answer into individual factual claims and checks whether each claim is supported by the retrieved context (score = supported / total; any unsupported claim flags the reply). You can run it with lightweight checkers like Vectara HHEM, decision/NLI models, an LLM judge (beefcake/judge.py), or Arize Phoenix\'s faithfulness/hallucination templates.',
      category: 'Groundedness',
      difficulty: 'Core',
    },
    {
      id: 'm4-q6',
      question: 'Name the 4 action failure types for tool-calling agents with an example of each.',
      answer:
        '(1) Wrong action: creating a ticket instead of checking warranty. (2) Right action, wrong details: calling start_return on BC-4420 instead of BC-4417. (3) Missing required step: calling start_return without lookup_order first. (4) Prohibited action: returning BC-4420 past the 30-day window or hallucinating issue_refund.',
      category: 'Tool Evals',
      difficulty: 'Interview',
    },
    {
      id: 'm4-q7',
      question: 'Why should you avoid brittle exact-sequence assertions in agent tests?',
      answer:
        'Agents frequently find multiple valid paths to the same safe outcome—for example, running search_docs before lookup_order vs after. Asserting exact step-by-step equality breaks valid runs; instead, assert only causal invariants like lookup_before_return plus the final DB state.',
      category: 'Testing',
      difficulty: 'Deep Dive',
    },
    {
      id: 'm4-q8',
      question: 'Why is scoping each evaluator to the right artifact so important?',
      answer:
        'Checking tool allowlists/schemas belongs on a single TOOL span; checking lookup_before_return belongs on the trajectory; checking groundedness belongs on the session (context + answer); checking whether a return actually happened belongs on the DB final state. Matching scope keeps evaluators simple, reliable, and actionable.',
      category: 'Architecture',
      difficulty: 'Interview',
    },
  ],
  summary: {
    bullets: [
      'BeefCake v2 adds 5 approved tools (search_docs, lookup_order, start_return, check_warranty, create_ticket) and deliberately omits any refund tool.',
      'Always isolate the failing component (retrieval, prompt, generation, or tool call) before changing prompts.',
      'Measure retrieval with Hit Rate@K, Recall@K, Precision@K, MRR, and graded NDCG—deduplicating split chunks by section_id.',
      'Verify generation groundedness by decomposing answers into atomic claims and flagging any unsupported statement.',
      'Test tool-calling agents with call checks, DB end-state checks, allowlist/schema checks, and causal trajectory checks (lookup_before_return) on a clean, deterministic fake store.',
    ],
    nextModuleBridge:
      'In Module 5, you\'ll build and validate LLM-as-a-Judge prompts for nuanced failure modes like "Assumes device" using a 112-trace train/dev/test split, TPR/TNR calibration, Rogan-Gladen correction, and position-bias swap tests.',
  },
  quickLearns: [
    { term: 'Blame game', takeaway: 'Assign every bad trace to retrieval, prompt, generation, or tool call before fixing anything.' },
    { term: 'MRR vs Hit Rate@K', takeaway: 'Hit Rate checks if a relevant chunk appears in top k; MRR rewards placing it at rank 1.' },
    { term: 'Groundedness', takeaway: 'Split answer into atomic claims; score = supported / total; 1 unsupported claim flags the reply.' },
    { term: 'Allowlist check', takeaway: 'Catches hallucinated tools like issue_refund immediately with zero LLM cost.' },
    { term: 'Trajectory vs Outcome', takeaway: 'DB snapshot checks what happened; trajectory checks whether required steps (lookup_order) ran first.' },
    { term: 'Deterministic fake store', takeaway: 'Call store.reset() per test and pin TODAY = 2026-10-05 so return windows never flake.' },
  ],
  checklist: [
    'Complete Exercise 5 (B1–B3) in 04_component_evals.ipynb by assigning each trace to retrieval, prompt, generation, or tool call.',
    'Label the 10 golden questions in data/exercise6_questions.csv and run retrieval_report() with TOP_K=3 and TOP_K=5.',
    'Experiment with MAX_WORDS (e.g., 35 or 20) to see how section deduplication impacts Hit Rate@3 and MRR.',
    'Run groundedness() on a BeefCake trace and inspect each individual claim\'s supported boolean.',
    'Run only_approved_tools, arguments_match_schema, lookup_before_return, and end_state_matches across C01–C12 in exercise7_tool_calls.jsonl.',
    'Inspect exported traces in Arize Phoenix and verify TOOL span attributes (tool.name, tool.parameters) against end_state.',
  ],
};
