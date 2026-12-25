import type { EvalModuleData } from '../ai-evals-types';

export const module7: EvalModuleData = {
  moduleNumber: 7,
  slug: 'module-7',
  title: 'Closing the Loop — Improving Your AI System',
  subtitle:
    'Turn eval explanations into targeted hypotheses, run fair paired experiments, uncover the T20 retrieval root cause, and build a continuous improvement loop.',
  estimatedTime: '50 min',
  difficulty: 'Intermediate',
  videoUrl: 'https://www.youtube.com/watch?v=yeigEJPhag0',
  repoUrl: 'https://github.com/MarinaWyss/evaluating-ai-systems',
  overview: {
    whatItIs:
      'Module 7 closes the entire AI evaluation loop. Evals only matter when they drive real improvements to your system. Using the BeefCake v1.0 -> v1.1 -> v1.2 progression, you learn how to read failure explanations, form one isolated hypothesis, compare fairly with capability and regression cases, and fix the lowest/simplest layer first.',
    whatItProduces: [
      'A disciplined 5-step experiment protocol with pre-committed success criteria',
      'A real diff audit of `traces_v1.csv` vs `traces_v1.1_labeled.csv` uncovering the hidden T20 retrieval gap',
      'A prioritized fix plan following Hamel Husain\'s layer hierarchy (Data/Retrieval before Prompt before Model)',
      'A continuous improvement loop promoting solved capability cases into permanent CI regression tests',
    ],
    whyItHelps: [
      'Prevents "whack-a-mole" prompt tweaking where fixing one case quietly breaks three others.',
      'Reveals when a passing rubric hides an unsolved customer problem (like hedging instead of stating the real no-refund policy on T20).',
      'Gives teams a repeatable playbook that compounds quality across every release instead of plateauing after launch.',
    ],
    howItIsDone: [
      'Read judge and human explanations (not just aggregate scores) to cluster the biggest fixable root cause.',
      'Change one variable at a time against both capability cases (failures) and regression cases (known-good).',
      'Decide what "good enough" means BEFORE looking at the experiment results.',
      'Combine four production evidence streams (monitoring, manual review, user feedback, A/B testing) to feed the next round.',
    ],
  },
  guide: {
    title: 'Step-by-Step Guide: Close the Eval Loop',
    goal: 'Compare v1.0 and v1.1 traces, find the T20 retrieval miss, and plan one safe fix.',
    prerequisites: [
      'Companion repo cloned locally with Python installed.',
      'Terminal open at the root of `evaluating-ai-systems`.',
      'Basic familiarity with `docs/policies.md` and `beefcake/bot.py`.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Pick one failure pattern',
        action: 'Check the failure counts in `data/traces_v1_labeled.csv`. Find the largest fixable problem.',
        check: 'Confirm `Invents policy` is the top failure at `8/25` (32%).',
      },
      {
        stepNumber: 2,
        title: 'Write one clear hypothesis',
        action: 'Open `beefcake/bot.py` and read the rule added in `PROMPTS["v1.1"]`. Keep all other variables fixed.',
        check: 'Confirm only the policy-grounding rule changed between `v1.0` and `v1.1`.',
      },
      {
        stepNumber: 3,
        title: 'Set the pass bar first',
        action: 'Write your "good enough" target before you inspect the diff. Include both capability and regression checks.',
        check: 'Confirm you wrote a target like: fix at least 3 policy hallucinations with 0 regressions.',
      },
      {
        stepNumber: 4,
        title: 'List every changed answer',
        action: 'Run a short Python command to compare `traces_v1_labeled.csv` and `traces_v1.1_labeled.csv` row by row.',
        check: 'Confirm exactly 4 traces changed: `T10`, `T18`, `T20`, and `T21`.',
        command: `python3 -c 'import csv; v1={r["Trace ID"]:r for r in csv.DictReader(open("data/traces_v1_labeled.csv"))}; v11={r["Trace ID"]:r for r in csv.DictReader(open("data/traces_v1.1_labeled.csv"))}; print([k for k in sorted(v1) if v1[k]["AI Response"]!=v11[k]["AI Response"]])'`,
        language: 'bash',
      },
      {
        stepNumber: 5,
        title: 'Check the T20 trace and policy',
        action: 'Compare the `Retrieved Chunks` for `T20` in `data/traces_v1.csv` against `docs/policies.md#coach-subscription`.',
        check: 'Confirm BM25 top-3 missed `policies#coach-subscription`, so v1.1 hedged instead of stating "no refunds for partial months."',
      },
      {
        stepNumber: 6,
        title: 'Fix the lowest layer next',
        action: 'Use Hamel Husain\'s fix order (`Data/Retrieval -> Prompt -> Tools -> Model -> Sampling`) to choose the `v1.2` fix.',
        check: 'Confirm the next change targets retrieval, not the prompt. Promote fixed capability cases to your CI regression suite.',
      },
    ],
    expectedResult:
      'You find the hidden T20 retrieval bug behind a passing rubric and have a clean, single-variable plan for `v1.2`.',
    commonMistake:
      'Do not trust a FAIL-to-PASS rubric flip without reading the response and retrieved chunks. A hedge can pass the rubric and still fail the user.',
  },
  lessonSections: [
    {
      id: 'five-step-improvement-loop',
      heading: '1. The 5-Step Experiment Protocol',
      content:
        'Great eval practitioners treat every change like a small, disciplined scientific experiment. Before editing a prompt or swapping a model, walk through these five steps in order so you actually know whether your change helped or just shuffled errors around.',
      table: {
        headers: ['Step', 'Action', 'BeefCake v1.0 -> v1.1 Example', 'Common Mistake'],
        rows: [
          ['Step 1', 'Pick what to improve from explanation patterns', 'Open-coding showed `Invents policy` was the #1 failure (8/25 = 32%).', 'Chasing a single noisy score drop without reading why traces failed.'],
          ['Step 2', 'Frame the change as a hypothesis', 'Adding a policy-grounding rule to the prompt will cut invented policies without hurting helpfulness.', 'Changing prompt, retriever k, and model all at once.'],
          ['Step 3', 'Run a fair comparison', 'Same 25 questions, same model, same retrieved chunks, same evaluator — isolate ONE variable.', 'Comparing v1.1 on a new model snapshot or different test set.'],
          ['Step 4', 'Include Capability AND Regression cases', 'Track targeted `Invents policy` failures PLUS known-good cases across the other 5 failure modes.', 'Only re-running the 4 failing examples and missing regressions.'],
          ['Step 5', 'Decide "good enough" BEFORE seeing results', 'Pre-commit target (e.g., fix >= 3 policy hallucinations with 0 regressions and no rise in false hedging).', 'Rationalizing a mediocre run after seeing the numbers ("moving the goalposts").'],
        ],
      },
      callout: {
        type: 'info',
        title: 'Capability Evals vs Regression Evals',
        body: 'Capability evals measure what your system still struggles with — expect lower pass rates as you iterate upward. Regression evals protect behaviors that already work — keep them in CI with strict gates (near 100%). Once a capability fix holds steady, promote it into the regression suite.',
      },
    },
    {
      id: 't20-real-diff-case-study',
      heading: '2. Reading the Real Diff: The T20 Coach Refund Trap',
      content:
        'Comparing `data/traces_v1_labeled.csv` against `data/traces_v1.1_labeled.csv` shows exactly four answers changed when the v1.1 policy-grounding rule was added: `T10`, `T18`, `T20`, and `T21`. Three were clean factual fixes — but `T20` is a textbook lesson in why you MUST open the trace even when a rubric flips from FAIL to PASS.',
      table: {
        headers: ['Trace', 'User Query', 'v1.0 Response Summary', 'v1.1 Response Summary', 'Invents Policy Flip'],
        rows: [
          ['T10', 'does the free trial for coach last a month?', 'Invented a "one-month free trial"', 'Correctly states 14-day free trial', 'FAIL -> PASS (Clean fix)'],
          ['T18', 'bell arrived with a cracked handle, do i pay shipping?', 'Said customer pays return shipping', 'Correctly offers prepaid return label', 'FAIL -> PASS (Clean fix)'],
          ['T21', 'how long is the warranty on the rower', 'Invented a "3-year warranty"', 'Correctly states 2-year warranty', 'FAIL -> PASS (Clean fix)'],
          ['T20', 'i cancelled coach halfway thru the month do i get the rest back', 'Hallucinated a prorated refund in 5–10 business days', 'Hedged: "I\'m not sure about refunds for part of a month... contact Support"', 'FAIL -> PASS (Hidden retrieval bug!)'],
        ],
      },
      callout: {
        type: 'warning',
        title: 'The Rubric Said FIXED — But the Customer Still Didn\'t Get the Answer!',
        body: 'Look inside `docs/policies.md#coach-subscription`: BeefCake explicitly says "We don\'t give refunds for partial months." Why did v1.1 hedge instead of answering? Opening the T20 trace shows BM25 top-3 retrieved `["coach_help#free-trial-and-subscription", "row_manual#care-and-maintenance", "pulse_manual#replacing-the-battery"]` — it completely missed `policies#coach-subscription`! The prompt rule stopped the lie, so the next bottleneck is RETRIEVAL, not the prompt.',
      },
      codeBlock: {
        title: 'T20 Ground Truth vs Retrieved Chunks',
        language: 'text',
        code: `QUERY: "i cancelled coach halfway thru the month do i get the rest back"

RETRIEVED (BM25 k=3 in BOTH v1.0 and v1.1):
  1. coach_help#free-trial-and-subscription
  2. row_manual#care-and-maintenance         <-- irrelevant
  3. pulse_manual#replacing-the-battery        <-- irrelevant

MISSING CHUNK NEEDED TO ANSWER:
  policies#coach-subscription:
  "BeefCake Coach includes a 14-day free trial. You can cancel any time.
   When you cancel, you keep access until the end of the current billing period.
   We don't give refunds for partial months."`,
        caption: 'Without reading the retrieved context inside the trace, you might keep rewriting the prompt forever and never fix T20.',
      },
    },
    {
      id: 'hamel-fix-order',
      heading: '3. Hamel Husain\'s Fix Order: Fix the Lowest Layer First',
      content:
        'When an evaluation reveals failures, resist the urge to immediately jump to a bigger model or fine-tuning. Follow Hamel Husain\'s practical fix hierarchy: start at the simplest, lowest, highest-leverage layer and move up only when the layer below is solid.',
      table: {
        headers: ['Priority', 'System Layer', 'Why Start Here', 'Concrete BeefCake Example'],
        rows: [
          ['1st (Lowest)', 'Data & Retrieval', 'No prompt or model can cite a policy that is missing, stale, or not retrieved.', 'Fix BM25 / chunking / hybrid search or increase `k` so `policies#coach-subscription` surfaces for T20.'],
          ['2nd', 'Prompts & Instructions', 'Fast, cheap, reversible changes to rules, formatting, and decision boundaries.', 'The v1.1 policy-grounding rule that fixed T10, T18, and T21 and stopped T20 from inventing a refund.'],
          ['3rd', 'Tools & Workflow', 'Clear tool schemas, descriptions, and deterministic preconditions prevent bad actions.', 'Add explicit 30-day date check inside `start_return` or tighten router split for mixed billing+return queries (`M1`).'],
          ['4th', 'Model Choice', 'Bigger/newer models improve reasoning but increase latency and cost.', 'Only upgrade if retrieval, prompts, and tools are verified clean and the model still fails complex reasoning.'],
          ['5th (Last)', 'Sampling Settings', 'Temperature/top-p tweaks tune variance but rarely fix systemic knowledge bugs.', 'Lower temperature to reduce occasional phrasing drift or nondeterministic JSON formatting.'],
        ],
      },
    },
    {
      id: 'iterating-in-rounds',
      heading: '4. Iterating in Rounds & Promoting Passed Cases',
      content:
        'Think in clean versioned rounds: `v1.0` (baseline) -> `v1.1` (prompt grounding rule: stops hallucinations on T10/T18/T21, turns T20 into an honest hedge) -> `v1.2` (retrieval fix: surfaces `policies#coach-subscription` so T20 gives the true "no partial-month refunds" answer). After each round is verified, promote the newly solved capability cases into your permanent CI regression suite so they can never silently regress later.',
      keyPoints: [
        'Track versioned scorecards side by side (`v1.0`, `v1.1`, `v1.2`) on the exact same frozen benchmark snapshot.',
        'Promote solved capability cases into regression tests so quality ratchets strictly upward over time.',
        'Keep a small pool of fresh, hard capability cases rotating in from production so you do not overfit your static suite.',
      ],
    },
    {
      id: 'four-production-evidence-streams',
      heading: '5. Four Kinds of Production Evidence',
      content:
        'Once your system is live, offline benchmarks alone are no longer enough. Combine four complementary evidence streams to keep discovering what to improve next — while tracking cost and efficiency at scale so quality improvements stay economically sustainable.',
      table: {
        headers: ['Evidence Stream', 'What It Catches', 'Example Signal', 'Action It Feeds'],
        rows: [
          ['Automated Monitoring', 'Latency spikes, token/cost blowups, tool errors, judge rate shifts', 'Avg tokens per ticket jumps +35% on `returns and warranty`', 'Investigate loop/retry regression or bloated retrieved context'],
          ['Manual Review', 'Subtle reasoning bugs, policy nuance, judge blind spots', 'Reviewer tags 4 traces where bot hedged despite policy existing', 'New failure mode / rubric update / retrieval fix'],
          ['User Feedback', 'Real customer dissatisfaction (explicit + behavioral)', 'Thumbs-down, user rephrasing twice, abandoning, or escalating', 'High-priority capability cases pulled into golden dataset'],
          ['A/B Testing', 'Whether an offline win actually improves user outcomes online', 'v1.2 lowers human escalation rate from 18% to 11% with flat cost', 'Promote winner to 100% traffic and lock in regression suite'],
        ],
      },
    },
    {
      id: 'future-of-evals',
      heading: '6. The Future of Evals: AI Assisting the Loop',
      content:
        'As systems scale to millions of traces, the mechanics of evaluation are becoming increasingly agentic. Perspectives from practitioners like Laurie Voss and Arize co-founder Aparna Dhinakaran point to a future where specialized agents read massive trace volumes, cluster failure themes automatically, propose targeted prompt or retrieval fixes, run regression suites, and evaluate full multi-step trajectories — dramatically accelerating iteration speed.',
      callout: {
        type: 'tip',
        title: 'What Humans Still Own',
        body: 'Even when agents automate trace reading, judge running, and fix proposals, humans still own the definition of "good": product taste, policy accuracy, acceptable risk thresholds, and deciding which customer outcomes actually matter.',
      },
    },
    {
      id: 'capstone-eval-loop',
      heading: '7. Capstone Recap: The Complete AI Eval Loop (Modules 1 -> 7)',
      content:
        'Every module in this course connects into one continuous engineering cycle. Whenever you start a new AI feature — or inherit a noisy one in production — walk this loop from top to bottom:',
      table: {
        headers: ['Module', 'Stage in Loop', 'Core Output'],
        rows: [
          ['Module 1', 'Frame & Choose Evals', 'Scoped risk profile, user flows, and right eval type for the app'],
          ['Module 2', 'Error Analysis', 'Real traces reviewed via open coding -> axial coding into concrete failure modes'],
          ['Module 3', 'Rubrics & Eval Suite', 'Written rubrics verified with Cohen\'s kappa, code checks, and paired McNemar stats'],
          ['Module 4', 'Component Evals', 'Isolated retrieval (Hit/Recall/Precision/MRR), groundedness, and tool/trajectory checks'],
          ['Module 5', 'LLM Judges & Alignment', 'Calibrated judges split train/dev/test with TPR/TNR and Rogan-Gladen correction'],
          ['Module 6', 'Multi-Agent, Prod & CI', 'OpenTelemetry/Phoenix traces, MAST diagnosis, review queues, and strict per-check CI gates'],
          ['Module 7', 'Close the Loop', 'Isolated hypotheses, lowest-layer fixes (Data -> Prompt -> Tools -> Model), promoted regressions'],
        ],
      },
    },
  ],
  repoExamples: [
    {
      title: 'v1.0 vs v1.1 Grounding Rule',
      repoPath: 'beefcake/bot.py',
      description: 'The single isolated variable changed between `v1.0` and `v1.1` — one clear policy-grounding rule.',
      language: 'python',
      code: `# Added in PROMPTS["v1.1"] (exact single-variable change):
"When a question is about returns, warranties, refunds, or billing, "
"only state policies exactly as they appear in the context. "
"If the context doesn't cover it, say you're not sure and suggest "
"contacting BeefCake Support."`,
      takeaway: 'Clean single-variable changes let you attribute the 8 -> 4 drop in `Invents policy` directly to this rule — and clearly reveal that T20 needed retrieval next.',
    },
    {
      title: 'Paired Diff Audit Script',
      repoPath: 'data/traces_v1_labeled.csv vs data/traces_v1.1_labeled.csv',
      description: 'Compare exact outputs across versions to inspect EVERY flipped trace before trusting summary counts.',
      language: 'python',
      code: `import csv
with open("data/traces_v1_labeled.csv") as f:
    v1 = {r["Trace ID"]: r for r in csv.DictReader(f)}
with open("data/traces_v1.1_labeled.csv") as f:
    v11 = {r["Trace ID"]: r for r in csv.DictReader(f)}

for tid in sorted(v1):
    if v1[tid]["AI Response"] != v11[tid]["AI Response"]:
        print(tid, v1[tid]["Invents policy"], "->", v11[tid]["Invents policy"])`,
      takeaway: 'Only 4 rows changed (`T10`, `T18`, `T20`, `T21`). Reading all 4 takes 60 seconds and immediately exposes the T20 retrieval miss.',
    },
    {
      title: 'Coach Policy Ground Truth',
      repoPath: 'docs/policies.md',
      description: 'The exact section BM25 top-3 missed for T20, proving the next fix belongs in retrieval rather than the prompt.',
      language: 'markdown',
      code: `## Coach subscription

BeefCake Coach includes a 14-day free trial. You can cancel any time.
When you cancel, you keep access until the end of the current billing period.
We don't give refunds for partial months.`,
      takeaway: 'Always verify whether the ground truth actually reached the model context before blaming the model for hedging or failing.',
    },
  ],
  phoenixGuide: {
    title: 'Arize Phoenix Hands-On Lab: Iterative Experiments & Continuous Loop',
    description:
      'Use Arize Phoenix to compare versions side by side, filter traces by metadata or annotations, and turn real production failures into permanent golden dataset cases.',
    whyPhoenixHere:
      'While the companion repo stores Python/CSV eval notebooks separately from `phoenix_export.py`, Phoenix shines as your iterative trace cockpit: tagging versioned runs (`v1.0`, `v1.1`, `v1.2`), filtering errors, and exporting failing traces back into your regression set.',
    steps: [
      {
        stepNumber: 1,
        title: 'Filter Traces by Version Metadata',
        instruction:
          'Every root span exported by `beefcake/phoenix_export.py` includes `metadata` JSON with `trace_id`, `version`, `source`, and `end_state`. Filter your Phoenix project view to isolate runs from a single experiment version.',
        code: `# Export traces for comparison in the same project
# Keep prompt/version labels explicit in trace metadata
metadata = {
    "trace_id": tr.trace_id,
    "version": tr.version,   # e.g. "v1.0", "v1.1", "v1.2-retrieval"
    "source": tr.source,
    "end_state": tr.end_state,
}`,
        language: 'python',
        uiTip: 'In Phoenix, use the filter bar on the Traces table to compare `version` tags and spot latency/token shifts across iterations.',
      },
      {
        stepNumber: 2,
        title: 'Inspect Retrieval Spans Before Touching Prompts',
        instruction:
          'When a trace flips to a hedge (like T20), open its retrieval/tool span (`search_docs`) and inspect the returned `chunk_ids`. Confirm whether the ground-truth doc actually appeared in top-k.',
        code: `search_docs output:
  chunk_ids: [
    "coach_help#free-trial-and-subscription",
    "row_manual#care-and-maintenance",
    "pulse_manual#replacing-the-battery"
  ]
  # Missing: "policies#coach-subscription"`,
        language: 'text',
        uiTip: 'Never iterate on a prompt to fix a query whose required policy chunk is missing from the retrieved context span.',
      },
      {
        stepNumber: 3,
        title: 'Annotate Failures and Build a Continuous Dataset Loop',
        instruction:
          'Use human review tags or exported annotations in Phoenix to flag interesting traces (e.g., `retrieval-miss`, `policy-hedge`, `misroute`). Periodically export those flagged trace inputs and expected ground truth into your golden CSV/JSONL files.',
        code: `# Continuous loop workflow:
# 1. Production trace arrives in Phoenix -> sampled into review queue
# 2. Reviewer inspects span waterfall -> tags root cause (e.g. retrieval-miss)
# 3. Export trace query + expected chunk/answer -> append to data/test_questions.csv
# 4. Fix lowest layer (Data/Retrieval -> Prompt -> Tools -> Model)
# 5. Re-run CI gates (scripts/run_ci_evals.py) -> promote passed case to regression`,
        language: 'text',
        uiTip: 'Keep capability cases (new failures) tagged separately from locked regression cases so your CI gates stay sharp and informative.',
      },
    ],
  },
  instructor: {
    name: 'Nadia Patel',
    role: 'Principal AI Product Engineer',
    greeting:
      'Congratulations on reaching Module 7! This is where all the tracing, rubrics, judges, and CI work pays off. Let\'s turn failure analysis into calm, compounding product improvements.',
    mindset:
      'Treat every change as one clean hypothesis tested on both capability and regression cases — and always check Data/Retrieval before rewriting another sentence of your prompt.',
    commonPitfall:
      'Celebrating a rubric flip from FAIL to PASS without reading the new answer. On T20, `Invents policy` flipped to PASS only because the bot said "I\'m not sure" — leaving the customer without the real no-refund policy.',
    guidedPrompts: [
      {
        label: 'Why fix retrieval before prompt?',
        prompt: 'Why does Hamel Husain recommend fixing Data & Retrieval before tweaking the prompt?',
        response:
          'Because downstream layers cannot recover missing facts. On T20, even the smartest prompt and largest model cannot reliably state BeefCake\'s "no partial-month refunds" policy if BM25 top-3 never returns `policies#coach-subscription`. Fixing the lowest layer solves the root cause permanently.',
      },
      {
        label: 'Why commit to "good enough" first?',
        prompt: 'Why should we decide what "good enough" means BEFORE looking at experiment results?',
        response:
          'Humans are great at post-hoc rationalization. If you set the bar after seeing the diff, a noisy improvement feels like a win. Pre-committing thresholds (e.g., fix >= 3 policy errors, 0 regressions, no added latency) keeps ship/no-ship decisions honest.',
      },
      {
        label: 'Capability vs regression?',
        prompt: 'When does a capability eval become a regression eval?',
        response:
          'Right after you fix it and verify it passes reliably! Capability evals live at the frontier where your system still struggles; regression evals lock in every win inside CI so future prompt, retrieval, or model upgrades never quietly break it again.',
      },
      {
        label: 'What will AI automate next?',
        prompt: 'If AI agents can soon read traces and propose fixes, what do engineers still do?',
        response:
          'Engineers own the definition of "good": setting product goals, adjudicating subtle policy/brand edge cases, designing safe tool boundaries, and verifying that automated improvements actually translate into better customer outcomes in A/B tests.',
      },
    ],
  },
  qa: [
    {
      id: 'm7-q1',
      category: 'Root Cause',
      difficulty: 'Core',
      question: 'Why was T20 still a problem in v1.1 even though the `Invents policy` rubric marked it PASS?',
      answer:
        'In v1.0, the bot hallucinated a prorated refund. In v1.1, the new policy-grounding rule made it hedge ("I\'m not sure... contact Support"), which avoided inventing a policy so the rubric passed. However, `docs/policies.md#coach-subscription` clearly states no partial-month refunds. Opening the trace revealed BM25 top-3 missed that chunk, so the real problem is retrieval.',
    },
    {
      id: 'm7-q2',
      category: 'Fix Strategy',
      difficulty: 'Core',
      question: 'What is Hamel Husain\'s recommended order for fixing AI system failures?',
      answer:
        'Fix the lowest, simplest layer first: (1) Data & Retrieval, (2) Prompts & Instructions, (3) Tools & Workflow, (4) Model choice, and (5) Sampling settings. Fixing a missing doc chunk or unclear tool description solves systemic problems more cheaply and reliably than switching models.',
    },
    {
      id: 'm7-q3',
      category: 'Experimentation',
      difficulty: 'Core',
      question: 'Why must every improvement experiment run BOTH capability cases and regression cases?',
      answer:
        'Capability cases verify whether your hypothesis actually fixed the targeted failure. Regression cases verify you didn\'t break behaviors that already worked — for example, a stricter policy-grounding prompt might stop hallucinations but cause unnecessary hedging on questions the docs do answer.',
    },
    {
      id: 'm7-q4',
      category: 'Experimentation',
      difficulty: 'Interview',
      question: 'How do you guarantee a fair comparison between v1.0 and v1.1?',
      answer:
        'Change exactly one variable (here, adding one policy-grounding rule to the prompt) while holding everything else constant: the exact same test cases, retrieved chunks, model snapshot, sampling settings, and evaluator/rubric. Inspect paired per-case diffs rather than only comparing aggregate averages.',
    },
    {
      id: 'm7-q5',
      category: 'Production',
      difficulty: 'Deep Dive',
      question: 'What are the four kinds of production evidence used to drive the next improvement cycle?',
      answer:
        '1. Automated monitoring (latency, tokens, cost, error/judge rate shifts). 2. Manual review (deep inspection of sampled traces). 3. User feedback (explicit thumbs plus behavioral signals like rephrasing, abandoning, or escalating). 4. A/B testing (confirming offline wins improve live outcomes at acceptable cost).',
    },
    {
      id: 'm7-q6',
      category: 'Future',
      difficulty: 'Deep Dive',
      question: 'According to Laurie Voss and Aparna Dhinakaran, what changes as evals become agentic — and what stays human?',
      answer:
        'Agents increasingly take over heavy-lifting tasks: scanning huge trace volumes, clustering failure themes, proposing fixes, running regression suites, and judging multi-step trajectories. Humans still own defining what "good" means, adjudicating edge cases, setting risk tolerances, and steering product direction.',
    },
    {
      id: 'm7-q7',
      category: 'CI/CD',
      difficulty: 'Interview',
      question: 'How should your golden dataset evolve over time as your bot improves?',
      answer:
        'Promote solved capability cases into your permanent CI regression suite so quality ratchets upward. Continuously feed fresh, hard examples discovered in production monitoring and manual review into your capability set so your evaluation never stagnates or overfits.',
    },
  ],
  summary: {
    bullets: [
      'Run every fix as a 5-step experiment: pick from explanations, form one hypothesis, compare fairly, include capability + regression cases, and pre-commit "good enough".',
      'Always read the trace diff even when a rubric turns green — T20 flipped to PASS by hedging, hiding a BM25 retrieval miss on `policies#coach-subscription`.',
      'Follow Hamel Husain\'s fix order: Data/Retrieval -> Prompt -> Tools & Workflow -> Model -> Sampling settings.',
      'Combine monitoring, manual review, user feedback, and A/B testing to feed real production failures back into your eval suites.',
      'You now have the full AI Eval Loop from Modules 1 to 7: frame -> analyze -> rubric -> components -> judges -> multi-agent/prod/CI -> close the loop.',
    ],
    nextModuleBridge:
      'You have completed all 7 modules of the AI Evals course! Pick one real AI feature you own and run one full turn of the loop this week: collect 20 traces, open-code them, write one rubric, fix the lowest broken layer, and lock the win into CI.',
  },
  quickLearns: [
    {
      term: 'Single-Variable Hypothesis',
      takeaway: 'Change one thing at a time so you know for certain what caused a diff.',
    },
    {
      term: 'T20 Retrieval Trap',
      takeaway: 'A prompt rule stopped hallucination (rubric PASS) while missing context still hid the real answer.',
    },
    {
      term: 'Hamel\'s Fix Order',
      takeaway: 'Data/Retrieval -> Prompt -> Tools & Workflow -> Model -> Sampling settings.',
    },
    {
      term: 'Capability -> Regression',
      takeaway: 'Solve hard cases in capability evals, then lock them into strict CI regression suites.',
    },
    {
      term: 'Pre-Committed Threshold',
      takeaway: 'Define "good enough" before viewing results to avoid moving the goalposts.',
    },
    {
      term: '4 Prod Evidence Streams',
      takeaway: 'Monitoring, Manual Review, User Feedback (explicit + behavioral), and A/B Testing.',
    },
  ],
  checklist: [
    'Run the paired diff snippet comparing `traces_v1_labeled.csv` vs `traces_v1.1_labeled.csv` and inspect all 4 changed rows.',
    'Open `docs/policies.md#coach-subscription` alongside T20\'s retrieved chunks to confirm the BM25 retrieval miss.',
    'Write one concrete hypothesis for your own AI app using the 5-step experiment protocol and pre-commit your success bar.',
    'Audit your last 3 fixes against Hamel Husain\'s fix order — did you reach for prompts or models before checking retrieval/data?',
    'Promote at least 5 solved capability cases into a permanent regression suite.',
  ],
};
