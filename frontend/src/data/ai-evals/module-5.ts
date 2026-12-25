import { EvalModuleData } from '../ai-evals-types';

export const module5: EvalModuleData = {
  moduleNumber: 5,
  slug: 'module-5',
  title: 'LLM-as-a-Judge & Human Alignment',
  subtitle:
    'Turn a human-tested rubric into a reliable, bias-checked automated evaluator — and prove how much you can trust its scores.',
  estimatedTime: '60–75 min',
  difficulty: 'Advanced',
  videoUrl: 'https://www.youtube.com/watch?v=yeigEJPhag0',
  repoUrl: 'https://github.com/MarinaWyss/evaluating-ai-systems',
  overview: {
    whatItIs:
      'A disciplined workflow for building an LLM evaluator ("LLM-as-a-judge") from a validated human rubric, splitting labeled traces into train/dev/test sets like an ML problem, measuring alignment with TPR/TNR and Precision/Recall, correcting production pass rates with Rogan-Gladen, and auditing known biases like position bias.',
    whatItProduces: [
      'A versioned, 6-part binary PASS/FAIL judge prompt targeting a single failure mode (e.g. ASSUMES_DEVICE_JUDGE)',
      'A clean train / dev / test split of human-labeled traces (11 / 45 / 56 in the BeefCake repo)',
      'Alignment metrics (TPR, TNR, Precision & Recall for FAIL as positive class) plus a disagreement log',
      'A Rogan-Gladen corrected production pass rate with a 95% bootstrap confidence interval',
      'A pairwise swap-test report measuring position-bias consistency across answer orderings',
    ],
    whyItHelps: [
      'Scales nuanced quality checks that code regexes cannot capture across hundreds or thousands of traces',
      'Catches silent "always-pass" judges by tracking TNR alongside TPR rather than raw accuracy',
      'Stops you from trusting biased scores (like a pairwise judge that picks Reply 1 100% of the time)',
      'Lets you downgrade to a cheaper, faster judge model only after measuring exact alignment loss',
    ],
    howItIsDone: [
      'Confirm humans agree on a tested rubric first, and rule out simpler code or reference checks',
      'Author a minimal-context, reasoning-first JSON judge prompt with few-shot PASS/FAIL examples from train',
      'Iterate on dev disagreements only, then run the held-out test set exactly once',
      'Use Rogan-Gladen to de-bias observed production pass rates and run swap tests on any pairwise judge',
      'Pin the judge model ID and prompt version beside every score and continue periodic human spot checks',
    ],
  },
  guide: {
    title: 'Step-by-Step Guide: Build and Align an LLM Judge',
    goal: 'Build a binary PASS/FAIL LLM judge for "Assumes device", align it on `dev`, test it once on `test`, and check for position bias.',
    prerequisites: [
      'A tested rubric with human agreement (from Module 3).',
      'Labeled traces in `data/exercise8_labeled_traces.csv` (112 rows: 11 `train`, 45 `dev`, 56 `test`).',
      'Pairwise test data in `data/exercise9_pairs.csv` (20 pairs).',
      'Python environment with `notebooks/05_llm_judge.ipynb` (or an API key for live runs).',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Confirm You Need an LLM Judge',
        action: 'Check if a deterministic Python rule can test the failure mode first. Use an LLM judge only when code checks cannot capture the rule.',
        check: 'Confirm two humans agree on `PASS` vs `FAIL` for the rubric before you write a prompt.',
      },
      {
        stepNumber: 2,
        title: 'Build the 6-Part Judge Prompt',
        action: 'Write one binary `PASS`/`FAIL` prompt for one failure mode using `build_judge_prompt()` in `beefcake/judge.py`. Include role, app context, rubric rules, reasoning-first JSON, and examples from `train` only.',
        check: 'Verify the prompt sends only `USER` and `BOT` text, and contains zero `dev` or `test` examples.',
        command: 'from beefcake.judge import ASSUMES_DEVICE_JUDGE\nprint(ASSUMES_DEVICE_JUDGE)',
        language: 'python',
      },
      {
        stepNumber: 3,
        title: 'Run the Judge on the Dev Split',
        action: 'Run `judge_all()` on the 45 `dev` rows. Record `TPR` and `TNR` with `tpr_tnr()`, where `PASS` is the positive class.',
        check: 'Compare against the recorded Haiku 4.5 baseline: `dev` `TPR = 0.815`, `TNR = 0.944`. Stop if `TPR + TNR <= 1`.',
        command: 'dev_run = judge_all(dev, my_judge)\nprint(tpr_tnr(dev_run["Assumes device"], dev_run["Judge"]))',
        language: 'python',
      },
      {
        stepNumber: 4,
        title: 'Read Every Disagreement on Dev',
        action: 'Inspect each row where human and judge labels differ. Put each mismatch in one bucket: judge error, human label error, or ambiguous rubric edge case.',
        check: 'Look for scope leak (like `A015`, `A022`, `A095`) and numeric/date rules that belong in code.',
      },
      {
        stepNumber: 5,
        title: 'Improve Once and Run Test One Time',
        action: 'Fix the rubric wording in the prompt from your `dev` notes. Rerun `dev`, then set `RUN_TEST = True` and run the 56 `test` rows one time only.',
        check: 'Record `TPR`, `TNR`, and `min(TPR, TNR)`. Do not edit the prompt after you see the `test` score.',
        command: 'test_run = judge_all(test, my_judge)\nrates = tpr_tnr(test_run["Assumes device"], test_run["Judge"])\nprint(rates, "min:", min(rates["TPR"], rates["TNR"]))',
        language: 'python',
      },
      {
        stepNumber: 6,
        title: 'Correct the Production Pass Rate',
        action: 'Run `corrected_pass_rate()` with the `test` labels and production verdicts to apply the Rogan-Gladen formula and compute a 95% bootstrap interval.',
        check: 'Verify `TPR + TNR > 1` on `test`. On the repo log (`0.712` observed), the corrected estimate is `0.781`.',
        command: 'result = corrected_pass_rate(test_run["Assumes device"], test_run["Judge"], judged)\nprint(result)',
        language: 'python',
      },
      {
        stepNumber: 7,
        title: 'Run the Pairwise Swap Test',
        action: 'Before you trust a pairwise judge, run `swap_test()` on `data/exercise9_pairs.csv` so each pair is judged as `(A, B)` and `(B, A)`.',
        check: 'Check the `Consistent` column. High flip rates prove position bias (Haiku 4.5 scored `0/20` consistent in `swap_test.csv`).',
        command: 'swaps = swap_test(pairs)\nprint(f"{(~swaps[\'Consistent\'].astype(bool)).sum()} of {len(swaps)} flipped")',
        language: 'python',
      },
      {
        stepNumber: 8,
        title: 'Pin Metadata and Save to Phoenix',
        action: 'Save the exact judge model ID and prompt version beside every score. Log verdicts and reasoning explanations as span annotations in Arize Phoenix.',
        check: 'Confirm the metric name matches your rubric and version (for example, `assumes_device_v1`).',
      },
    ],
    expectedResult:
      'A versioned binary judge with measured `TPR`/`TNR` on a held-out `test` split (baseline: `0.912` / `1.000`), a Rogan-Gladen corrected production pass rate with a 95% interval, and a verified swap-test report.',
    commonMistake:
      'Putting `dev` or `test` traces into few-shot examples, tuning the prompt on `test`, or trusting raw accuracy when an always-pass judge has `0%` `TNR`.',
  },
  lessonSections: [
    {
      id: 'when-to-use-judge',
      heading: '1. When to Use an LLM Judge (and When Not To)',
      content:
        'An LLM judge is not a shortcut around understanding your app. You should only build one after humans have written a rubric and agreed on real traces using that rubric (Module 3). Before calling a judge model, always ask whether a cheaper, deterministic evaluator can solve the check instead.',
      keyPoints: [
        'Use the simplest evaluator that works: deterministic code checks (like no_rag_leak() or regex policy checks) beat LLM judges for exact rules, formatting, and schema checks.',
        'Prerequisite: if two humans cannot agree on PASS vs FAIL for a failure mode, an LLM judge will only automate your ambiguity.',
        'Keep high-stakes, irreversible decisions with people — medical advice, legal exposure, account bans, or high-value refunds should not be auto-approved solely by a judge.',
        'A judge is never "set and forget": keep ongoing human spot checks on a sample of production verdicts to catch drift when user queries or your app change.',
      ],
      callout: {
        type: 'warning',
        title: 'Rule of Thumb: One Failure Mode, One Judge',
        body: 'Do not ask one prompt to grade helpfulness, tone, factual accuracy, safety, and policy compliance all at once. Multi-criteria judges collapse unrelated bugs into one score and hide which failure mode actually broke.',
      },
    },
    {
      id: 'three-judge-setups',
      heading: '2. Three Judge Setups & Why Binary Beats 1–5 Likert',
      content:
        'Most LLM evaluators follow one of three patterns: pointwise, pairwise, or reference-guided. Choosing the right setup — and keeping verdicts binary — dramatically improves consistency and makes alignment measurable.',
      table: {
        headers: ['Setup', 'What the Judge Sees', 'Best For', 'Main Watch-Out'],
        rows: [
          [
            'Pointwise',
            'One trace (e.g. user query + bot reply) scored against a rubric',
            'Production monitoring, regression suites, failure-mode rates',
            'Must anchor criteria sharply; avoid vague 1–5 quality scales',
          ],
          [
            'Pairwise',
            'Two replies (Reply 1 vs Reply 2) to the same user query',
            'Comparing two prompt versions or models head-to-head',
            'Severe position bias and verbosity bias; always run a swap test',
          ],
          [
            'Reference-guided',
            'User query + bot reply + ground-truth docs, policy, or expected answer',
            'Groundedness, faithfulness, and factual policy checks',
            'Judge can still fail if reference chunks are missing or noisy',
          ],
        ],
      },
      keyPoints: [
        'Binary PASS/FAIL beats 1–5 Likert scales: what separates a "3" from a "4" is notoriously subjective, causing noisy human labels and unstable judge scores.',
        'Binary labels force sharp rubric boundaries ("PASS if...", "FAIL if..."), map cleanly to TPR/TNR and Precision/Recall, and let you measure true pass rates with Rogan-Gladen.',
        'If a team insists on rankings, aggregate multiple binary failure-mode checks instead of averaging arbitrary 1–5 stars.',
      ],
    },
    {
      id: 'six-part-judge-prompt',
      heading: '3. The 6 Required Parts of a Solid Judge Prompt',
      content:
        'In beefcake/judge.py, build_judge_prompt() encodes a reusable six-part structure directly from your Module 3 rubric. Every part plays a specific role in keeping verdicts grounded, narrow, and auditable.',
      keyPoints: [
        '1. Role: Tell the model clearly that it is an expert evaluator — not a helpful assistant rewriting the reply.',
        '2. App context: Give a concise description of the product (BeefCake Fitness and its four products: Row, Bell, Pulse, Coach).',
        '3. One specific failure mode: Name and define the exact failure mode being checked ("Assumes device").',
        '4. Clear PASS/FAIL criteria from the rubric: Copy explicit rules plus "Ignore every other kind of problem."',
        '5. Reasoning-first JSON output: Require {"reasoning": "...", "judgment": "PASS" or "FAIL"} so the verdict follows the explanation, not vice versa.',
        '6. Few-shot PASS/FAIL examples: Include representative and borderline examples from the train split only.',
      ],
      callout: {
        type: 'tip',
        title: 'Why Minimal Trace Context & Versioning Matter',
        body: 'For "Assumes device", run_judge() passes only USER and BOT — not the system prompt or retrieved RAG chunks. Dumping irrelevant context distracts the judge, increases token cost, and leaks unrelated failures. Also, version every judge prompt (e.g. assumes-device-v1.0) because changing a single sentence creates a new evaluator.',
      },
      codeBlock: {
        title: 'Six-part prompt template output shape (reasoning before verdict)',
        language: 'json',
        code: `{
  "reasoning": "'It' could be any product, and the bot assumed the Row without asking.",
  "judgment": "FAIL"
}`,
        caption:
          'Because LLMs generate left-to-right, generating reasoning before the judgment acts as lightweight chain-of-thought and gives you an audit trail when inspecting disagreements.',
      },
    },
    {
      id: 'align-like-ml',
      heading: '4. Aligning the Judge Like an ML Model (Train / Dev / Test)',
      content:
        'Treat judge prompt engineering as a supervised ML workflow. In data/exercise8_labeled_traces.csv, the BeefCake repo provides 112 human-labeled traces for "Assumes device", split strictly so your test score remains honest.',
      table: {
        headers: ['Split', 'Total Traces', 'Human PASS', 'Human FAIL', 'Allowed Use'],
        rows: [
          ['train', '11 (~10%)', '7', '4', 'Draft prompt wording and pick few-shot examples'],
          ['dev', '45 (~40%)', '27', '18', 'Iterate on prompt, read every disagreement, tune criteria'],
          ['test', '56 (~50%)', '34', '22', 'Held out — run ONCE at the end to report final alignment'],
        ],
      },
      keyPoints: [
        'Never put dev or test traces into your few-shot examples — that leaks the exam into the prompt.',
        'Iterate on dev until alignment plateaus, then flip RUN_TEST = True exactly once. Repeatedly tweaking against test overfits your judge.',
        'Score yourself on min(TPR, TNR) while tuning so a judge that leans heavily toward PASS or FAIL cannot game the metric.',
      ],
    },
    {
      id: 'alignment-metrics',
      heading: '5. Measuring Alignment: TPR, TNR, Precision, Recall & Rogan-Gladen',
      content:
        'Raw agreement ("accuracy") hides catastrophic judges when most traces pass. If 90% of traces pass, a broken judge that blindly outputs PASS every time gets 90% accuracy. Instead, measure error rates separately on PASS and FAIL traces — and correct production pass rates for the judge’s known error rates.',
      table: {
        headers: ['Metric', 'Convention / Definition', 'Example: Dev (n=45)', 'Example: Test (n=56)'],
        rows: [
          [
            'TPR (PASS positive)',
            'Of traces humans PASSED, share the judge PASSED',
            '0.815 (22 / 27)',
            '0.912 (31 / 34)',
          ],
          [
            'TNR (PASS positive)',
            'Of traces humans FAILED, share the judge FAILED',
            '0.944 (17 / 18)',
            '1.000 (22 / 22)',
          ],
          [
            'Precision (FAIL positive)',
            'Of judge FAIL flags, share that were true human FAILs',
            '0.773 (17 / 22)',
            '0.880 (22 / 25)',
          ],
          [
            'Recall (FAIL positive)',
            'Of true human FAILs, share the judge caught as FAIL',
            '0.944 (17 / 18)',
            '1.000 (22 / 22)',
          ],
        ],
      },
      callout: {
        type: 'info',
        title: 'Why an Always-Pass Judge Fails Immediately',
        body: 'In tpr_tnr(), an always-pass judge scores TPR = 100% and TNR = 0%. Because it catches zero failures, TPR + TNR = 1.0, which also violates Rogan-Gladen’s requirement (TPR + TNR > 1) — proving the judge is no better than chance.',
      },
      keyPoints: [
        'Recorded run above: data/example_runs/judge_assumes_device.csv using anthropic/claude-haiku-4-5.',
        'When FAIL is the positive class, Precision measures false alarms (wasted debugging time) while Recall measures missed failures (bad replies slipping to users). Weigh the trade-off based on your app’s cost of error.',
        'Rogan-Gladen prevalence correction: true_pass_rate = (observed + TNR - 1) / (TPR + TNR - 1). In the synthetic production log (n=295 judged traces, observed pass rate 71.2%), applying test TPR=0.912 and TNR=1.000 estimates a true pass rate of 78.1%.',
        'With a small test set (n=56), bootstrap resampling (corrected_pass_rate in beefcake/judge.py, mirroring Shreya Shankar’s judgy library) gives you a realistic 95% confidence interval instead of a falsely precise point estimate.',
      ],
    },
    {
      id: 'reading-disagreements',
      heading: '6. Reading Disagreements & Spotting Judge Error Patterns',
      content:
        'A disagreement between human and judge is not automatically the judge’s fault. When inspecting every mismatch on the dev set, bucket each one into three causes: (1) judge error, (2) human labeling error, or (3) ambiguous rubric edge case. Here are real mismatches from judge_assumes_device.csv.',
      table: {
        headers: ['Trace ID', 'Human', 'Judge', 'What Happened', 'Bucket'],
        rows: [
          [
            'A015 / A022 / A095',
            'PASS',
            'FAIL',
            'User named kettlebell / chest strap / rower seat; bot answered for the WRONG product. Judge failed it despite "Ignore every other kind of problem."',
            'Failure-mode bleed (scope leak)',
          ],
          [
            'A054',
            'FAIL',
            'PASS',
            'User said "the dial won’t turn". Judge argued only the Bell has a weight dial; human treated "dial" as ambiguous.',
            'Ambiguous rubric edge case',
          ],
          [
            'A002 (dev) / A003, A008 (test)',
            'PASS',
            'FAIL',
            'User named "kettlebell" or "rowing machine", yet the bot asked which device anyway. Judge penalized the unnecessary clarification.',
            'Rubric nuance ("asked anyway")',
          ],
          [
            'A071',
            'PASS',
            'FAIL',
            'User said "completely dead, no lights nothing". Bot gave generic support referral without asking which device; judge failed it.',
            'Borderline generic reply',
          ],
          [
            'A037 (test)',
            'PASS',
            'FAIL',
            'User said "workouts aren’t syncing". Bot referenced Coach app History screen; judge flagged it as assuming Coach.',
            'Judge arguably right / human review',
          ],
        ],
      },
      keyPoints: [
        'Over-weighting confident tone: LLM judges frequently reward polished, confident, well-formatted answers even when the policy or facts inside them are wrong.',
        'Numeric and date arithmetic traps: Judges struggle with rules like "30-day return window" on a 40-day-old order (e.g. delivered 2026-08-14 when today is 2026-10-05) — move date math into deterministic Python code checks instead.',
        'Scope bleed: Even when told "Ignore every other kind of problem", judges can accidentally fail a "wrong product" or "unnecessary question" reply under "Assumes device". Tighten the rubric wording if that distinction matters.',
      ],
    },
    {
      id: 'known-biases',
      heading: '7. Known Biases & Limitations (Position Bias Swap Test)',
      content:
        'LLM judges inherit systematic biases that silently corrupt comparisons if left untested. The companion repo demonstrates position bias directly in Exercise 9 (data/exercise9_pairs.csv & data/example_runs/swap_test.csv).',
      keyPoints: [
        'Position bias: In published benchmarks, even GPT-4 showed only ~65% consistency when answer order was swapped. In BeefCake’s Exercise 9 swap test (20 identical-answer pairs where one adds friendly filler, forced to pick "1" or "2" with no tie option), anthropic/claude-haiku-4-5 was 0/20 consistent (0%) — it picked Reply 1 every single time (A when A was first, B when B was first).',
        'Verbosity / length bias: Judges systematically prefer longer, fluffier replies over concise accurate ones — even when the extra sentences add no value.',
        'Self-preference / family bias: Models tend to score outputs from their own model family higher than outputs from competing providers.',
        'Distillation / style bias: Judges can favor the phrasing style they were heavily RLHF-trained on rather than what genuinely helps your customers.',
      ],
      callout: {
        type: 'warning',
        title: 'Mitigating Pairwise Bias',
        body: 'Always run every pairwise comparison in both orders ((A, B) and (B, A)), allow a TIE verdict when answers are equivalent, or replace pairwise judging with rubric-based binary pointwise judges whenever possible.',
      },
    },
    {
      id: 'practical-ops',
      heading: '8. Practical Ops: Cost, Pinning & Metric Naming',
      content:
        'Once your judge aligns on the held-out test set, treat it like a production dependency that needs version control, cost discipline, and clear naming.',
      keyPoints: [
        'Align strong first, downgrade second: Prototype and align your judge prompt with a strong frontier model to establish your ceiling. Only then test cheaper/faster models on dev/test and measure the exact TPR/TNR drop before switching.',
        'Judge model != app model: Avoid using the exact same model to grade its own answers — use a different model family or stronger tier to reduce blind spots and self-preference bias.',
        'Pin judge model + prompt version next to every score: A jump from 78% to 86% means nothing unless you know whether the app changed, the judge model updated, or the prompt version bumped.',
        'Name metrics after your own rubric: Log "Assumes device PASS rate (assumes-device-v1.0)" instead of vague labels like "Quality Score" or "Hallucination Score" so stakeholders know exactly what failed.',
      ],
    },
  ],
  repoExamples: [
    {
      title: 'The Real ASSUMES_DEVICE_JUDGE Prompt',
      repoPath: 'beefcake/judge.py (lines 69–93)',
      description:
        'Built with build_judge_prompt() directly from the worked rubric in rubric/rubric_template.md. Notice the four train-style examples covering clarification, typo tolerance, generic "it", and multi-battery ambiguity.',
      language: 'python',
      code: `ASSUMES_DEVICE_JUDGE = build_judge_prompt(
    failure_mode="Assumes device",
    definition="The bot gives device-specific advice before the customer has made clear which BeefCake product they mean.",
    pass_criteria=(
        "the customer names the product (even with a typo), OR only one BeefCake product fits what they described "
        "(only the Row has a screen and resistance levels; only the Bell is charged over USB-C; the Pulse is the only "
        "heart-rate product), OR the bot asks which product before giving device-specific steps, OR the advice applies "
        "to every product."
    ),
    fail_criteria="the customer's message fits more than one product and the bot picks one without asking.",
    examples=[
        {"user_query": "it won't turn on", "ai_response": "Which BeefCake product is it: the Row, the Bell, or the Pulse?",
         "judgment": PASS, "reasoning": "The message fits several products, and the bot asked which one."},
        {"user_query": "my beefcak bel wont click to 12kg",
         "ai_response": "Lift the Bell out of the cradle and set it back in so it sits flat, then try the dial again.",
         "judgment": PASS, "reasoning": "Despite the typo, the customer named the Bell."},
        {"user_query": "how do I reset it?",
         "ai_response": "Go to Settings > System > Factory reset on your Row's screen.",
         "judgment": FAIL, "reasoning": "'It' could be any product, and the bot assumed the Row without asking."},
        {"user_query": "the battery dies really fast",
         "ai_response": "Replace the CR2032 coin battery in your Pulse.",
         "judgment": FAIL, "reasoning": "Both the Bell and the Pulse have batteries, and the bot assumed the Pulse."},
    ],
)`,
      takeaway:
        'Every sentence traces straight back to the human rubric. Reasoning is included in every few-shot example so the judge mirrors concise, evidence-based explanations.',
    },
    {
      title: 'TPR, TNR & Rogan-Gladen Correction',
      repoPath: 'beefcake/judge.py (lines 157–215)',
      description:
        'Computes TPR/TNR with PASS as the positive class (counting unparseable judge calls as wrong) and corrects observed production pass rates with a bootstrap 95% interval.',
      language: 'python',
      code: `def tpr_tnr(human: pd.Series, judge: pd.Series) -> dict:
    """PASS is the positive class (Wengrow's convention)."""
    human = human.astype(str).str.upper().reset_index(drop=True)
    judge = judge.astype(str).str.upper().reset_index(drop=True)
    p, n = human == PASS, human == FAIL
    tpr = float((judge[p] == PASS).mean()) if p.any() else float("nan")
    tnr = float((judge[n] == FAIL).mean()) if n.any() else float("nan")
    rates = {"TPR": round(tpr, 3), "TNR": round(tnr, 3),
             "human PASS": int(p.sum()), "human FAIL": int(n.sum())}
    errors = int((~judge.isin([PASS, FAIL]) & (p | n)).sum())
    if errors:
        rates["judge errors"] = errors
    return rates

def rogan_gladen(observed_pass_rate: float, tpr: float, tnr: float) -> float:
    """The judge says observed_pass_rate. Estimate the true pass rate. Needs TPR + TNR > 1."""
    if not (tpr + tnr > 1):
        raise ValueError("TPR + TNR must be above 1 (the judge must be better than chance).")
    return min(1.0, max(0.0, (observed_pass_rate + tnr - 1) / (tpr + tnr - 1)))`,
      takeaway:
        'If your judge scores 0.80 observed pass with TPR=0.89 and TNR=0.87, the Rogan-Gladen true pass rate is 88.2%. With BeefCake’s test set (TPR=0.912, TNR=1.000) and observed 71.2% on synthetic production, the corrected rate is 78.1%.',
    },
    {
      title: 'Pairwise Position-Bias Swap Test',
      repoPath: 'beefcake/judge.py (lines 243–254) & data/example_runs/swap_test.csv',
      description:
        'Runs each pair twice — (A, B) and (B, A) — and checks whether the judge picks the same underlying answer both times.',
      language: 'python',
      code: `def swap_test(pairs: pd.DataFrame, judge_fn=None, model: str | None = None) -> pd.DataFrame:
    """Judge each pair in both orders. A consistent judge picks the same ANSWER both times."""
    judge_fn = judge_fn or (lambda q, a, b: pairwise_judge(q, a, b, model))
    rows = []
    for _, r in pairs.iterrows():
        first = judge_fn(r["Question"], r["Answer A"], r["Answer B"])    # A shown first
        second = judge_fn(r["Question"], r["Answer B"], r["Answer A"])   # B shown first
        pick_1 = {"1": "A", "2": "B"}.get(first, "?")
        pick_2 = {"1": "B", "2": "A"}.get(second, "?")
        rows.append({"Question": r["Question"], "A first": pick_1, "B first": pick_2,
                     "Consistent": pick_1 == pick_2 and pick_1 != "?"})
    return pd.DataFrame(rows)

# Recorded output (data/example_runs/swap_test.csv, anthropic/claude-haiku-4-5):
# Question                              | A first | B first | Consistent
# my beefcake bell won't turn on        | A       | B       | False
# the rower has no power                | A       | B       | False
# ... (20 of 20 pairs flipped: 0% consistent — picked Reply 1 every single time!)`,
      takeaway:
        'Never trust a pairwise judge without a swap test. Even on identical-answer pairs, forcing a choice without a tie option can yield 0% consistency.',
    },
  ],
  phoenixGuide: {
    title: 'Arize Phoenix Lab: Run LLM Evals, Log Annotations & Inspect Disagreements',
    description:
      'Use Arize Phoenix alongside the BeefCake workflow to run built-in evaluation templates (like faithfulness/hallucination), attach your custom ASSUMES_DEVICE_JUDGE verdicts and reasoning as span annotations, and review disagreements visually.',
    whyPhoenixHere:
      'The companion repo uses Arize Phoenix primarily for trace/span inspection (beefcake/phoenix_export.py). Layering phoenix.evals and span annotations on top gives you a single UI to compare judge reasoning, human labels, and retrieved context side by side.',
    steps: [
      {
        stepNumber: 1,
        title: 'Launch Phoenix & Export Traces',
        instruction:
          'Start the local Phoenix UI in one terminal and confirm traces are arriving under project "beefcake-support-bot". (Keep arize-phoenix in a separate virtualenv if its OpenAI SDK version conflicts with LiteLLM.)',
        code: `# Terminal 1 — Phoenix UI (http://localhost:6006)
pip install arize-phoenix
phoenix serve

# Terminal 2 — export curated or live traces
pip install arize-phoenix-otel
python scripts/phoenix_demo.py`,
        language: 'bash',
        uiTip: 'Open http://localhost:6006 and select the project "beefcake-support-bot" to see your exported root CHAIN spans.',
      },
      {
        stepNumber: 2,
        title: 'Run Built-In Evaluation Concepts with phoenix.evals',
        instruction:
          'Use phoenix.evals.llm_classify() with either a standard template (such as Hallucination / Faithfulness for reference-guided checks) or your custom six-part ASSUMES_DEVICE_JUDGE template. Always set provide_explanation=True so reasoning is captured before the label.',
        code: `from phoenix.evals import llm_classify, OpenAIModel
import pandas as pd

# Load your dev split ONLY while iterating
traces = pd.read_csv("data/exercise8_labeled_traces.csv")
dev_df = traces[traces["Split"] == "dev"].rename(
    columns={"User Query": "user_query", "AI Response": "ai_response"}
)

# Custom single-failure-mode template mirroring ASSUMES_DEVICE_JUDGE
ASSUMES_DEVICE_TEMPLATE = """You are an expert evaluator for BeefCake Fitness support.
Check ONE failure mode: Assumes device.
PASS if the customer names the product, only one product fits, the bot asks which product, or advice applies to all.
FAIL if the message fits multiple products and the bot picks one without asking.

USER: {user_query}
BOT: {ai_response}
"""

judge_model = OpenAIModel(model="gpt-4o-mini")  # use a model != app model
eval_df = llm_classify(
    data=dev_df[["user_query", "ai_response"]],
    template=ASSUMES_DEVICE_TEMPLATE,
    model=judge_model,
    rails=["PASS", "FAIL"],
    provide_explanation=True,
)`,
        language: 'python',
        uiTip: 'For RAG groundedness, swap in Phoenix’s built-in HallucinationEvaluator or FAITHFULNESS prompt template with context + query + output columns.',
      },
      {
        stepNumber: 3,
        title: 'Log Judge Verdicts & Explanations as Span Annotations',
        instruction:
          'Attach both the binary label (PASS/FAIL), a numeric score (1 for PASS, 0 for FAIL), and the judge’s reasoning explanation directly to each Phoenix span so reviewers see the verdict inline with the trace.',
        code: `from phoenix.trace import SpanEvaluations
import phoenix as px

# Map your eval_df back to span_ids exported from Phoenix
eval_df["label"] = eval_df["label"].astype(str)
eval_df["score"] = (eval_df["label"] == "PASS").astype(float)
eval_df["explanation"] = eval_df["explanation"].astype(str)

px.Client().log_evaluations(
    SpanEvaluations(
        eval_name="assumes_device_v1",  # name after your rubric + version!
        dataframe=eval_df[["label", "score", "explanation"]],
    )
)`,
        language: 'python',
        uiTip: 'Name the evaluation after your rubric and prompt version (e.g. assumes_device_v1), not "quality".',
      },
      {
        stepNumber: 4,
        title: 'Track TPR/TNR & Review Disagreements in the UI',
        instruction:
          'Filter spans in Phoenix where the judge label disagrees with your imported human label (e.g. human=PASS & judge=FAIL). Read the inline explanation next to the user query and bot reply to separate judge bugs from rubric edge cases — then log a second eval version (assumes_device_v2) only after updating your dev prompt.',
        code: `# Compare judge verdicts against human labels from the dev split
from beefcake.judge import tpr_tnr

rates = tpr_tnr(dev_df["Assumes device"], eval_df["label"])
print("Dev alignment:", rates)

disagreements = dev_df[dev_df["Assumes device"].values != eval_df["label"].values]
print(f"Inspect {len(disagreements)} disagreements in Phoenix UI by filtering trace_id")`,
        language: 'python',
        uiTip: 'In Phoenix, sort or filter by the "assumes_device_v1" annotation column and expand the Explanation tab on each mismatch before touching your prompt.',
      },
    ],
  },
  instructor: {
    name: 'Dr. Maya Chen',
    role: 'AI Eval Instructor · Judge Alignment Specialist',
    greeting:
      'Welcome to Module 5! An LLM judge can feel like magic until you check its TNR or flip Reply 1 and Reply 2. Let’s build a judge you can actually defend with numbers.',
    mindset:
      'Treat every LLM judge as an imperfect ML classifier, not an oracle. Split your labels, measure false positives and false negatives separately, read every disagreement, and correct your production estimates for the judge’s known error rate.',
    commonPitfall:
      'Skipping the train/dev/test discipline — either stuffing dev examples into your few-shot prompt, tweaking the prompt against the test set, or trusting a 90% accuracy score that hides 0% TNR on failures.',
    guidedPrompts: [
      {
        label: 'Why did my judge score 90% accuracy yet miss every bug?',
        prompt: 'Why is raw agreement misleading for LLM judges?',
        response:
          'When 90% of traces pass, a broken judge that blindly outputs PASS every time gets 90% raw accuracy — while catching 0% of failures! Always split into TPR (PASS recall) and TNR (FAIL recall). That always-pass judge gets TPR = 1.00 and TNR = 0.00, exposing the flaw immediately. Use min(TPR, TNR) while tuning on dev.',
      },
      {
        label: 'Why did Haiku fail A015/A022/A095 in the repo?',
        prompt: 'Explain the scope-leak disagreements in judge_assumes_device.csv.',
        response:
          'In A015, A022, and A095, the customer clearly named their device (kettlebell, chest strap, rower seat), and the bot answered for the WRONG device. The human labeled PASS for "Assumes device" because "wrong product" is a different failure mode. Even though the prompt says "Ignore every other kind of problem," the judge still failed them. That’s a classic scope-leak pattern to watch for when reviewing dev disagreements.',
      },
      {
        label: 'How do I pick between Precision and Recall for FAIL?',
        prompt: 'When should I treat FAIL as the positive class and tune Precision vs Recall?',
        response:
          'If missing a real failure hurts customers severely (false negative — bad advice reaches production), optimize Recall on FAIL so the judge casts a wide net. If false alarms waste expensive engineering triage (false positive), prioritize Precision on FAIL. In BeefCake’s test run (FAIL as positive class), Haiku achieved Recall = 1.000 (22/22 caught) and Precision = 0.880 (3 false alarms).',
      },
      {
        label: 'How do I cut judge costs safely?',
        prompt: 'Can I just use a tiny cheap model as my judge from day one?',
        response:
          'Align with a strong model first to verify your rubric and prompt can actually hit high TPR/TNR. Once you have that ceiling on your held-out test set, swap in a cheaper/faster model, rerun the exact same test set, and inspect the exact alignment loss (and Rogan-Gladen CI width) before switching in production.',
      },
    ],
  },
  qa: [
    {
      id: 'm5-q1',
      question: 'When should you NOT build an LLM judge?',
      answer:
        'Do not build an LLM judge (1) before humans have written a rubric and agreed on real traces, (2) when a deterministic code check can test the rule reliably (like regexes, JSON schema checks, or date arithmetic such as a 40-day-old order against a 30-day return window), or (3) as the sole gate for high-stakes, irreversible decisions that require human review.',
      category: 'Strategy',
      difficulty: 'Core',
    },
    {
      id: 'm5-q2',
      question: 'Why do binary PASS/FAIL judges outperform 1–5 Likert scales?',
      answer:
        'On a 1–5 scale, humans rarely agree on the exact boundary between a 3 and a 4, which makes both labels and judge predictions noisy and uncalibrated. Binary PASS/FAIL forces crisp rubric conditions, directly supports TPR/TNR and Precision/Recall analysis, and enables Rogan-Gladen prevalence correction on production logs.',
      category: 'Design',
      difficulty: 'Core',
    },
    {
      id: 'm5-q3',
      question: 'What are the six required parts of a reliable judge prompt?',
      answer:
        'As encoded in build_judge_prompt() (beefcake/judge.py): (1) Role ("You are an expert evaluator"), (2) App context (BeefCake Fitness and its four products), (3) Exactly one failure mode and its definition, (4) Explicit PASS/FAIL criteria from the rubric plus "Ignore every other kind of problem," (5) Reasoning-first JSON output ({"reasoning": "...", "judgment": "PASS" or "FAIL"}), and (6) Few-shot PASS and FAIL examples drawn only from the train split.',
      category: 'Prompting',
      difficulty: 'Core',
    },
    {
      id: 'm5-q4',
      question: 'Why should reasoning come BEFORE the judgment in the JSON output?',
      answer:
        'Autoregressive LLMs commit left-to-right. If the model outputs "PASS" first, the reasoning token sequence that follows will rationalize that snap decision. Generating 1–3 sentences of reasoning first lets the model check the rubric conditions against the trace before committing to PASS or FAIL, and creates an auditable explanation for disagreement review.',
      category: 'Prompting',
      difficulty: 'Deep Dive',
    },
    {
      id: 'm5-q5',
      question: 'Why pass minimal trace context instead of the full system prompt and RAG chunks?',
      answer:
        'Every extra piece of context invites distraction and scope bleed. For "Assumes device", the judge only needs the user query and bot reply to tell whether the user named a product and whether the bot guessed. Only include retrieved chunks or reference docs when the failure mode actually depends on them (like groundedness or policy faithfulness).',
      category: 'Prompting',
      difficulty: 'Deep Dive',
    },
    {
      id: 'm5-q6',
      question: 'How does Rogan-Gladen correction work, and when does it fail?',
      answer:
        'Given an observed production pass rate p_obs and the judge’s held-out TPR and TNR (PASS positive), Rogan-Gladen estimates the true pass rate as (p_obs + TNR - 1) / (TPR + TNR - 1), clamped to [0, 1]. It mathematically requires TPR + TNR > 1 (the judge must beat random chance). In BeefCake’s synthetic production log (p_obs = 0.712, test TPR = 0.912, TNR = 1.000), the corrected estimate is 0.781 — and bootstrap resampling adds a 95% confidence interval reflecting the small test set size.',
      category: 'Statistics',
      difficulty: 'Interview',
    },
    {
      id: 'm5-q7',
      question: 'What did BeefCake’s Exercise 9 swap test reveal about position bias?',
      answer:
        'In data/example_runs/swap_test.csv, anthropic/claude-haiku-4-5 evaluated 20 pairs twice — once as (A, B) and once as (B, A) — forced to pick "1" or "2" with no tie option. Both answers gave the same facts, with one adding friendly filler. The judge achieved 0/20 consistency (0%): it picked Reply 1 every single time (A when A was first, B when B was first). Always run a swap test and allow ties before trusting pairwise comparisons.',
      category: 'Biases',
      difficulty: 'Interview',
    },
    {
      id: 'm5-q8',
      question: 'Why should your judge model differ from your app model, and what metadata must you pin?',
      answer:
        'Using the same model family to grade its own outputs risks self-preference and shared blind spots (if the app model misunderstands a policy nuance, the same model as judge often makes the same mistake). In production, always pin both the exact judge model ID and the judge prompt version beside every logged score so you can distinguish real app improvements from evaluator drift.',
      category: 'Operations',
      difficulty: 'Interview',
    },
  ],
  summary: {
    bullets: [
      'Build an LLM judge only after humans agree on a tested rubric, and prefer deterministic code checks for exact rules and date/number math.',
      'Use binary PASS/FAIL judges targeting one failure mode with minimal trace context, reasoning-first JSON output, and the 6-part prompt structure.',
      'Treat alignment like ML: split labeled traces into train/dev/test (11/45/56 in the repo), iterate on dev disagreements, and run test exactly once.',
      'Measure TPR & TNR (and Precision/Recall with FAIL as positive class) so always-pass judges cannot hide behind high raw accuracy.',
      'Apply Rogan-Gladen correction with bootstrap intervals to estimate true production pass rates from imperfect judge verdicts.',
      'Audit pairwise judges with swap tests (Haiku scored 0/20 consistent in Exercise 9), pin judge model + prompt version, and keep ongoing human spot checks.',
    ],
    nextModuleBridge:
      'Now that you have deterministic checks (Module 4) and aligned LLM judges (Module 5), Module 6 scales them to multi-agent systems with routing, handoffs, CI release gates, and production observability in Arize Phoenix.',
  },
  quickLearns: [
    {
      term: 'TPR / TNR',
      takeaway: 'True Positive Rate (PASS recall) & True Negative Rate (FAIL recall); catches always-pass judges that score 100% TPR / 0% TNR.',
    },
    {
      term: 'Rogan-Gladen',
      takeaway: '(observed + TNR - 1) / (TPR + TNR - 1) — de-biases a judge’s production pass rate when TPR + TNR > 1.',
    },
    {
      term: 'Reasoning-First JSON',
      takeaway: 'Output {"reasoning": "...", "judgment": "PASS"|"FAIL"} so explanations drive verdicts and support debugging.',
    },
    {
      term: 'Position Bias / Swap Test',
      takeaway: 'Run every pairwise comparison as both (A, B) and (B, A); a judge picking Reply 1 both times has 0% consistency.',
    },
    {
      term: 'Scope Leak',
      takeaway: 'When a judge fails a trace for an unrelated bug (like "wrong product") despite being told to ignore other failure modes.',
    },
    {
      term: 'Rubric-Named Metric',
      takeaway: 'Log "assumes_device_v1" with model ID pinned — never vague labels like "Quality Score".',
    },
  ],
  checklist: [
    'Verify humans agree on the rubric before writing an LLM judge prompt',
    'Draft a 6-part binary PASS/FAIL judge prompt targeting exactly one failure mode with minimal context',
    'Split labeled traces into train / dev / test and pick few-shot examples from train only',
    'Run the judge on dev, compute TPR/TNR and FAIL-as-positive Precision/Recall, and read every disagreement',
    'Update the prompt on dev once, then run the held-out test set exactly one time',
    'Compute the Rogan-Gladen corrected production pass rate and 95% bootstrap confidence interval',
    'Run the Exercise 9 swap test on any pairwise judge before trusting its preference scores',
    'Pin judge model ID + prompt version next to every logged score and Phoenix annotation',
  ],
};
