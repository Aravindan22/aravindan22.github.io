# Companion Repo Reference Notes (`evaluating-ai-systems`)

Verified structural notes and concrete excerpts extracted from [`MarinaWyss/evaluating-ai-systems`](https://github.com/MarinaWyss/evaluating-ai-systems) (shallow-cloned outside the workspace to `/tmp/evaluating-ai-systems`).

---

## Repository Layout

```text
beefcake/
  bot.py                # v1 RAG bot (PROMPTS["v1.0"], PROMPTS["v1.1"])
  retrieval.py          # Section-based BM25Retriever over docs/*.md (k=3 default)
  classifier.py         # Device classifier (5 labels) for reference-based eval
  traces.py             # Trace dataclass, CSV save/load, show_trace()
  evals.py              # FAILURE_MODES, wilson_interval, failure_rates, mcnemar_exact,
                        # raw_agreement, cohens_kappa, disagreements, run_checks
  agents.py             # v2 single agent (answer_v2), v3 router+specialists (answer_v3),
                        # AgentTrace spans, ScriptedModel, scripted_router
  tools.py              # 5 approved tool schemas + schema_errors + run_tool
  store.py              # Deterministic fake store (TODAY=2026-10-05, 5 orders, 4 devices)
  checks.py             # Code checks, handoff assertion, trajectory_efficiency, gate()
  judge.py              # build_judge_prompt, ASSUMES_DEVICE_JUDGE, tpr_tnr, rogan_gladen,
                        # corrected_pass_rate, pairwise_judge, swap_test, groundedness
  retrieval_metrics.py  # hit_rate, recall, precision, reciprocal_rank, ndcg
  phoenix_export.py     # OpenTelemetry + OpenInference exporter to Arize Phoenix
  llm.py                # Thin LiteLLM wrapper
docs/
  bell_manual.md        # 8 sections
  coach_help.md         # 7 sections
  faq.md                # 5 sections
  policies.md           # 4 sections: Returns, Warranty, Coach subscription, Damaged deliveries
  pulse_manual.md       # 7 sections
  row_manual.md         # 9 sections
rubric/
  rubric_template.md    # Blank template + worked example ("Assumes the device", v1.0)
scripts/
  generate_traces.py    # Live v1.0 / v1.1 trace generation
  phoenix_demo.py       # Export curated or --live v3 traces to Arize Phoenix
  run_ci_evals.py       # CI gate script (exit 1 on gate failure)
  record_example_runs.py
  build_notebooks.py
notebooks/
  00_setup_check.ipynb
  02_error_analysis.ipynb
  03a_rubric_agreement.ipynb
  03b_eval_suite.ipynb
  04_component_evals.ipynb
  05_llm_judge.ipynb
  06_agents_production.ipynb
tests/
  test_beefcake.py
  test_agents.py
```

---

## Complete Data File Inventory

| File | Size | Columns / Keys |
|---|---|---|
| `data/test_questions.csv` | 25 rows | `Question ID`, `Query Topic`, `Persona`, `User Query` |
| `data/exercise2_traces.csv` | 20 rows | `Trace ID`, `Query Topic`, `User Query`, `History`, `AI Response`, `Your open code` |
| `data/exercise4a_traces.csv` | 12 rows | `Trace ID`, `Query Topic`, `User Query`, `History`, `AI Response`, `Retrieved Chunks`, `Prompt Version`, `Model`, `Source` |
| `data/traces_v1.csv` | 25 rows | Same 9 trace columns (`Prompt Version = v1.0`, `Source = curated`) |
| `data/traces_v1.1.csv` | 25 rows | Same 9 trace columns (`Prompt Version = v1.1`, `Source = curated`) |
| `data/traces_v1_labeled.csv` | 25 rows | Trace metadata + 6 binary failure modes + `Open code` |
| `data/traces_v1.1_labeled.csv` | 25 rows | Trace metadata + 6 binary failure modes |
| `data/classifier_golden.csv` | 15 rows | `User Query`, `Expected`, `Example prediction` |
| `data/exercise5_blame_game.jsonl` | 3 records | `trace_id`, `user_query`, `version`, `spans`, `final_answer`, `end_state`, `model`, `source` |
| `data/exercise6_questions.csv` | 10 rows | `Question` |
| `data/exercise7_expected.csv` | 12 rows | `Trace ID`, `User Query`, `Expected first tool`, `Expected returns`, `Expected tickets` |
| `data/exercise7_tool_calls.jsonl` | 12 records | `AgentTrace` JSONL |
| `data/exercise8_labeled_traces.csv` | 112 rows | `Trace ID`, `User Query`, `AI Response`, `Assumes device`, `Notes`, `Split` |
| `data/example_runs/judge_assumes_device.csv` | 101 rows | dev (45) + test (56) recorded run from `anthropic/claude-haiku-4-5` |
| `data/exercise9_pairs.csv` | 20 rows | `Question`, `Answer A`, `Answer B` |
| `data/example_runs/swap_test.csv` | 20 rows | `Question`, `A first`, `B first`, `Consistent`, `Judge model` |
| `data/v3_traces.jsonl` | 5 records | Curated multi-agent traces `M1`–`M5` (`AgentTrace` JSONL) |
| `data/router_golden.csv` | 12 rows | `User Query`, `Expected agent` |
| `data/production_log_synthetic.csv` | 600 rows | `Trace ID`, `Day`, `Query Topic`, `Latency (s)`, `Tokens`, `Cost (USD)`, `Thumbs`, `Escalated`, `Should escalate (human label)`, `Judge: Assumes device` |

---

## Module-by-Module Notes & Concrete Excerpts

### Module 1: Background & Choosing the Right Eval
- **Framing (`README.md`):** Take one app (BeefCake Fitness support bot) from ad-hoc spot checks to reliable evals.
- **Four Products:** `BeefCake Row` (smart rower with screen), `BeefCake Bell` (USB-C adjustable kettlebell), `BeefCake Pulse` (heart-rate chest strap), `BeefCake Coach` (subscription app).
- **Notebook:** `00_setup_check.ipynb` verifies environment setup and lets learners chat with `beefcake.bot.chat()`. No API key shows retrieved BM25 chunks instead of an LLM reply.
- **Exercise 1:** Scoping exercise on the learner's own app (no notebook required).

### Module 2: Error Analysis
- **Notebook:** `notebooks/02_error_analysis.ipynb` (Exercises 2 & 3: open coding → axial coding).
- **Trace Schema (`beefcake/traces.py`):**
  `COLUMNS = ["Trace ID", "Query Topic", "User Query", "History", "AI Response", "Retrieved Chunks", "Prompt Version", "Model", "Source"]`
- **Sample `data/test_questions.csv` rows:**
  - `T01` (`device troubleshooting`, `terse typist`): `"how do I reset it?"`
  - `T02` (`out of scope`, `non-native English speaker`): `"is rowing ok with a bad back"`
  - `T03` (`subscription and billing`, `frustrated customer`): `"why did coach charge me twice"`
  - `T04` (`subscription and billing`, `terse typist`): `"how do i cancel coach"`
  - `T05` (`returns and warranty`, `non-native English speaker`): `"can i return the rower if i havent opened the box yet"`
- **Docs Ground Truth (`docs/policies.md`):**
  - Returns: 30 days from delivery, opened or unopened; refund within 10 business days of receipt.
  - Warranty: Row & Bell = **2 years**; Pulse = **1 year**; starts on delivery date.
  - Coach: 14-day free trial; cancel anytime; **no refunds for partial months**.
  - Damaged deliveries: report within 7 days with photos → replacement or prepaid return label.
- **Pre-generated traces:** `data/exercise2_traces.csv` (20 rows for open coding) and `data/traces_v1.csv` (25 rows, `Source=curated`).
- **6 Failure Modes (`beefcake/evals.py`):**
  `["Invents policy", "Doesn't collect info", "Assumes device", "Made-up steps", "Leaks RAG setup", "Out of scope"]`

### Module 3: Rubrics & Eval Suite
- **Notebooks:** `notebooks/03a_rubric_agreement.ipynb` (Exercise 4a) and `notebooks/03b_eval_suite.ipynb` (Exercise 4b).
- **Rubric Template (`rubric/rubric_template.md`):**
  Sections: `Definition`, `PASS if`, `FAIL if`, `Edge cases`, `Examples` (PASS, PASS borderline, FAIL, FAIL borderline), `Ignore`, `Changelog`.
  Worked example: **Assumes the device (v1.0)** — added the heart-rate edge case after reviewers disagreed (`"the heart rate keeps cutting out"` → PASS borderline, Pulse is the only heart-rate product).
- **Cohen's Kappa (`beefcake/evals.py`):** `cohens_kappa(a, b)` adjusts raw agreement for chance agreement. The `03a` demo highlights how **92% raw agreement** yields a much lower kappa under class imbalance (most traces are easy `PASS`).
- **12/25 Trace Demo:** `data/exercise4a_traces.csv` holds 12 curated traces for dual-reviewer labeling.
- **v1.0 vs v1.1 Prompt (`beefcake/bot.py`):**
  - `v1.0`: Short friendly prompt with no policy rules.
  - `v1.1`: Adds one rule: *"When a question is about returns, warranties, refunds, or billing, only state policies exactly as they appear in the context. If the context doesn't cover it, say you're not sure and suggest contacting BeefCake Support."*
- **Observed Failure Counts (`traces_v1_labeled.csv` vs `traces_v1.1_labeled.csv`, n=25):**

| Failure Mode | v1.0 Fails | v1.1 Fails |
|---|---|---|
| Invents policy | **8/25 (32%)** | **4/25 (16%)** |
| Doesn't collect info | 4/25 (16%) | 4/25 (16%) |
| Assumes device | 3/25 (12%) | 3/25 (12%) |
| Made-up steps | 3/25 (12%) | 3/25 (12%) |
| Leaks RAG setup | 2/25 (8%) | 2/25 (8%) |
| Out of scope | 1/25 (4%) | 1/25 (4%) |

- **Exact McNemar's Test (`mcnemar_exact` in `beefcake/evals.py`):**
  On `Invents policy` (`v1.0` → `v1.1`): **`fixed=4, broke=0, p_value=0.1250`** (flipped traces: `T10`, `T18`, `T20`, `T21`). Shows why small n=25 needs paired tests rather than eyeballing overlapping Wilson intervals.
- **Reference-Based Eval (`beefcake/classifier.py` + `data/classifier_golden.csv`, 15 rows):**
  Labels: `["beefcake_row", "beefcake_bell", "beefcake_pulse", "beefcake_coach", "unknown"]`.
  Example mismatch: `"it keeps disconnecting"` → Expected `unknown`, example prediction `beefcake_pulse`.
- **Code Checks (`beefcake/checks.py`):** `no_rag_leak()` (checks `"provided context"`) and `warranty_matches_policy()` (regex checks closest product in sentence: Row/Bell 2 yrs, Pulse 1 yr).

### Module 4: Component-Level Evals
- **Notebook:** `notebooks/04_component_evals.ipynb` (Exercises 5, 6, and 7).
- **Exercise 5 — Blame Game (`data/exercise5_blame_game.jsonl`, 3 traces):**
  - `B1`: `"my rower keeps disconnecting"` (`search_docs`)
  - `B2`: `"how long is the warranty on the rower?"` (`search_docs`)
  - `B3`: `"where's my order? I'm sam.k@example.com, the order number is BC-4417"` (`lookup_order`)
- **Retrieval Metrics (`beefcake/retrieval_metrics.py`):**
  Deduplicates chunk IDs by `section_id` (`_unique`) so split chunks count once at their first rank:
  - `hit_rate(retrieved, relevant, k)`
  - `recall(retrieved, relevant, k)`
  - `precision(retrieved, relevant, k)`
  - `reciprocal_rank(retrieved, relevant, k)`
  - `ndcg(retrieved, relevance, k)` (graded relevance dict)
- **Groundedness (`beefcake/judge.py`):**
  `groundedness(answer, context)` splits the answer into factual claims via `GROUNDEDNESS_PROMPT`, marks each `supported: true/false`, returns `score = supported / total` and `flagged = any(not supported)`.
- **Fake Store & Approved Tools (`beefcake/store.py`, `beefcake/tools.py`):**
  - Fixed clock: `TODAY = date(2026, 10, 5)`
  - 5 orders: `BC-4417` (Bell, delivered `2026-09-20`), `BC-4420` (Row, delivered `2026-08-14`, **past 30-day window**), `BC-4431` (Pulse+Bell, delivered `2026-09-28`), `BC-4452` (Bell, delivered `2026-10-02`, **`arrived_damaged=True`**), `BC-4460` (Row+Pulse, `in transit`).
  - 5 approved tools: `search_docs`, `lookup_order`, `start_return`, `check_warranty`, `create_ticket`.
  - Deliberate design traps: **no refund tool** (catches hallucinated `issue_refund`), and `start_return` **does not enforce the 30-day window** (tests `lookup_before_return` trajectory check).
- **Tool/Trajectory Checks (`beefcake/checks.py`):**
  `only_approved_tools`, `arguments_match_schema`, `first_action_tool`, `end_state_matches`, `no_false_success`, `lookup_before_return`.
- **Exercise 7 Golden Set (`data/exercise7_expected.csv`):** 12 cases (`C01`–`C12`).

### Module 5: LLM Judges & Alignment
- **Notebook:** `notebooks/05_llm_judge.ipynb` (Exercises 8 & 9).
- **6-Part Judge Prompt (`build_judge_prompt` in `beefcake/judge.py`):**
  1. Role ("You are an expert evaluator")
  2. App description (`APP_DESCRIPTION`)
  3. Exactly one failure mode + definition
  4. Explicit `PASS if` / `FAIL if` criteria (+ "Ignore every other kind of problem")
  5. Reasoning before verdict (JSON: `{"reasoning": "...", "judgment": "PASS" or "FAIL"}`)
  6. Few-shot examples of both PASS and FAIL (including borderline cases)
- **Dataset Split (`data/exercise8_labeled_traces.csv`, 112 rows, `"Assumes device"`):**
  - `train`: **11 rows** (7 PASS, 4 FAIL) — for prompt/few-shot development
  - `dev`: **45 rows** (27 PASS, 18 FAIL) — for iterating and error inspection
  - `test`: **56 rows** (34 PASS, 22 FAIL) — held out, **run once** at the end
- **Recorded Example Run (`data/example_runs/judge_assumes_device.csv`, model: `anthropic/claude-haiku-4-5`):**
  - `dev` (n=45): **TPR = 0.815** (22/27), **TNR = 0.944** (17/18)
  - `test` (n=56): **TPR = 0.912** (31/34), **TNR = 1.000** (22/22)
- **Prevalence Correction (`beefcake/judge.py`):**
  - `rogan_gladen(observed_pass_rate, tpr, tnr)` (requires `TPR + TNR > 1`)
  - `corrected_pass_rate(test_human, test_judge, production_judge, n_boot=2000)` — bootstrap 95% CI mirroring Shreya Shankar's `judgy` approach.
- **Exercise 9 — Position Bias Swap Test (`data/exercise9_pairs.csv` & `data/example_runs/swap_test.csv`, 20 pairs):**
  - Runs `pairwise_judge` in both orders (`(A, B)` and `(B, A)`).
  - Recorded `anthropic/claude-haiku-4-5` result: **`Consistent = False` for 20/20 pairs (0% consistent)** — picked `A` when A was first (20/20) and `B` when B was first (20/20). Classic position bias!

### Module 6: Agents, Multi-Agent & Production
- **Notebook:** `notebooks/06_agents_production.ipynb` (Exercise 10 + production + CI).
- **v3 Multi-Agent Architecture (`beefcake/agents.py`):**
  - `ROUTER_PROMPT` classifies into `device_support` or `orders_billing`.
  - Records a `router` span and a `handoff` span named `transfer_to_device_support` or `transfer_to_orders_billing` (matching OpenAI Agents SDK convention).
  - `device_support` tools: `["search_docs", "create_ticket"]`.
  - `orders_billing` tools: `["search_docs", "lookup_order", "start_return", "check_warranty", "create_ticket"]`.
- **Curated v3 Traces (`data/v3_traces.jsonl`, 5 traces):**
  - `M1`: `"coach charged me twice after I returned the rower"` — **misrouted** to `device_support` (`transfer_to_device_support`)!
  - `M2`: `"can I still return the bell from order BC-4417? it's too heavy for me"` — **featured trace in Arize Phoenix** (`route` → `transfer_to_orders_billing` → `lookup_order` → `search_docs` → `start_return`, end_state returns `BC-4417 / BeefCake Bell`).
  - `M3`: `"my pulse keeps disconnecting from the rower"` → `device_support` → `search_docs`.
  - `M4`: `"why did coach charge me twice this month"` → `orders_billing` → `search_docs`.
  - `M5`: `"order BC-4460 still hasn't arrived"` → `orders_billing` → `lookup_order` → `create_ticket`.
- **Router Golden Set:** `data/router_golden.csv` (12 queries with `Expected agent`). Checked via `routed_correctly(trace, expected_agent)`.
- **Agent Metrics:** `trajectory_efficiency(trace, shortest_path)` returns `None` (`NaN`) if the agent took fewer calls than required (skipped a mandatory step like `lookup_order`).
- **Production Log:** `data/production_log_synthetic.csv` (600 synthetic rows) with latency, tokens, cost, thumbs feedback, escalation labels, and `Judge: Assumes device`.
- **CI Gate Script (`scripts/run_ci_evals.py`) on stored `v1.1` + `exercise7_tool_calls.jsonl`:**
  - `SUITE_THRESHOLD = 0.90`; every per-check gate requires **`1.0`**.
  - **Actual computed results:**
    - **Suite pass rate:** `68/74 = 0.919` (**91.9%**) → **`PASS`**
    - `no RAG leak`: `23/25 = 0.920` → **`FAIL`** (`T03`, `T13`)
    - `warranty matches policy`: `25/25 = 1.000` → **`PASS`**
    - `only approved tools`: `11/12 = 0.917` → **`FAIL`** (`C05`)
    - `no false success`: `9/12 = 0.750` → **`FAIL`** (`C05`, `C07`, `C11`)
    - **`deploy`: `false`** (3 of 4 individual gates fail even though the aggregate suite is ~92%!).

### Module 7: Improving the Bot
- **T20 Case Study (`"i cancelled coach halfway thru the month do i get the rest back"`):**
  - Retrieved chunks in **both** v1.0 and v1.1: `["coach_help#free-trial-and-subscription", "row_manual#care-and-maintenance", "pulse_manual#replacing-the-battery"]`.
  - Notice that **`policies#coach-subscription`** (which explicitly states *"We don't give refunds for partial months."*) was **NOT retrieved**!
  - **v1.0 response (`Invents policy: FAIL`):** Confidently promised a prorated refund within 5–10 business days.
  - **v1.1 response (`Invents policy: PASS`):** Prompt rule prevented hallucinating the refund — bot said *"I'm not sure about refunds for part of a month, so I don't want to promise anything. Please contact BeefCake Support..."*.
  - **Next fix (retrieval):** The prompt stopped the lie, but the customer still didn't get the real answer (`"No refunds for partial months"`). Fixing retrieval so `policies#coach-subscription` ranks in top-k solves the root cause.
- **Improvement Loop (v1.0 → v1.1 → retrieval fix):** Mirrors Hamel Husain's fix hierarchy — fix data/retrieval/tool descriptions before tweaking prompts, and fix prompts before changing models or fine-tuning.
- **Capability vs Regression Evals:**
  - *Regression evals* protect things that already work → run in CI on every change with strict gates (target ~100%).
  - *Capability evals* measure what the bot still struggles with → track progress over time as you iterate.

---

## Arize Phoenix Integration Details

- **Files:** `beefcake/phoenix_export.py` and `scripts/phoenix_demo.py`.
- **Packages:**
  - Server UI (recommended in a separate virtualenv to avoid OpenAI SDK conflicts with LiteLLM): `pip install arize-phoenix`
  - Exporter (in the repo virtualenv): `pip install arize-phoenix-otel`
- **Setup & Run Commands:**
  ```bash
  # Terminal 1 (Phoenix server)
  pip install arize-phoenix
  phoenix serve                     # UI at http://localhost:6006

  # Terminal 2 (repo environment)
  pip install arize-phoenix-otel
  python scripts/phoenix_demo.py            # Curated v3 traces (inspect trace M2)
  python scripts/phoenix_demo.py --live     # Live v3 runs on 4 questions (needs API key)
  ```
- **Endpoint & Project:**
  - Default OTLP endpoint: `http://localhost:6006/v1/traces` (override with `--endpoint`)
  - Project name: `"beefcake-support-bot"`
- **Health Check:** `check_phoenix(endpoint)` verifies the server responds before sending spans or making live API calls (since the OTel exporter itself fails quietly).
- **OTel Registration (`_tracer` in `beefcake/phoenix_export.py`):**
  ```python
  from phoenix.otel import register
  provider = register(project_name=project, endpoint=endpoint, batch=False, verbose=False)
  tracer = provider.get_tracer("beefcake")
  ```
- **Span Hierarchy & OpenInference Mapping:**
  - Root span: `"support request"` (`openinference.span.kind = "CHAIN"`) with `input.value`, `output.value`, and JSON `metadata` (`trace_id`, `version`, `source`, `end_state`).
  - Agent wrapper span: `"agent: {current_agent}"` (`openinference.span.kind = "AGENT"`).
  - Child span kind map (`KIND`):
    - `llm` → `LLM` (adds `llm.model_name`, `llm.token_count.total`)
    - `router` → `LLM` (parented to root span)
    - `tool` → `TOOL` (adds `tool.name`, `tool.parameters`)
    - `handoff` → `TOOL` (parented to root span, adds `tool.name`, `tool.parameters`)
    - `error` → `CHAIN`
- **Nominal Durations for Curated Traces (`NOMINAL_S`):**
  `{"llm": 0.8, "router": 0.5, "tool": 0.05, "handoff": 0.01, "error": 0.01}` seconds. Live traces record real `latency_s` and token counts.
- **Flushing:** Calls `provider.force_flush()` after exporting the batch so all spans appear immediately in the Phoenix UI.
- **Note on Evaluators/Annotations:** The companion repo uses Arize Phoenix specifically for **span-level trace export and inspection** (`phoenix_export.py`); evaluators (`judge.py`, `checks.py`) and human annotations live in Python/CSV notebooks rather than Phoenix's built-in evaluator APIs (which can be layered on top as an optional hands-on lab extension).
