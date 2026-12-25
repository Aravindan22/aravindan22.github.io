# AI Evals — 7-Module Learning Course

A hands-on, end-to-end course on evaluating AI systems, built around one concrete running example: the **BeefCake Fitness** customer support bot.

- **Video Course:** [Evaluating AI Systems (YouTube)](https://www.youtube.com/watch?v=yeigEJPhag0)
- **Companion Repository:** [`MarinaWyss/evaluating-ai-systems`](https://github.com/MarinaWyss/evaluating-ai-systems)
- **Interactive Web Hub:** `/ai/evals/` (inside `frontend/src/app/ai/evals/`)
- **Observability Lab Tool:** [Arize Phoenix](https://github.com/Arize-ai/phoenix) (`http://localhost:6006`)

---

## What You'll Learn

You take a real support bot from "it seems fine when I try a few questions" to a trustworthy evaluation system:

1. Read real traces and systematically discover how the bot fails.
2. Turn failure modes into unambiguous rubrics and test reviewer agreement.
3. Build an eval suite with reference-based evals, code checks, confidence intervals, and paired tests.
4. Evaluate RAG retrieval, groundedness, and tool-calling trajectories component by component.
5. Build, align, and validate an LLM-as-a-judge (plus correct pass rates and detect position bias).
6. Evaluate multi-agent routing/handoffs, inspect spans in Arize Phoenix, monitor production logs, and enforce CI gates.
7. Prioritize fixes in order (data/retrieval before prompt before model) and separate capability evals from regression evals.

---

## The Running Example: BeefCake Fitness

BeefCake Fitness is a fictional home-gym company whose manuals, FAQ, and policies are authored specifically for the course—making hallucinations and policy inventions immediately verifiable.

| Product | Description | Warranty |
|---|---|---|
| **BeefCake Row** | Smart rowing machine with a screen | 2 years |
| **BeefCake Bell** | App-connected adjustable kettlebell (USB-C charging) | 2 years |
| **BeefCake Pulse** | Heart-rate chest strap (CR2032 coin battery) | 1 year |
| **BeefCake Coach** | Subscription app with classes (14-day free trial; no partial-month refunds) | N/A |

### Three Bot Versions

| Version | Code | Used In | Architecture |
|---|---|---|---|
| **v1** | `beefcake/bot.py` | Modules 1–3, 7 | Plain BM25 RAG bot (`v1.0` simple prompt vs `v1.1` policy-rule prompt) |
| **v2** | `beefcake/agents.py` (`answer_v2`) | Module 4 | Single tool-calling agent (`search_docs`, `lookup_order`, `start_return`, `check_warranty`, `create_ticket`) against a deterministic fake store (`TODAY = 2026-10-05`) |
| **v3** | `beefcake/agents.py` (`answer_v3`) | Module 6 | Router → handoff (`transfer_to_device_support` / `transfer_to_orders_billing`) → specialist agent |

---

## 7-Module Course Map

| Module | Title | Companion Notebook | Primary Repo Artifacts | Web Route |
|---|---|---|---|---|
| **1** | Background & Choosing the Right Eval | *(conceptual; see `00_setup_check.ipynb`)* | `README.md`, `docs/*`, `beefcake/bot.py` | `/ai/evals/module-1/` |
| **2** | Error Analysis | `notebooks/02_error_analysis.ipynb` | `data/test_questions.csv`, `data/exercise2_traces.csv`, `data/traces_v1.csv`, `beefcake/traces.py`, `docs/*` | `/ai/evals/module-2/` |
| **3** | Rubrics & Eval Suite | `notebooks/03a_rubric_agreement.ipynb`, `notebooks/03b_eval_suite.ipynb` | `rubric/rubric_template.md`, `data/exercise4a_traces.csv`, `data/traces_v1_labeled.csv`, `data/traces_v1.1_labeled.csv`, `data/classifier_golden.csv`, `beefcake/evals.py`, `beefcake/classifier.py`, `beefcake/checks.py` | `/ai/evals/module-3/` |
| **4** | Component-Level Evals | `notebooks/04_component_evals.ipynb` | `data/exercise5_blame_game.jsonl`, `data/exercise6_questions.csv`, `data/exercise7_expected.csv`, `data/exercise7_tool_calls.jsonl`, `beefcake/retrieval_metrics.py`, `beefcake/tools.py`, `beefcake/store.py`, `beefcake/judge.py` (`groundedness`) | `/ai/evals/module-4/` |
| **5** | LLM Judges & Alignment | `notebooks/05_llm_judge.ipynb` | `beefcake/judge.py`, `data/exercise8_labeled_traces.csv`, `data/example_runs/judge_assumes_device.csv`, `data/exercise9_pairs.csv`, `data/example_runs/swap_test.csv` | `/ai/evals/module-5/` |
| **6** | Agents, Multi-Agent & Production | `notebooks/06_agents_production.ipynb` | `beefcake/agents.py`, `data/v3_traces.jsonl`, `data/router_golden.csv`, `data/production_log_synthetic.csv`, `beefcake/phoenix_export.py`, `scripts/phoenix_demo.py`, `scripts/run_ci_evals.py`, `beefcake/checks.py` | `/ai/evals/module-6/` |
| **7** | Improving the Bot | *(uses v1.0 & v1.1 traces from `03b`)* | `data/traces_v1.csv`, `data/traces_v1.1.csv`, `data/traces_v1_labeled.csv`, `data/traces_v1.1_labeled.csv`, `docs/policies.md`, `beefcake/bot.py` | `/ai/evals/module-7/` |

---

## Folder Guide

```text
frontend/AI Learning/AI/Evals/
├── README.md        # Course overview, video/repo links, 7-module map (this file)
└── REPO_NOTES.md    # Verified file paths, data counts, snippets, CI gate numbers, and Arize Phoenix guide
```

All interactive web pages live inside `frontend/`:
- **Routes:** `frontend/src/app/ai/evals/` (`page.tsx` + `module-1/page.tsx` … `module-7/page.tsx`)
- **Components:** `frontend/src/components/ai-evals/`
- **Types & Data:** `frontend/src/data/ai-evals-types.ts` and `frontend/src/data/ai-evals/`

---

## Quick Setup for Companion Repo (Local or Colab)

Most exercises use pre-generated curated traces and **do not require an API key**.

```bash
git clone https://github.com/MarinaWyss/evaluating-ai-systems.git
cd evaluating-ai-systems
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
.venv/bin/jupyter notebook notebooks/
```

Pinned core dependencies (`requirements.txt`): `litellm==1.110.2`, `tenacity==9.2.1`, `pandas==3.1.1`, `jupyter==1.1.1`, `pytest==9.2.0`.

For live judge/model calls, add `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, or `GEMINI_API_KEY` (optionally override with `BEEFCAKE_MODEL` and `BEEFCAKE_JUDGE_MODEL`).

### Optional: Arize Phoenix Setup

```bash
# Separate virtualenv recommended to avoid OpenAI SDK version conflicts with LiteLLM
pip install arize-phoenix
phoenix serve                     # UI at http://localhost:6006

# Back in the repo environment:
pip install arize-phoenix-otel
python scripts/phoenix_demo.py    # Exports curated v3 traces (inspect trace M2)
```

See [REPO_NOTES.md](./REPO_NOTES.md) for full span mappings, OpenInference attributes, and per-module snippets.
