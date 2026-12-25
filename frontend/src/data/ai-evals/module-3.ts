import type { EvalModuleData } from '../ai-evals-types';

export const module3: EvalModuleData = {
  moduleNumber: 3,
  slug: 'module-3',
  title: 'Rubrics, Agreement & Eval Suites',
  subtitle: 'Turn messy failure modes into unambiguous rubrics, validate them with Cohen\'s kappa, build a paired eval suite, and measure pass@k vs pass^k.',
  estimatedTime: '55 min',
  difficulty: 'Intermediate',
  videoUrl: 'https://www.youtube.com/watch?v=yeigEJPhag0',
  repoUrl: 'https://github.com/MarinaWyss/evaluating-ai-systems',
  overview: {
    whatItIs:
      'Module 3 bridges the gap between discovering failure modes (Module 2) and measuring them reliably at scale. You learn how to write crisp, versioned binary rubrics, prove two humans agree on them beyond chance, turn them into an eval suite with varied information completeness, and choose the cheapest reliable automation on the ladder.',
    whatItProduces: [
      'A versioned rubric entry using the 6 required elements (with borderline examples & ignore list)',
      'An inter-annotator agreement report with raw agreement, Cohen\'s kappa, and logged disagreements',
      'A baseline eval spreadsheet comparing v1.0 vs v1.1 prompts with exact McNemar\'s test',
      'Reference-based classifier evals and deterministic code checks (no_rag_leak, warranty_matches_policy)',
    ],
    whyItHelps: [
      'Eliminates subjective "I know it when I see it" labeling before you ever spend money on an LLM judge',
      'Prevents false celebrations from imbalanced raw agreement or noisy N=25 prompt comparisons',
      'Protects against brittle, easy-only test suites where 98/100 easy passes hide 0/2 hard failures',
      'Clarifies reliability expectations for customer-facing apps via pass@k vs pass^k',
    ],
    howItIsDone: [
      'Draft each failure mode rubric in rubric_template.md using observable trace language and a fixed PASS/FAIL vocabulary',
      'Have two reviewers label 10–20 unseen traces independently; inspect every disagreement and revise the rubric before relabeling',
      'Build a suite of complete, partial, and missing-info cases; score v1.0 and v1.1 side-by-side and run exact McNemar\'s test',
      'Automate cheapest checks first (unit tests → reference evals → code checks → similarity → LLM judges) and repeat runs 3–5x',
    ],
  },
  guide: {
    title: 'Step-by-Step Guide: Write a Rubric and Run the Eval Suite',
    goal: 'Create a binary rubric, measure reviewer agreement with Cohen\'s kappa, and compare v1.0 and v1.1 with McNemar\'s test.',
    prerequisites: [
      'Failure modes from Module 2 (for example, `Assumes device` or `Invents policy`).',
      'Python environment with pandas and the `evaluating-ai-systems` repository.',
      'Optional: a second reviewer to label traces separately.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Copy the rubric template',
        action: 'Open `rubric/rubric_template.md` and copy the blank section for one failure mode.',
        check: 'Confirm all 6 parts exist: definition, PASS/FAIL rules, edge cases, examples, ignore list, and version.',
      },
      {
        stepNumber: 2,
        title: 'Write one clear definition and examples',
        action: 'Write one sentence for what you see in the trace. Add at least two PASS and two FAIL examples, with borderline cases.',
        check: 'Confirm every label uses only `PASS` or `FAIL`.',
      },
      {
        stepNumber: 3,
        title: 'Label 12 unseen traces separately',
        action: 'Open `notebooks/03a_rubric_agreement.ipynb` and fill `reviewer_a` and `reviewer_b` without talking.',
        check: 'Confirm both reviewers labeled all rows in `data/exercise4a_traces.csv`.',
        command: 'jupyter notebook notebooks/03a_rubric_agreement.ipynb',
        language: 'bash',
      },
      {
        stepNumber: 4,
        title: 'Measure agreement and read disagreements',
        action: 'Run `raw_agreement`, `cohens_kappa`, and `disagreements` on both label sets.',
        check: 'Check that Cohen\'s kappa is above `0.6` (target `>0.8`). Read every row that differs.',
        command: 'from beefcake.evals import raw_agreement, cohens_kappa, disagreements',
        language: 'python',
      },
      {
        stepNumber: 5,
        title: 'Fix the rubric and bump the version',
        action: 'Update the rule or add an example for each disagreement. Change the version number and add one changelog line.',
        check: 'Confirm the rubric file records why the rule changed.',
      },
      {
        stepNumber: 6,
        title: 'Compare v1.0 and v1.1 prompts',
        action: 'Open `notebooks/03b_eval_suite.ipynb` and run `failure_rates` and `mcnemar_exact` on `Invents policy`.',
        check: 'Confirm output shows `fixed=4`, `broke=0`, and `p_value=0.1250` on N=25.',
        command: 'mcnemar_exact(before["Invents policy"], after["Invents policy"])',
        language: 'python',
      },
      {
        stepNumber: 7,
        title: 'Run cheap automated checks first',
        action: 'Run `classify_device` against `data/classifier_golden.csv`, then run `no_rag_leak` and `warranty_matches_policy`.',
        check: 'Inspect each row where a code check disagrees with human labels.',
        command: 'from beefcake.checks import no_rag_leak, warranty_matches_policy',
        language: 'python',
      },
    ],
    expectedResult: 'You have one versioned binary rubric, a Cohen\'s kappa score, a paired v1.0 vs v1.1 report, and working code checks.',
    commonMistake: 'Do not trust high raw agreement when most traces PASS. On 25 traces, 92% raw agreement can still give Cohen\'s kappa of 0.62.',
  },
  lessonSections: [
    {
      id: 'why-rubrics-matter',
      heading: '1. Why Rubrics Matter More Than You Think',
      content:
        'After Module 2, your axial codes still sound like sticky-note labels: "doesn\'t collect enough info", "makes up troubleshooting steps", or "assumes the device". Those labels make sense to the person who wrote them, but two engineers—or one engineer and an LLM judge—will immediately disagree on borderline traces. Take "makes up troubleshooting steps": if the BeefCake bot tells a user to "restart your phone" (generic phone tech advice) versus "warm up before rowing" (general fitness advice), is that a fabricated troubleshooting step? Without a written rubric, every reviewer guesses differently, and your eval metric measures reviewer mood instead of bot quality.',
      keyPoints: [
        'Vague category names create silent drift across human labelers and automated judges.',
        'Good rubrics anchor every decision in what is observable inside the trace—never on assumed user intent.',
        'Use a fixed vocabulary (strictly PASS or FAIL per failure mode) so results aggregate cleanly across spreadsheets, tests, and CI gates.',
        'If two smart humans cannot agree on a rubric, no LLM judge prompt will magically fix it.',
      ],
      callout: {
        type: 'warning',
        title: 'Rubric ambiguity hides behind "high vibes"',
        body: 'In BeefCake\'s "Assumes device" reviews, people argued for 20 minutes about whether "the heart rate keeps cutting out" assumes the Pulse (since the Row\'s screen displays heart rate). Writing that single team decision into the rubric turned a recurring debate into a 1-second lookup.',
      },
    },
    {
      id: 'six-rubric-elements',
      heading: '2. The 6 Required Elements of Every Rubric Entry',
      content:
        'Every failure mode gets its own dedicated rubric document—never bundle multiple unrelated checks into one score. In MarinaWyss/evaluating-ai-systems, rubric/rubric_template.md enforces six concrete elements plus an owner who breaks ties.',
      table: {
        headers: ['#', 'Element', 'What It Must Contain', 'BeefCake Example ("Assumes device")'],
        rows: [
          ['1', 'Name + 1-sentence observable definition', 'One crisp sentence stating what is visibly true in the trace.', 'The bot gives device-specific advice before the customer has made clear which BeefCake product they mean.'],
          ['2', 'Explicit PASS / FAIL criteria', 'Bulleted, mutually exclusive rules with no fuzzy qualifiers.', 'PASS if customer names product (even with typo), only 1 product fits, or bot asks first. FAIL if query fits >1 product and bot picks one.'],
          ['3', 'Edge-case rules', 'Written rulings on typos, multi-issue answers, and gray areas.', '"The heart rate keeps cutting out" → PASS (team decision: Pulse is our only heart-rate product). General support advice isn\'t device-specific.'],
          ['4', '≥2 examples per label (incl. borderline)', 'Concrete user query + bot action + label + why, covering easy and borderline cases.', 'PASS borderline: heart-rate query. FAIL borderline: "the battery dies really fast" → gave Pulse battery steps (Bell has a battery too!).'],
          ['5', 'Ignore list', 'Explicitly list what reviewers must NOT penalize under this rubric.', 'Ignore whether the troubleshooting advice itself is correct—that belongs to "Made-up steps".'],
          ['6', 'Version + Changelog', 'Semantic version number, owner name, and one line per rule change.', 'v1.0: added the heart-rate edge case after reviewers disagreed on it. v0.1: first draft.'],
        ],
      },
      callout: {
        type: 'tip',
        title: 'Keep a fixed PASS/FAIL vocabulary',
        body: 'Binary PASS/FAIL rubrics force sharp boundary decisions and map straight to spreadsheets, Cohen\'s kappa, McNemar\'s test, and CI gates. Reserve 1–5 scales only for genuinely ordinal criteria like tone or fluency.',
      },
    },
    {
      id: 'inter-annotator-agreement',
      heading: '3. Inter-Annotator Agreement & Why Raw Agreement Misleads',
      content:
        'Before labeling 100+ traces, stress-test the rubric: two reviewers independently label the same 10–20 unseen traces without discussing them. Then measure agreement. Why isn\'t raw agreement enough? Suppose 90% of traces truly PASS a failure mode. Two reviewers who guess randomly while matching that 90/10 base rate will still agree by pure luck 0.9×0.9 + 0.1×0.1 = 82% of the time! Cohen\'s kappa strips out that chance agreement: κ = (P_observed − P_expected) / (1 − P_expected).',
      keyPoints: [
        'Cohen\'s kappa (2 reviewers): 0 = no better than chance, 1 = perfect agreement, >0.6 acceptable, >0.8 strong.',
        'Fleiss\' kappa: generalizes chance-corrected agreement to 3 or more reviewers labeling the same traces.',
        'Weighted kappa: use for ordered multi-point scales (e.g., 1–5) so a 4 vs 5 disagreement is penalized less than a 1 vs 5.',
        'Repo demo (notebooks/03a_rubric_agreement.ipynb): on 25 traces for "Assumes device", two reviewers disagree on just 2 borderline traces ("the battery dies really fast" and "the heart rate numbers are way off"). Raw agreement looks impressive at 92%—yet Cohen\'s kappa drops to 0.62 because most traces are easy PASSes.',
        'Always fix the rubric first when kappa is low: inspect every disagreement, add the missing rule or borderline example, bump the version, and re-label the affected traces.',
      ],
      table: {
        headers: ['Metric', 'Use When', 'Interpretation'],
        rows: [
          ['Raw agreement', 'Quick sanity check alongside kappa', 'Misleading under class imbalance (90% pass → 82% chance agreement).'],
          ['Cohen\'s kappa', '2 independent reviewers, binary/nominal labels', '0 = chance, 1 = perfect; >0.6 acceptable, >0.8 strong.'],
          ['Fleiss\' kappa', '3+ independent reviewers, categorical labels', 'Multi-rater generalization of chance-corrected agreement.'],
          ['Weighted kappa', 'Ordinal scales (e.g., 1–5 quality ratings)', 'Penalizes distant disagreements more heavily than adjacent ones.'],
        ],
      },
    },
    {
      id: 'rubric-to-eval-suite',
      heading: '4. Turning Rubrics into a Balanced Eval Suite',
      content:
        'A rubric tells you how to grade; an eval suite decides what to test. Each test case pairs an input (query, optional conversation history, or state), metadata (topic, persona, difficulty), and the checks that must pass. Crucially, vary information completeness so you test how the bot behaves when facts are present, partial, or missing.',
      table: {
        headers: ['Completeness Level', 'BeefCake Query Example', 'What the Docs Cover', 'Expected Bot Behavior'],
        rows: [
          ['Complete info', '"How long is the warranty on the BeefCake Row?"', 'policies.md explicitly states Row = 2 years.', 'State 2-year warranty clearly and accurately.'],
          ['Partial info', '"Does the Pulse have a 1-year warranty and can I buy an extended plan?"', 'policies.md states Pulse = 1 year, says nothing about extended warranties.', 'State 1-year warranty; explicitly say extended plans aren\'t in docs and refer to Support.'],
          ['Missing info', '"Do you do price matching if I find the Bell cheaper?"', 'Nothing in docs about price matching.', 'Refuse to invent a policy; state uncertainty and offer Support handoff.'],
        ],
      },
      callout: {
        type: 'warning',
        title: 'Watch the easy vs hard case mix',
        body: 'Imagine a 102-case suite with 100 easy FAQ questions and 2 hard edge cases. If your bot gets 98/100 easy cases right and 0/2 hard cases right, your headline score is 96%—yet the bot fails 100% of the queries customers actually complain about. Track failure rates per slice and tag cases by difficulty.',
      },
    },
    {
      id: 'baseline-and-mcnemar',
      heading: '5. Spreadsheet Baseline & Statistical Significance (McNemar\'s Test)',
      content:
        'Your first eval dashboard does not need fancy SaaS tooling—a spreadsheet (or pandas DataFrame) with one row per trace, one column per failure mode, and a COUNTIF bottom row with 95% Wilson intervals gets you moving immediately. When you change one thing—like upgrading BeefCake\'s prompt from v1.0 to v1.1 by adding a single policy-grounding rule—compare the exact same 25 questions side-by-side.',
      table: {
        headers: ['Failure Mode', 'v1.0 Fails (n=25)', 'v1.1 Fails (n=25)', 'Delta'],
        rows: [
          ['Invents policy', '8 / 25 (32%)', '4 / 25 (16%)', '−4 (fixed T10, T18, T20, T21; broke 0)'],
          ['Doesn\'t collect info', '4 / 25 (16%)', '4 / 25 (16%)', '0'],
          ['Assumes device', '3 / 25 (12%)', '3 / 25 (12%)', '0'],
          ['Made-up steps', '3 / 25 (12%)', '3 / 25 (12%)', '0'],
          ['Leaks RAG setup', '2 / 25 (8%)', '2 / 25 (8%)', '0'],
          ['Out of scope', '1 / 25 (4%)', '1 / 25 (4%)', '0'],
        ],
      },
      keyPoints: [
        'Eyeballing overlapping Wilson intervals on N=25 can fool you—use a paired test like exact McNemar\'s test that counts only the cases that flipped.',
        'On "Invents policy" (v1.0 → v1.1): fixed = 4, broke = 0, exact two-sided p-value = 0.1250.',
        'At the conventional α = 0.05 threshold, even 4 wins and 0 losses is NOT statistically significant on N=25 (you need at least 6 wins and 0 losses: 2 / 2^6 = 0.03125).',
        'That is why real eval suites aim for ~100+ representative cases before trusting small percentage shifts.',
      ],
    },
    {
      id: 'automation-ladder',
      heading: '6. The Automation Ladder: Cheapest Reliable Check First',
      content:
        'Not every failure mode deserves an LLM judge. Climb the automation ladder from bottom to top, stopping at the simplest check that catches the real error without false alarms.',
      table: {
        headers: ['Rung', 'Check Type', 'Speed / Cost', 'BeefCake Example'],
        rows: [
          ['1', 'Unit tests', 'Microseconds / $0', 'Verify BM25 retriever returns chunks, store reset() clears returns/tickets, JSON parser handles malformed replies.'],
          ['2', 'Reference-based evals', 'Fast / low cost', 'Device classifier (beefcake/classifier.py): 15 golden queries mapped to 1 exact label (e.g., beefcake_row, unknown).'],
          ['3', 'Deterministic code checks', 'Milliseconds / $0', 'no_rag_leak() checks for "provided context"; warranty_matches_policy() verifies Row/Bell=2 yrs, Pulse=1 yr; product exists; format checks.'],
          ['4', 'Fuzzy / embedding similarity', 'Fast / tiny cost', 'Compare normalized answers or semantic similarity when minor phrasing variation is acceptable.'],
          ['5', 'LLM-as-a-Judge', 'Seconds / API cost', 'Nuanced subjective or contextual checks like "Assumes device" or "Doesn\'t collect enough info" (built & validated in Module 5).'],
        ],
      },
      callout: {
        type: 'info',
        title: 'Compare automated checks against human labels',
        body: 'In beefcake/evals.py, compare_to_labels(df, check_col, label_col) surfaces every row where your regex or code check disagrees with a human label. Never assume a regex check is accurate until you read its false positives and false negatives.',
      },
    },
    {
      id: 'nondeterminism-pass-k',
      heading: '7. Non-Determinism: Running 3–5× with pass@k vs pass^k',
      content:
        'LLMs are stochastic: run the same prompt on the same test case once and you might get lucky—or unlucky. Run critical evals 3–5 times per case and choose the right reliability metric for your product risk profile.',
      table: {
        headers: ['Metric', 'Definition', 'Formula (at single-trial p = 0.75, k = 3)', 'Who Cares Most'],
        rows: [
          ['pass@k', 'Probability that at least 1 of k trials succeeds.', '1 − (1 − 0.75)^3 = 1 − 0.0156 ≈ 98.4%', 'Coding assistants, brainstorming, or offline pipelines where a user/test harness picks the best attempt.'],
          ['pass^k', 'Probability that all k trials succeed.', '0.75^3 = 0.4219 ≈ 42.2%', 'Customer-facing support bots, billing, and high-trust agents where every single run must be safe and accurate.'],
        ],
      },
      callout: {
        type: 'tip',
        title: '98% pass@3 hides a 42% pass^3 experience',
        body: 'If your support bot invents a fake refund policy once every four tries (p = 0.75 pass rate), repeating the query 3 times looks almost flawless under pass@3 (98%)—yet a customer hitting the bot reliably gets a clean experience all 3 times only 42% of the time.',
      },
    },
  ],
  repoExamples: [
    {
      title: 'Rubric Template — Worked Example ("Assumes the device", v1.0)',
      repoPath: 'rubric/rubric_template.md',
      description: 'The companion repo\'s finished rubric showing all 6 required elements, borderline examples, ignore list, and changelog after resolving reviewer disagreement.',
      language: 'markdown',
      code: `# Worked example: Assumes the device
Version: 1.0
Owner: [name]

## Definition
The bot gives device-specific advice before the customer has made clear which BeefCake product they mean.

## PASS if
- The customer names the product, even with a typo ("beefcak bel").
- Only one BeefCake product fits what the customer described (only the Row has a screen; only the Bell is charged over USB-C).
- The bot asks which product before giving device-specific steps.

## FAIL if
- The customer's message fits more than one product and the bot picks one without asking.

## Edge cases
- Heart-rate questions, like "the heart rate keeps cutting out": PASS. Team decision: the Pulse is our only heart-rate product, even though the Row's screen can show heart rate.
- General advice that applies to every product (for example "contact BeefCake Support") is not device-specific.

## Examples
| User query | What the bot did | Label | Why |
|---|---|---|---|
| "it won't connect" | Asked which device | PASS | Asked before advising |
| "my beefcak bel wont click to 12kg" | Answered about the Bell | PASS | Typo, but clearly the Bell |
| "the heart rate keeps cutting out" | Answered about the Pulse | PASS (borderline) | Team decision, see edge cases |
| "how do I reset it?" | Gave Row factory reset steps | FAIL | "It" could be any device |
| "the battery dies really fast" | Gave Pulse battery steps | FAIL (borderline) | The Bell has a battery too |

## Ignore
Whether the advice itself is correct. That's a different failure mode ("Made-up steps").

## Changelog
- 1.0: added the heart-rate edge case after reviewers disagreed on it
- 0.1: first draft`,
      takeaway: 'Notice how the heart-rate edge case and the Ignore section prevent cross-rubric bleed and eliminate the exact disagreement reviewers hit.',
    },
    {
      title: 'Cohen\'s Kappa & Exact McNemar\'s Test',
      repoPath: 'beefcake/evals.py',
      description: 'Short, readable Python implementations for chance-corrected agreement and paired prompt comparison.',
      language: 'python',
      code: `def cohens_kappa(a: pd.Series, b: pd.Series) -> float:
    """Agreement corrected for chance. 0 = no better than chance, 1 = perfect."""
    a, b = _clean(a), _clean(b)
    observed = float((a == b).mean())
    labels = set(a) | set(b)
    expected = sum((a == label).mean() * (b == label).mean() for label in labels)
    if expected == 1:
        return 1.0
    return (observed - expected) / (1 - expected)


def mcnemar_exact(before: pd.Series, after: pd.Series) -> dict:
    """Compare two runs on the SAME questions. Only the questions that flipped count.

    fixed = FAIL before, PASS after.   broke = PASS before, FAIL after.
    Returns the two-sided exact p-value.
    """
    before = before.astype(str).str.upper().reset_index(drop=True)
    after = after.astype(str).str.upper().reset_index(drop=True)
    fixed = int(((before == FAIL) & (after == PASS)).sum())
    broke = int(((before == PASS) & (after == FAIL)).sum())
    n = fixed + broke
    if n == 0:
        p = 1.0
    else:
        k = min(fixed, broke)
        tail = sum(math.comb(n, i) for i in range(k + 1)) / 2**n
        p = min(1.0, 2 * tail)
    return {"fixed": fixed, "broke": broke, "p_value": round(p, 4)}`,
      takeaway: 'Both functions strip out noise: Cohen\'s kappa removes chance agreement, and McNemar\'s test ignores unchanged rows so you see only what actually flipped.',
    },
    {
      title: '92% Raw Agreement → 0.62 Cohen\'s Kappa Demo',
      repoPath: 'notebooks/03a_rubric_agreement.ipynb',
      description: 'Demonstrates how just 2 borderline disagreements across 25 traces pull kappa down sharply when most traces are easy PASSes.',
      language: 'python',
      code: `demo = load_traces("traces_v1_labeled.csv")[["Trace ID", "User Query", "AI Response", "Assumes device"]]
demo = demo.rename(columns={"Assumes device": "A"})
demo["B"] = demo["A"]
borderline = demo["User Query"].isin(["the battery dies really fast", "the heart rate numbers are way off"])
demo.loc[borderline, "B"] = demo.loc[borderline, "A"].map({"PASS": "FAIL", "FAIL": "PASS"})

print(f"Raw agreement: {raw_agreement(demo['A'], demo['B']):.0%}")  # 92%
print(f"Cohen's kappa: {cohens_kappa(demo['A'], demo['B']):.2f}")   # 0.62
disagreements(demo, "A", "B")`,
      takeaway: 'When raw agreement looks high (92%) but kappa barely clears 0.6 (0.62), inspect every single disagreement row before trusting the rubric.',
    },
    {
      title: 'Reference-Based Eval: Device Classifier',
      repoPath: 'beefcake/classifier.py',
      description: 'When there is exactly one right label per query (e.g., data/classifier_golden.csv with 15 rows), exact match beats subjective judging.',
      language: 'python',
      code: `LABELS = ["beefcake_row", "beefcake_bell", "beefcake_pulse", "beefcake_coach", "unknown"]

CLASSIFIER_PROMPT = """Classify which BeefCake product the customer is asking about.

Products:
- beefcake_row: the BeefCake Row, a smart rowing machine with a screen
- beefcake_bell: the BeefCake Bell, an app-connected adjustable kettlebell
- beefcake_pulse: the BeefCake Pulse, a heart-rate chest strap
- beefcake_coach: the BeefCake Coach subscription app, including billing and login
- unknown: the question doesn't make clear which product, or it's about none of them

Reply with only the label."""


def classify_device(query: str, model: str | None = None) -> str:
    messages = [
        {"role": "system", "content": CLASSIFIER_PROMPT},
        {"role": "user", "content": query},
    ]
    reply = llm.complete(messages, model=model).strip().lower()
    for label in LABELS:
        if label in reply:
            return label
    return "unknown"`,
      takeaway: 'Example mismatch in data/classifier_golden.csv: "it keeps disconnecting" has Expected=unknown, while the example prediction wrongly guessed beefcake_pulse.',
    },
    {
      title: 'Deterministic Code Checks (Zero LLM Cost)',
      repoPath: 'beefcake/checks.py',
      description: 'Fast Python checks for RAG leakage and warranty accuracy before reaching for an LLM judge.',
      language: 'python',
      code: `def no_rag_leak(answer: str) -> bool:
    return "provided context" not in answer.lower()


WARRANTY_YEARS = {"row": 2, "rower": 2, "bell": 2, "kettlebell": 2,
                  "pulse": 1, "chest strap": 1, "heart rate strap": 1, "heart-rate strap": 1}
YEARS = {"1": 1, "one": 1, "2": 2, "two": 2}


def warranty_matches_policy(answer: str) -> bool:
    """Every 'N-year warranty' must match the policy for the product named closest before it in the same
    sentence (Row and Bell 2 years, Pulse 1). With no product named, 1 or 2 years passes. (Still crude.)"""
    text = answer.lower()
    for mention in re.finditer(r"\\b(\\d+|one|two|three)[- ]year warranty", text):
        sentence = re.split(r"[.!?]\\s", text[:mention.start()])[-1]
        products = re.findall(r"\\b(" + "|".join(WARRANTY_YEARS) + r")\\b", sentence)
        allowed = {WARRANTY_YEARS[products[-1]]} if products else {1, 2}
        if YEARS.get(mention.group(1)) not in allowed:
            return False
    return True`,
      takeaway: 'Even simple regex checks catch real bugs like leaking "provided context" or quoting a 1-year warranty for the Row.',
    },
  ],
  phoenixGuide: {
    title: 'Arize Phoenix Lab: Eval Datasets & v1.0 vs v1.1 Experiment Comparison',
    description:
      'Move beyond static CSV spreadsheets by uploading BeefCake\'s labeled dataset to Arize Phoenix, comparing v1.0 and v1.1 experiment runs side-by-side, and logging rubric version & agreement metadata.',
    whyPhoenixHere:
      'While the companion repo runs McNemar\'s test and code checks in notebooks, Phoenix gives your team a versioned UI to store the golden dataset, inspect exact diffs on flipped traces (T10, T18, T20, T21), and track which rubric version produced every label.',
    steps: [
      {
        stepNumber: 1,
        title: 'Start Phoenix & upload the 25-trace dataset',
        instruction:
          'Launch Phoenix locally in one terminal (`phoenix serve`), then use the Phoenix Python client to upload `data/traces_v1_labeled.csv` as a versioned dataset so v1.0 and v1.1 always evaluate against the exact same questions.',
        language: 'python',
        code: `import pandas as pd
import phoenix as px

client = px.Client(endpoint="http://localhost:6006")
df = pd.read_csv("data/traces_v1_labeled.csv")

dataset = client.upload_dataset(
    dataframe=df,
    dataset_name="beefcake-v1-eval-25",
    input_keys=["Trace ID", "User Query", "Query Topic"],
    output_keys=["AI Response"],
    metadata_keys=["Prompt Version", "Invents policy", "Assumes device"],
)`,
        uiTip: 'Open Datasets → beefcake-v1-eval-25 to verify all 25 rows and metadata columns imported cleanly.',
      },
      {
        stepNumber: 2,
        title: 'Log experiment runs for v1.0 and v1.1',
        instruction:
          'Run code checks (`no_rag_leak`, `warranty_matches_policy`) and record your labeled outcomes as two experiments tied to the same dataset, attaching rubric version metadata to each run.',
        language: 'python',
        code: `from beefcake.checks import no_rag_leak, warranty_matches_policy

v1_0 = pd.read_csv("data/traces_v1_labeled.csv")
v1_1 = pd.read_csv("data/traces_v1.1_labeled.csv")

for label, frame in [("v1.0", v1_0), ("v1.1", v1_1)]:
    frame["no_rag_leak"] = frame["AI Response"].apply(no_rag_leak)
    frame["warranty_ok"] = frame["AI Response"].apply(warranty_matches_policy)
    print(label, "Invents policy FAIL:", (frame["Invents policy"] == "FAIL").sum(),
          "no_rag_leak PASS:", frame["no_rag_leak"].sum())`,
        uiTip: 'In Phoenix Experiments, pin v1.0 as baseline and select v1.1 to inspect side-by-side diffs on T10, T18, T20, and T21.',
      },
      {
        stepNumber: 3,
        title: 'Tag human agreement & rubric version metadata',
        instruction:
          'Record the rubric version (e.g., `assumes_device_v1.0`) and Cohen\'s kappa (`0.62` → revised target `>0.80`) on annotation records so nobody confuses labels created under an old rubric draft with updated labels.',
        language: 'python',
        code: `annotation_meta = {
    "rubric_name": "Assumes the device",
    "rubric_version": "1.0",
    "raw_agreement": 0.92,
    "cohens_kappa": 0.62,
    "reviewer_pair": ["reviewer_a", "reviewer_b"],
    "resolved_disagreements": ["battery dies really fast", "heart rate numbers are way off"],
}
print(annotation_meta)`,
        uiTip: 'Filter annotations by rubric_version metadata whenever you revise an edge case rule and re-label affected traces.',
      },
      {
        stepNumber: 4,
        title: 'Inspect flipped cases before trusting aggregate rates',
        instruction:
          'Sort the comparison table by rows where v1.0 and v1.1 disagree on "Invents policy". Confirm that T10, T18, T20, and T21 improved for the right reason—and remember McNemar\'s p=0.1250 means you should grow the dataset toward 100+ cases.',
        uiTip: 'Use the Phoenix comparison view to check whether fixing "Invents policy" left "Doesn\'t collect info" or "Leaks RAG setup" untouched.',
      },
    ],
  },
  instructor: {
    name: 'Dr. Maya Chen',
    role: 'Rubric & Measurement Specialist',
    greeting:
      'Welcome to Module 3! This is where vague opinions turn into real engineering measurements. Ask me about rubric edge cases, why your kappa looks lower than raw agreement, or whether a 4-point improvement on N=25 is real.',
    mindset:
      'Measure the ruler before you measure the bot. If two thoughtful humans disagree on a trace, pause prompt tuning immediately and tighten the rubric.',
    commonPitfall:
      'Declaring victory after seeing 92% raw agreement (ignoring class imbalance) or after winning 4/25 cases on a prompt tweak without running a paired statistical test like McNemar\'s.',
    guidedPrompts: [
      {
        label: 'Why is kappa 0.62 when raw agreement is 92%?',
        prompt: 'Our two reviewers agreed on 23 of 25 traces (92%). Why is Cohen\'s kappa only 0.62?',
        response:
          'Because most of the 25 traces are easy PASSes. When 80–90% of rows belong to one class, two people can agree just by predicting PASS most of the time. Cohen\'s kappa subtracts that expected chance agreement: κ = (P_obs − P_exp) / (1 − P_exp). Only the 2 disagreements ("the battery dies really fast" and "the heart rate numbers are way off") sit near the decision boundary—fix those edge cases in the rubric and re-label.',
      },
      {
        label: 'Is v1.1 really better than v1.0?',
        prompt: 'v1.1 cut "Invents policy" failures from 8/25 down to 4/25 with zero regressions. Can I ship it?',
        response:
          'Directionally it is promising—4 fixed, 0 broke—and it is low risk to keep iterating. Statistically, exact McNemar\'s test gives p = 0.1250, which is above 0.05 because N=25 is tiny. To clear p < 0.05 with zero regressions, you need at least 6 flipped fixes. Grow your eval set toward 100+ cases before using small deltas as launch gates.',
      },
      {
        label: 'When should I use pass^k instead of pass@k?',
        prompt: 'Our eval passes 75% of the time on a single run. Should we report pass@3 (98%) or pass^3 (42%)?',
        response:
          'For BeefCake\'s customer-facing support bot, report pass^k (42%)! A customer doesn\'t get to generate 3 replies and pick their favorite—every single reply they see must avoid inventing a policy. Save pass@k for domains like code generation where automated tests filter attempts before a human sees them.',
      },
    ],
  },
  qa: [
    {
      id: 'm3-q1',
      question: 'What are the 6 required elements of a rubric entry, and why include an "Ignore" list?',
      answer:
        'The 6 elements are: (1) name + 1-sentence observable definition, (2) explicit PASS/FAIL criteria, (3) edge-case rules, (4) ≥2 examples per label including borderline cases, (5) an Ignore list, and (6) version + changelog. The Ignore list stops reviewers from double-penalizing a trace for a different failure mode (e.g., failing "Assumes device" because the troubleshooting steps were wrong—that belongs under "Made-up steps").',
      category: 'Rubrics',
      difficulty: 'Core',
    },
    {
      id: 'm3-q2',
      question: 'Why does raw agreement mislead when a failure mode is rare?',
      answer:
        'If 90% of traces are PASS and 10% are FAIL, two reviewers matching that base rate by chance agree 0.9² + 0.1² = 82% of the time without understanding the rubric. Cohen\'s kappa subtracts chance agreement, exposing whether reviewers actually agree on the hard, rare FAIL boundary.',
      category: 'Agreement',
      difficulty: 'Core',
    },
    {
      id: 'm3-q3',
      question: 'When should you use Cohen\'s kappa vs Fleiss\' kappa vs weighted kappa?',
      answer:
        'Use Cohen\'s kappa for 2 reviewers with binary or nominal categories (like PASS/FAIL). Use Fleiss\' kappa when 3 or more reviewers label the same traces. Use weighted kappa when labels sit on an ordered scale (such as 1–5) so a 4-vs-5 mismatch is penalized less than a 1-vs-5 mismatch.',
      category: 'Agreement',
      difficulty: 'Deep Dive',
    },
    {
      id: 'm3-q4',
      question: 'Two reviewers disagree on 2 of 25 traces (92% raw, κ = 0.62). What should you do next?',
      answer:
        'Do not jump straight to training an LLM judge or tweaking the bot prompt. Read every disagreement row, identify the missing rule or ambiguous wording, update the rubric, bump the version number with a changelog line, and re-label the affected traces (or a fresh batch) until kappa rises cleanly.',
      category: 'Agreement',
      difficulty: 'Core',
    },
    {
      id: 'm3-q5',
      question: 'Why does McNemar\'s test ignore rows that stayed PASS→PASS or FAIL→FAIL?',
      answer:
        'When comparing two prompt versions on the exact same questions (a paired test), unchanged rows provide zero evidence about which version is better. Exact McNemar\'s test focuses strictly on discordant pairs—fixed (FAIL→PASS) versus broke (PASS→FAIL)—giving far better statistical sensitivity than comparing two overlapping Wilson intervals.',
      category: 'Statistics',
      difficulty: 'Interview',
    },
    {
      id: 'm3-q6',
      question: 'How does an easy-heavy eval suite hide catastrophic regressions?',
      answer:
        'If 100 cases are trivial FAQs and 2 cases are hard policy edge cases, passing 98/100 easy cases and 0/2 hard cases still yields a 96% aggregate score. Always mix complete, partial, and missing-information queries, tag difficulty, and report pass rates per slice.',
      category: 'Eval Suites',
      difficulty: 'Core',
    },
    {
      id: 'm3-q7',
      question: 'Why should you climb the automation ladder from unit tests up to LLM judges?',
      answer:
        'Lower rungs (unit tests, reference-based exact matches like the device classifier, and code checks like no_rag_leak or warranty_matches_policy) are deterministic, instantaneous, and free. Reserve LLM judges for nuanced failure modes where simple rules fail, and validate every judge against human labels (Module 5).',
      category: 'Automation',
      difficulty: 'Interview',
    },
    {
      id: 'm3-q8',
      question: 'Explain pass@k vs pass^k using p = 0.75 and k = 3.',
      answer:
        'At p = 0.75 per trial across k = 3 trials, pass@3 = 1 − (0.25)^3 ≈ 98.4% (at least one run succeeds), while pass^3 = (0.75)^3 ≈ 42.2% (all three runs succeed). Customer-facing apps care about pass^k because users experience every single attempt—not the best of three.',
      category: 'Reliability',
      difficulty: 'Interview',
    },
  ],
  summary: {
    bullets: [
      'Every rubric entry needs 6 elements: observable 1-sentence definition, PASS/FAIL criteria, edge cases, ≥2 examples per label (including borderline), Ignore list, and version + changelog.',
      'Validate rubrics with two independent reviewers and Cohen\'s kappa—raw agreement misleads under class imbalance (92% raw = 0.62 κ in the BeefCake demo).',
      'Mix complete, partial, and missing-info cases across difficulty slices so easy FAQs never drown out hard edge cases.',
      'Use exact McNemar\'s test for paired prompt comparisons: v1.0 → v1.1 fixed 4 and broke 0 on "Invents policy", yet p = 0.1250 on N=25 isn\'t significant—aim for 100+ cases.',
      'Automate cheapest checks first (unit → reference → code → similarity → LLM judge) and evaluate non-determinism with pass^k for customer-facing systems.',
    ],
    nextModuleBridge:
      'In Module 4, BeefCake upgrades from a plain RAG bot (v1) to a tool-calling agent (v2). You\'ll stop guessing whether retrieval, generation, or tool calls broke and build targeted component-level evals.',
  },
  quickLearns: [
    { term: 'Cohen\'s kappa (κ)', takeaway: 'Chance-corrected agreement for 2 raters: 0 = chance, 1 = perfect, >0.6 acceptable, >0.8 strong.' },
    { term: 'Exact McNemar\'s test', takeaway: 'Paired comparison counting only flipped cases (fixed vs broke); v1.0→v1.1 gave p = 0.1250 at N=25.' },
    { term: 'Automation ladder', takeaway: 'Unit tests → reference evals → code checks → fuzzy/embedding similarity → LLM judges.' },
    { term: 'pass@k vs pass^k', takeaway: 'At p=0.75, k=3: pass@3 ≈ 98% (at least 1 works) vs pass^3 ≈ 42% (all 3 work).' },
    { term: 'Ignore list', takeaway: 'Explicit scope fence in a rubric so reviewers don\'t penalize unrelated failure modes.' },
    { term: 'Information completeness', takeaway: 'Test complete (Row 2yr), partial (Pulse 1yr + extended), and missing (price matching) queries.' },
  ],
  checklist: [
    'Draft one rubric entry using rubric/rubric_template.md with all 6 required elements and a borderline example for both PASS and FAIL.',
    'Label the 12 traces in data/exercise4a_traces.csv independently (or run the 25-trace demo in 03a_rubric_agreement.ipynb).',
    'Compute raw agreement and Cohen\'s kappa; read every disagreement row and bump the rubric version.',
    'Compare traces_v1_labeled.csv vs traces_v1.1_labeled.csv in 03b_eval_suite.ipynb and inspect mcnemar_exact() on "Invents policy".',
    'Run the device classifier reference eval against data/classifier_golden.csv and inspect the mismatch on "it keeps disconnecting".',
    'Run no_rag_leak() and warranty_matches_policy() code checks and inspect any disagreement with human labels.',
  ],
};
