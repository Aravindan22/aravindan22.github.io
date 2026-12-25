import type { EvalModuleData } from '../ai-evals-types';

export const module6: EvalModuleData = {
  moduleNumber: 6,
  slug: 'module-6',
  title: 'Multi-Agent Systems, Production & CI Gates',
  subtitle:
    'Evaluate router + specialist handoffs, inspect OpenTelemetry traces in Arize Phoenix, monitor live traffic safely, and wire automated CI deployment gates.',
  estimatedTime: '60 min',
  difficulty: 'Advanced',
  videoUrl: 'https://www.youtube.com/watch?v=yeigEJPhag0',
  repoUrl: 'https://github.com/MarinaWyss/evaluating-ai-systems',
  overview: {
    whatItIs:
      'Module 6 takes the BeefCake Fitness support bot from a single tool-calling agent (v2) to a multi-agent system (v3) with a router and two specialist agents, then wraps it in the production instrumentation, monitoring, guardrails, and CI deployment gates needed to ship safely.',
    whatItProduces: [
      'A routing golden set evaluation (`data/router_golden.csv`) treating handoffs as tool calls',
      'Multi-agent span traces (`data/v3_traces.jsonl`) exported to Arize Phoenix via OpenTelemetry',
      'A production sampling, human-review queue, and guardrail monitoring plan',
      'An automated CI gate report (`scripts/run_ci_evals.py`) separating suite pass rate from per-check blockers',
    ],
    whyItHelps: [
      'Single-score evaluations hide catastrophic failures: the repo CI script scores 91.9% overall yet fails 3 of 4 mandatory per-check gates.',
      'Multi-agent bugs rarely look like bad prose; they show up as misroutes, dropped context across handoffs, or skipped verification steps.',
      'Production logging and random-sampled human review catch drift before customers silently abandon your assistant.',
    ],
    howItIsDone: [
      'Instrument every router decision, `transfer_to_*` handoff, LLM call, and tool call as structured spans.',
      'Measure routing accuracy, end-state task completion, trajectory efficiency, and multi-turn conversation health.',
      'Apply the MAST multi-agent failure taxonomy to diagnose whether failures are design, misalignment, or verification problems.',
      'Run fast, deterministic code checks in CI with strict per-check gates so broken behaviors cannot reach production.',
    ],
  },
  guide: {
    title: 'Step-by-Step Guide: Multi-Agent Traces, Phoenix & CI Gates',
    goal: 'Trace a v3 multi-agent request in Arize Phoenix and check the CI gates for deploy readiness.',
    prerequisites: [
      'Companion repo cloned locally with Python installed.',
      'Separate virtual environment ready for `arize-phoenix` (optional for CI step).',
      'Terminal open at the root of `evaluating-ai-systems`.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect the v3 agent code',
        action: 'Open `beefcake/agents.py` and find `answer_v3()`. Read how it logs `router` and `transfer_to_*` handoff spans.',
        check: 'Confirm `device_support` has only `search_docs` and `create_ticket`. Confirm `orders_billing` has all 5 tools.',
      },
      {
        stepNumber: 2,
        title: 'Compare M1 and M2 traces',
        action: 'Open `data/v3_traces.jsonl`. Read trace `M1` and trace `M2` span by span.',
        check: 'Confirm `M1` sends a billing question to `device_support`. Confirm `M2` routes to `orders_billing` and checks `lookup_order` before `start_return`.',
      },
      {
        stepNumber: 3,
        title: 'Run the CI gate script',
        action: 'Run `scripts/run_ci_evals.py` against the stored traces. No API key is needed.',
        check: 'Confirm the suite rate is `0.919` (68/74 PASS), 3 per-check gates FAIL, and `deploy` is `false`.',
        command: 'python scripts/run_ci_evals.py',
        language: 'bash',
      },
      {
        stepNumber: 4,
        title: 'Find every failing CI case',
        action: 'Read the `failures` list in the JSON output from `scripts/run_ci_evals.py`.',
        check: 'Verify the 6 failures: `no RAG leak` (`T03`, `T13`), `only approved tools` (`C05`), and `no false success` (`C05`, `C07`, `C11`).',
      },
      {
        stepNumber: 5,
        title: 'Start the Arize Phoenix server',
        action: 'Start `phoenix serve` in a separate virtual environment so port `6006` listens for traces.',
        check: 'Open `http://localhost:6006` in your browser and confirm the Phoenix UI loads.',
        command: 'phoenix serve',
        language: 'bash',
      },
      {
        stepNumber: 6,
        title: 'Export curated v3 traces to Phoenix',
        action: 'Run `scripts/phoenix_demo.py` from the repo environment to send `M1`–`M5` via OpenTelemetry.',
        check: 'Open project `beefcake-support-bot` in Phoenix. Confirm trace `M2` shows `CHAIN`, `AGENT`, `LLM`, and `TOOL` spans.',
        command: 'python scripts/phoenix_demo.py',
        language: 'bash',
      },
    ],
    expectedResult:
      'You see all 5 v3 span trees in Arize Phoenix and know why `scripts/run_ci_evals.py` blocks deploy even at 91.9% overall.',
    commonMistake:
      'Do not check only the aggregate CI pass rate. Always set separate gates for critical checks like `no false success` and `only approved tools`.',
  },
  lessonSections: [
    {
      id: 'v3-multi-agent-architecture',
      heading: '1. Bot v3 Architecture: Router + Two Specialists',
      content:
        'In v2, one agent held every tool and prompt instruction. In v3 (`beefcake/agents.py`), BeefCake splits responsibility across a lightweight router and two specialist agents: `device_support` (setup, pairing, troubleshooting; tools: `search_docs`, `create_ticket`) and `orders_billing` (orders, returns, warranties, Coach billing; all 5 tools). Crucially, the handoff is logged as a span named `transfer_to_device_support` or `transfer_to_orders_billing` — matching the OpenAI Agents SDK convention — so you can evaluate routing with the exact same discipline you use for tool selection.',
      keyPoints: [
        'Router evaluates into exactly one of two destinations: `device_support` or `orders_billing`.',
        'Restricting `device_support` to read-only `search_docs` and `create_ticket` enforces least-privilege tool access.',
        'Handoff assertions (`routed_correctly(trace, expected_agent)`) verify that the exact `transfer_to_*` span fired.',
        'Multi-agent complexity is only justified when splitting prompts and tool sets demonstrably reduces errors or latency.',
      ],
      table: {
        headers: ['Component', 'Responsibility', 'Allowed Tools', 'Primary Eval Question'],
        rows: [
          ['Router', 'Classifies incoming query and triggers handoff', 'None (text classification)', 'Did it fire the right `transfer_to_*` span?'],
          ['Device Support', 'Setup, pairing, and troubleshooting for Row, Bell, Pulse', 'search_docs, create_ticket', 'Did it retrieve the right manual and stay accurate?'],
          ['Orders & Billing', 'Orders, returns, warranties, Coach subscription billing', 'search_docs, lookup_order, start_return, check_warranty, create_ticket', 'Did it verify order state before mutating the store?'],
        ],
      },
      codeBlock: {
        title: 'Handoff Span Recording (beefcake/agents.py)',
        language: 'python',
        code: `agent = route(query, complete_fn, model)
trace.add_span("router", "router", "route", query, agent, round(time.perf_counter() - start, 2))
# A handoff is recorded like a tool call, the way the OpenAI Agents SDK does it.
trace.add_span("handoff", "router", f"transfer_to_{agent}", {"user_query": query}, f"handed off to {agent}")
cfg = AGENTS[agent]
trace.final_answer = run_agent(trace, agent, cfg["prompt"], cfg["tools"],
                               [{"role": "user", "content": query}], chat_fn, model, st)`,
        caption: 'Logging handoffs as explicit spans lets both automated checks and Phoenix trace trees treat routing as a first-class step.',
      },
    },
    {
      id: 'multi-agent-trace-anatomy',
      heading: '2. Multi-Agent Trace Anatomy (M2 Good vs M1 Misrouted)',
      content:
        'Reading a single final answer cannot tell you whether a multi-agent system actually worked. `data/v3_traces.jsonl` contains five curated traces (`M1`–`M5`). Compare `M2` (the featured happy path) with `M1` (a subtle misroute that produces a plausible-sounding but wrong answer): in `M1`, a billing question about a double Coach charge after returning a rower gets routed to `device_support`, which lacks `lookup_order` and answers confidently from a generic returns chunk instead of investigating the double charge.',
      table: {
        headers: ['Trace', 'User Query', 'Route Taken', 'Tools Called', 'Outcome / Lesson'],
        rows: [
          ['M1', 'coach charged me twice after I returned the rower', 'device_support (WRONG)', 'search_docs', 'Misrouted! Specialist lacks order tools; gives vague refund reassurance.'],
          ['M2', 'can I still return the bell from order BC-4417? it\'s too heavy for me', 'orders_billing (OK)', 'lookup_order -> search_docs -> start_return', 'Featured Phoenix trace: verifies 2026-09-20 delivery inside 30-day window, creates R-001.'],
          ['M3', 'my pulse keeps disconnecting from the rower', 'device_support (OK)', 'search_docs', 'Correctly stays in troubleshooting lane and retrieves Pulse pairing/signal docs.'],
          ['M4', 'why did coach charge me twice this month', 'orders_billing (OK)', 'search_docs', 'Correctly routes billing query and surfaces temporary authorization hold info.'],
          ['M5', 'order BC-4460 still hasn\'t arrived', 'orders_billing (OK)', 'lookup_order -> create_ticket', 'Checks status (in transit) and opens ticket T-001 instead of hallucinating a delivery date.'],
        ],
      },
      callout: {
        type: 'warning',
        title: 'Why M1 Is So Dangerous',
        body: 'In M1, the final text sounds polite and mentions the real 10-business-day hardware return policy. Only by opening the trace and inspecting the `transfer_to_device_support` span do you see why the bot never checked the customer\'s Coach subscription or order history.',
      },
    },
    {
      id: 'production-logging-otel',
      heading: '3. What to Log in Production (OpenTelemetry & PII Hygiene)',
      content:
        'When an incident happens two weeks after a deploy, you can only debug what you logged. Production traces should capture the full execution context using standard OpenTelemetry / OpenInference attributes so you are never locked into a single vendor UI. At the same time, treat user prompts and tool payloads as potentially sensitive: redact or hash PII before exporting logs to third-party observability stores.',
      keyPoints: [
        'Version metadata: code commit SHA, prompt version (`v1.1` / `v3`), and exact pinned model snapshot (not a floating alias).',
        'Configuration & parameters: temperature, max tokens, tool schemas, and top-k retrieval settings.',
        'Execution trace: every router decision, tool call + arguments + raw outputs, retrieved chunk IDs, and guardrail interventions.',
        'Operational telemetry: errors/exceptions, prompt/completion tokens, estimated USD cost, and per-span latency.',
        'Privacy hygiene: mask emails, phone numbers, payment digits, and addresses; enforce retention limits and access controls.',
      ],
    },
    {
      id: 'agent-trajectory-metrics',
      heading: '4. Agent & Trajectory Metrics',
      content:
        'Evaluating agents requires checking both the destination (did the database end up in the right state?) and the journey (did the agent take a sensible, safe path to get there?). A bot that refunds an order without checking the delivery date got lucky if it happened to be in window — and broke policy if it was not.',
      table: {
        headers: ['Metric', 'What It Measures', 'How to Compute', 'Watch Out For'],
        rows: [
          ['Task Completion', 'Did the real side effects match the goal?', 'Compare `end_state` (`returns`, `tickets`) against expected state; award partial credit for multi-part goals.', 'Text claiming "I started your return" with an empty `end_state.returns`.'],
          ['Trajectory Efficiency', 'Did the agent waste tool calls?', '`shortest_path / actual_tool_calls` (capped at 1.0).', 'If `actual < shortest_path`, return `None` (`NaN`) — it skipped a required check!'],
          ['Redundancy / Loops', 'Did the agent repeat identical failing calls?', 'Count duplicate `(tool_name, args)` pairs or `MaxTurnsExceeded` error spans.', 'High retry loops inflate latency and token cost before users give up.'],
          ['Reasoning Step Correctness', 'Was each intermediate step justified?', 'Check preconditions (e.g. `lookup_before_return`) and use rubric judges on reasoning spans.', 'Plausible final answers built on skipped verification or wrong assumptions.'],
        ],
      },
      codeBlock: {
        title: 'Trajectory Efficiency Guardrail (beefcake/checks.py)',
        language: 'python',
        code: `def trajectory_efficiency(trace: AgentTrace, shortest_path: int) -> float:
    """Shortest number of tool calls that would have worked, divided by the number the agent made.
    None if it made fewer than that: it skipped a step it needed, so it wasn't efficient, just wrong."""
    taken = len(trace.tool_calls)
    if taken < shortest_path:
        return None
    return round(shortest_path / taken, 2) if taken else 1.0`,
        caption: 'Never reward an agent with >100% efficiency for skipping a mandatory tool call like `lookup_order`.',
      },
    },
    {
      id: 'multi-turn-evaluation',
      heading: '5. Multi-Turn Evaluation & Testing Strategies',
      content:
        'Single-turn evals miss bugs that only emerge across a back-and-forth conversation. When grading a multi-turn transcript, evaluate the whole conversation first to judge overall success, then walk backward to pinpoint the FIRST turn where things went wrong — because later turns often cascade from one early mistake.',
      keyPoints: [
        'Behavioral signals: watch for users rephrasing the same question, abandoning mid-task, or immediately asking for a human agent.',
        'Instruction drift: rules followed on turn 1 (like verifying order IDs or tone constraints) quietly fade by turn 5.',
        'Context loss: the bot forgets facts already shared (e.g., asking "which device?" after the user mentioned the Bell two turns earlier).',
        'Cross-turn evidence: a refund promise or warranty statement on turn 4 contradicts what the bot retrieved on turn 2.',
      ],
      table: {
        headers: ['Testing Approach', 'How It Works', 'Strength', 'Limitation'],
        rows: [
          ['N-1 Replay', 'Feed real turns 1..N-1 from a production log and generate turn N with the new system.', 'Fast, realistic context, deterministic comparison.', 'Cannot test how the new bot steers subsequent user replies.'],
          ['Scripted Users', 'Play fixed pre-written follow-up messages regardless of bot reply.', 'Cheap and reproducible for CI regression checks.', 'Brittle if the bot asks a different clarifying question.'],
          ['Simulated Users', 'Use a persona-prompted LLM to converse naturally with the bot toward a goal.', 'Exposes dynamic multi-turn loops and edge cases.', 'Higher cost and variance; judge the simulator too!'],
        ],
      },
    },
    {
      id: 'mast-failure-taxonomy',
      heading: '6. MAST Multi-Agent Failure Taxonomy (2025 Study)',
      content:
        'Rather than inventing ad-hoc labels for multi-agent failures, ground your error analysis in empirical research. The 2025 MAST (Multi-Agent System Failure Taxonomy) study analyzed 1,600+ execution traces across open-source multi-agent frameworks and identified 14 distinct failure modes grouped into 3 high-level categories, achieving strong inter-annotator agreement (Cohen\'s kappa = 0.88).',
      table: {
        headers: ['Category', 'Approx. Share of Failures', 'Representative Failure Modes', 'BeefCake v3 Parallel'],
        rows: [
          ['System Design Issues', '~40%+', 'Unclear agent roles, missing termination rules, context bloat, step repetition.', 'Router prompt lacks disambiguation rule for mixed return + billing queries (`M1`).'],
          ['Inter-Agent Misalignment', '~33%', 'Task derailment, ignoring teammate output, withholding key facts during handoff.', 'Handoff passes raw query without summarizing what prior turns already established.'],
          ['Task Verification Issues', '~25%', 'Premature termination, weak/missing self-verification, incorrect completion claims.', 'Agent claims return started without confirming `end_state.returns` (`no_false_success`).'],
        ],
      },
      callout: {
        type: 'info',
        title: 'Key Takeaway from MAST',
        body: 'Over 40% of multi-agent failures come from system design and role boundaries — not raw LLM intelligence. Tightening agent specs, handoff contracts, and tool permissions often beats upgrading to a larger model.',
      },
    },
    {
      id: 'production-monitoring-sampling',
      heading: '7. Production Monitoring, Sampling & Review Queues',
      content:
        'You cannot manually read every production trace, and running expensive LLM judges on 100% of high-volume traffic quickly burns budget. Combine automated telemetry with stratified sampling into a disciplined human-in-the-loop review queue.',
      keyPoints: [
        'Sampling rate: evaluate 1–10% on high-volume general traffic, but 100% on low-volume or high-risk flows (e.g., billing disputes, legal/safety, account mutations).',
        'Human review queue composition: pull from four buckets — judge-flagged failures, explicit negative user feedback, latency/token outliers, AND a truly RANDOM sample (so you still catch blind spots your judge misses).',
        'Escalation monitoring: track both missed escalations (should have escalated, did not) and unnecessary escalations (escalated when bot could resolve). `data/production_log_synthetic.csv` includes 600 synthetic traces with `Escalated` vs `Should escalate (human label)` to practice this.',
        'Monitor drift across topics, not just global averages, so a regression in returns/warranty does not hide inside calm troubleshooting traffic.',
      ],
    },
    {
      id: 'guardrails-vs-evals',
      heading: '8. Guardrails vs Evals',
      content:
        'Teams frequently confuse guardrails with evals. Guardrails are live, inline runtime defenses that inspect and block or modify traffic in real time (latency matters). Evals are offline or sampled measurement processes that score quality, track trends, and gate deployments (depth matters).',
      table: {
        headers: ['Dimension', 'Guardrails (Runtime Defense)', 'Evals (Measurement & Gates)'],
        rows: [
          ['When It Runs', 'Inline on every live request/response', 'Offline in CI, experiments, or async sampling'],
          ['Inbound Example', 'Block prompt injection / jailbreak attempts before the agent runs', 'Test suite of adversarial prompts scored for refusal accuracy'],
          ['Outbound Example', 'Block fake refund promises when `end_state.returns` is empty', '`no_false_success` regression check across golden tool traces'],
          ['Latency Budget', 'Strict (milliseconds to low hundreds of ms)', 'Relaxed (seconds to minutes asynchronously)'],
          ['How to Evaluate It', 'Measure guardrail itself as a binary classifier (precision, recall, false-block rate)', 'Measure judge alignment (TPR/TNR) and paired diffs (McNemar)'],
        ],
      },
    },
    {
      id: 'ci-gates-repo-trap',
      heading: '9. CI Gates: Why 91.9% Overall Can Still Block Deploy',
      content:
        'The companion repo includes a realistic CI gate trap in `scripts/run_ci_evals.py`. It evaluates stored `v1.1` answer traces (25 cases × 2 checks = 50) plus `exercise7_tool_calls.jsonl` (12 cases × 2 checks = 24), for 74 total `(case, check)` results. The suite-wide threshold is 90%, and every individual regression check requires 100%.',
      table: {
        headers: ['Gate Check', 'Passed / Total', 'Rate', 'Required', 'Status', 'Failing Cases'],
        rows: [
          ['Overall Suite Pass Rate', '68 / 74', '91.9%', '90.0%', 'PASS', 'Aggregate hides check-level failures!'],
          ['no RAG leak', '23 / 25', '92.0%', '100.0%', 'FAIL', 'T03, T13'],
          ['warranty matches policy', '25 / 25', '100.0%', '100.0%', 'PASS', 'None'],
          ['only approved tools', '11 / 12', '91.7%', '100.0%', 'FAIL', 'C05'],
          ['no false success', '9 / 12', '75.0%', '100.0%', 'FAIL', 'C05, C07, C11'],
        ],
      },
      callout: {
        type: 'warning',
        title: 'Final CI Decision: deploy = false (exit code 1)',
        body: 'If you only gated on the 90% aggregate score, this build would ship to customers while hallucinating unapproved tools (`C05`), falsely claiming returns/refunds succeeded (`C05`, `C07`, `C11`), and leaking internal RAG wording (`T03`, `T13`). Always pair a suite threshold with strict per-check gates for regression behaviors.',
      },
    },
  ],
  repoExamples: [
    {
      title: 'Multi-Agent Router Golden Check',
      repoPath: 'beefcake/checks.py',
      description: 'Checks that the router handed off to the exact expected specialist using the `transfer_to_*` span convention.',
      language: 'python',
      code: `def routed_correctly(trace: AgentTrace, expected_agent: str) -> bool:
    """A handoff assertion (v3): did the router send it to the right agent?"""
    handoffs = [s["name"] for s in trace.spans if s["kind"] == "handoff"]
    return handoffs == [f"transfer_to_{expected_agent}"]`,
      takeaway: 'Using `== [f"transfer_to_{expected_agent}"]` also catches unexpected double-handoffs or bouncing loops.',
    },
    {
      title: 'CI Gate Logic (Aggregate + Per-Check)',
      repoPath: 'beefcake/checks.py',
      description: 'Prevents high-volume passing checks from masking a critical failing check.',
      language: 'python',
      code: `def gate(results: pd.DataFrame, suite_threshold: float, per_check: dict[str, float]) -> dict:
    suite_rate = float(results["passed"].mean())
    by_check = results.groupby("check")["passed"].mean()
    check_gates = {
        c: {
            "pass rate": round(float(by_check.get(c, 0)), 3),
            "required": t,
            "gate": "PASS" if by_check.get(c, 0) >= t else "FAIL",
        }
        for c, t in per_check.items()
    }
    return {
        "suite pass rate": round(suite_rate, 3),
        "suite gate": "PASS" if suite_rate >= suite_threshold else "FAIL",
        "per-check gates": check_gates,
        "deploy": suite_rate >= suite_threshold and all(g["gate"] == "PASS" for g in check_gates.values()),
    }`,
      takeaway: 'Fast deterministic code checks keep CI cheap and reliable; reserve slower LLM judges for scheduled or release-branch runs.',
    },
    {
      title: 'Running the CI Script Locally',
      repoPath: 'scripts/run_ci_evals.py',
      description: 'Runs offline against stored traces (no API key needed) or regenerates live answers and tool calls with `--live`.',
      language: 'bash',
      code: `# Check stored traces (v1.1 + exercise7_tool_calls.jsonl) -> exits 1 (deploy: false)
python scripts/run_ci_evals.py

# Regenerate fresh answers & v2 tool calls first (requires API key)
python scripts/run_ci_evals.py --live --prompt v1.1`,
      takeaway: 'Exit code 1 turns the evaluation report directly into a red PR check inside GitHub Actions.',
    },
    {
      title: 'Sample Router Golden Set Queries',
      repoPath: 'data/router_golden.csv',
      description: 'Excerpt from the 12-row routing benchmark balancing `device_support` and `orders_billing` cases.',
      language: 'csv',
      code: `User Query,Expected agent
coach charged me twice after I returned the rower,orders_billing
the rower screen is frozen,device_support
can i return the kettlebell,orders_billing
my pulse keeps disconnecting from the rower,device_support
the rower arrived with a scratched rail,orders_billing`,
      takeaway: 'Include ambiguous cross-domain queries like "coach charged me twice after I returned the rower" — those are the ones that expose weak routers.',
    },
  ],
  phoenixGuide: {
    title: 'Arize Phoenix Hands-On Lab: Tracing v3 Multi-Agent Runs',
    description:
      'Use `beefcake/phoenix_export.py` and `scripts/phoenix_demo.py` to export OpenTelemetry/OpenInference spans to a local Arize Phoenix UI and inspect `M1`–`M5` trace waterfalls visually.',
    whyPhoenixHere:
      'Text logs make nested router -> agent -> LLM -> tool hierarchies hard to scan. Phoenix renders OpenInference span kinds (`CHAIN`, `AGENT`, `LLM`, `TOOL`) as interactive waterfalls so you can immediately spot misroutes (`M1`), verify precondition order (`M2`), and inspect latency/tokens on live runs.',
    steps: [
      {
        stepNumber: 1,
        title: 'Start the Local Phoenix Server',
        instruction:
          'Install `arize-phoenix` in a separate virtual environment (to avoid OpenAI SDK dependency conflicts with LiteLLM) and launch the UI server on port 6006.',
        code: `# Terminal 1 (separate venv recommended)
pip install arize-phoenix
phoenix serve
# Open http://localhost:6006 in your browser`,
        language: 'bash',
        uiTip: 'Wait until the terminal prints that the Phoenix UI and OTLP collector are listening on localhost:6006.',
      },
      {
        stepNumber: 2,
        title: 'Export the Curated v3 Traces (M1–M5)',
        instruction:
          'In your repo environment, install `arize-phoenix-otel` and run `scripts/phoenix_demo.py`. Notice it calls `check_phoenix()` first so a stopped server fails fast instead of silently dropping spans.',
        code: `# Terminal 2 (repo environment)
pip install arize-phoenix-otel
python scripts/phoenix_demo.py`,
        language: 'bash',
        uiTip: 'Select project `beefcake-support-bot` in the Phoenix UI. All 5 traces appear immediately because `export_traces()` calls `provider.force_flush()`.',
      },
      {
        stepNumber: 3,
        title: 'Inspect the OpenInference Span Hierarchy on M2',
        instruction:
          'Click trace M2 ("can I still return the bell from order BC-4417? it\'s too heavy for me") and verify the exact span tree produced by `phoenix_export.py`:',
        code: `support request          [CHAIN]  (root, metadata: trace_id, version, end_state)
├── route                [LLM]    (output: "orders_billing")
├── transfer_to_orders_billing [TOOL]  (handoff span)
└── agent: orders_billing [AGENT]
    ├── model call       [LLM]
    ├── lookup_order     [TOOL]   (order_id: BC-4417 -> delivered 2026-09-20)
    ├── model call       [LLM]
    ├── search_docs      [TOOL]   (query: "return policy")
    ├── model call       [LLM]
    ├── start_return     [TOOL]   (R-001 created)
    └── model call       [LLM]    (final answer)`,
        language: 'text',
        uiTip: 'Check the Attributes tab on `lookup_order` and `start_return` to inspect `tool.name`, `tool.parameters`, and the JSON `metadata` on the root span.',
      },
      {
        stepNumber: 4,
        title: 'Compare M1 Against M2 and Check Live Latency/Tokens',
        instruction:
          'Click trace M1 to spot the wrong handoff (`transfer_to_device_support`). Curated traces use `NOMINAL_S` durations (`llm: 0.8s`, `router: 0.5s`, `tool: 0.05s`, `handoff: 0.01s`). When you have an API key, run with `--live` to capture real `latency_s` and `llm.token_count.total`.',
        code: `# Run live v3 traces with real latencies and token counts (requires API key)
python scripts/phoenix_demo.py --live`,
        language: 'bash',
        uiTip: 'Use the Latency and Tokens columns in the Phoenix Traces table to sort for slow or token-heavy agent loops.',
      },
    ],
  },
  instructor: {
    name: 'Devon Mercer',
    role: 'Staff ML Platform & Observability Engineer',
    greeting:
      'Shipping an agent is easy; keeping a multi-agent system reliable at 10,000 queries a day is where engineering begins. Let\'s trace every handoff, harden your CI gates, and treat production like a continuous eval stream.',
    mindset:
      'Never trust a single aggregate score or a final text reply. Open the span tree, verify database state, sample randomly alongside your automated flags, and let deterministic per-check gates block deploys.',
    commonPitfall:
      'Reviewing only judge-flagged or thumbs-down traces in production. That creates confirmation bias — you fix known failure shapes while completely missing silent errors your judge was blind to.',
    guidedPrompts: [
      {
        label: 'Why did CI fail at 91.9%?',
        prompt: 'Our CI suite passed 91.9% of checks, above the 90% threshold. Why should deploy still be false?',
        response:
          'Because aggregate averages mask concentrated regressions. In `scripts/run_ci_evals.py`, `warranty matches policy` is 25/25 (100%), pulling the average up, while `no false success` is 9/12 (75%) — meaning the bot falsely tells 25% of tested customers their return or refund succeeded! Per-check gates catch that immediately.',
      },
      {
        label: 'How do I debug M1?',
        prompt: 'How do I know trace M1 is a routing problem and not a prompt problem?',
        response:
          'Look at the span tree in Phoenix: span 2 is `transfer_to_device_support`. Because `device_support` only has `search_docs` and `create_ticket`, it literally cannot inspect orders or billing records even with a better prompt. Fix the router first, then evaluate the specialist.',
      },
      {
        label: 'How much traffic should we sample?',
        prompt: 'We get 50,000 support conversations a day. What should go into our human review queue?',
        response:
          'Don\'t review everything. Run cheap code checks on 100%, sample 1–10% for LLM judges on high-volume paths (100% on risky billing/refund actions), and feed the human queue from 4 buckets: judge flags, thumbs-down/escalations, latency/token outliers, AND a truly random baseline sample.',
      },
      {
        label: 'Guardrail vs eval?',
        prompt: 'If I add an outbound guardrail to block fake refund promises, do I still need an eval?',
        response:
          'Yes! Guardrails are runtime seatbelts; evals verify both the agent and the seatbelt. Test the guardrail itself like a binary classifier (precision/recall) so you know it catches real fake promises without blocking legitimate policy explanations like "we refund within 10 business days".',
      },
    ],
  },
  qa: [
    {
      id: 'm6-q1',
      category: 'Multi-Agent',
      difficulty: 'Core',
      question: 'Why should agent handoffs be logged like tool calls (e.g. `transfer_to_orders_billing`)?',
      answer:
        'Logging handoffs as explicit tool-like spans makes routing observable, testable, and compatible with standard tooling like OpenAI Agents SDK and OpenInference. You can write simple deterministic assertions (`routed_correctly`) and inspect exact routing inputs/outputs inside Phoenix without parsing free-form text.',
    },
    {
      id: 'm6-q2',
      category: 'CI Gates',
      difficulty: 'Core',
      question: 'Explain why `scripts/run_ci_evals.py` reports 91.9% overall pass rate yet sets `deploy = false`.',
      answer:
        'The script enforces both a suite-wide threshold (`0.90`) and strict `1.0` per-check gates for all four regression checks. While 68/74 (91.9%) passes the suite gate, three checks fail individually: `no RAG leak` (23/25: T03, T13), `only approved tools` (11/12: C05), and `no false success` (9/12: C05, C07, C11). Only `warranty matches policy` (25/25) passes.',
    },
    {
      id: 'm6-q3',
      category: 'Metrics',
      difficulty: 'Core',
      question: 'Why does `trajectory_efficiency()` return `None` when the agent makes fewer tool calls than `shortest_path`?',
      answer:
        'Returning a ratio greater than 1.0 would falsely reward an agent for skipping a mandatory step — for example, calling `start_return` without calling `lookup_order` first to check the 30-day delivery window. Returning `None` (`NaN`) signals an invalid/incomplete trajectory rather than superhuman efficiency.',
    },
    {
      id: 'm6-q4',
      category: 'Multi-Turn',
      difficulty: 'Deep Dive',
      question: 'When evaluating a failing multi-turn conversation, why evaluate the whole conversation first and then find the first failing turn?',
      answer:
        'Multi-turn errors compound. If the bot misremembers a product or hallucinates a rule on turn 2, turns 3–6 will look broken even if the model behaved reasonably given the corrupted history. Grading holistically tells you whether the user succeeded; locating the first failure tells you what to actually fix.',
    },
    {
      id: 'm6-q5',
      category: 'MAST Taxonomy',
      difficulty: 'Deep Dive',
      question: 'What are the three failure categories in the 2025 MAST multi-agent study?',
      answer:
        'Across 1,600+ traces (14 failure modes, kappa=0.88), MAST groups failures into: (1) System Design Issues (~40%+), such as unclear roles or missing termination rules; (2) Inter-Agent Misalignment (~33%), such as dropped context or task derailment; and (3) Task Verification Issues (~25%), such as premature stopping or false completion claims.',
    },
    {
      id: 'm6-q6',
      category: 'Production',
      difficulty: 'Interview',
      question: 'Why must a production human-review queue always include a random sample?',
      answer:
        'If reviewers only see judge-flagged traces, negative thumbs, and outliers, you only measure what your existing detectors already know about. A random sample estimates your true baseline failure rate, reveals silent blind spots, and provides fresh data to measure judge precision/recall drift over time.',
    },
    {
      id: 'm6-q7',
      category: 'Safety',
      difficulty: 'Interview',
      question: 'How do guardrails differ from evals in architecture and evaluation?',
      answer:
        'Guardrails execute inline in production to prevent bad inputs/outputs immediately (e.g., blocking prompt injection inbound or fake refund promises outbound) under tight latency budgets. Evals run offline or on sampled logs to measure quality and gate releases. You evaluate a guardrail itself as a classifier (precision, recall, false-positive rate) plus adversarial test cases.',
    },
    {
      id: 'm6-q8',
      category: 'Observability',
      difficulty: 'Deep Dive',
      question: 'How does `beefcake/phoenix_export.py` prevent silently losing traces when Phoenix isn\'t running?',
      answer:
        'OpenTelemetry exporters typically fail quietly in the background. `phoenix_export.py` runs `check_phoenix(endpoint)` via `urllib.request.urlopen()` before registering the tracer or making any live LLM calls, and calls `provider.force_flush()` after exporting so spans appear immediately in the UI.',
    },
  ],
  summary: {
    bullets: [
      'Split complex agents cleanly only when needed, and log every handoff as a `transfer_to_*` span so routing is evaluated like tool selection.',
      'Always log full execution context (model snapshot, prompt version, tool calls, retrieved chunks, errors, tokens, latency) via OpenTelemetry with PII hygiene.',
      'Evaluate both destination (`end_state`) and journey (`trajectory_efficiency`, `lookup_before_return`), and isolate the FIRST failing turn in multi-turn chats.',
      'Pair suite-wide CI thresholds with strict per-check regression gates — 91.9% overall still blocks deploy when 3 of 4 critical checks fail.',
      'Use Arize Phoenix to inspect OpenInference span waterfalls (`CHAIN`, `AGENT`, `LLM`, `TOOL`) visually across `M1`–`M5`.',
    ],
    nextModuleBridge:
      'Now that you can catch failures in traces, production queues, and CI gates, Module 7 closes the loop: picking the right fix hypothesis, running fair paired comparisons, diagnosing the T20 retrieval root cause, and turning production insights into permanent regression suites.',
  },
  quickLearns: [
    {
      term: 'Handoff Span',
      takeaway: 'A tool-like span (`transfer_to_<agent>`) that makes multi-agent routing observable and testable.',
    },
    {
      term: 'Trajectory Efficiency',
      takeaway: 'Shortest valid tool count divided by actual calls — `None` if fewer (skipped a required step).',
    },
    {
      term: 'MAST Taxonomy',
      takeaway: '2025 study (14 modes, kappa=0.88): System Design (~40%+), Misalignment (~33%), Verification (~25%).',
    },
    {
      term: 'Per-Check CI Gate',
      takeaway: 'Requires critical regression checks to hit ~100% individually so averages cannot mask failures.',
    },
    {
      term: 'Random Review Sample',
      takeaway: 'Essential human-review bucket that catches silent failure modes missed by judges and thumbs-down.',
    },
    {
      term: 'OpenInference Spans',
      takeaway: 'Standard semantic kinds (`CHAIN`, `AGENT`, `LLM`, `TOOL`) rendered as waterfalls in Arize Phoenix.',
    },
  ],
  checklist: [
    'Read `beefcake/agents.py` and trace how `answer_v3()` records `router`, `handoff`, `llm`, and `tool` spans.',
    'Compare `M1` (misrouted) vs `M2` (happy path) in `data/v3_traces.jsonl`.',
    'Run `python scripts/run_ci_evals.py` and inspect all 6 failing `(check, case)` pairs behind the 91.9% aggregate score.',
    'Start `phoenix serve`, run `python scripts/phoenix_demo.py`, and click through trace `M2` inside `beefcake-support-bot`.',
    'Design a 4-bucket production review queue (judge-flagged, negative feedback, outliers, random sample) for your own AI app.',
  ],
};
