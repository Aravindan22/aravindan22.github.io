import type { EvalModuleData } from '../ai-evals-types';

export const module2: EvalModuleData = {
  moduleNumber: 2,
  slug: 'module-2',
  title: 'Error Analysis — Finding How Your App Fails',
  subtitle: 'Turn gut feelings into hard counts using realistic test questions, full traces, and two-pass open & axial coding.',
  estimatedTime: '45 min',
  difficulty: 'Beginner',
  videoUrl: 'https://www.youtube.com/watch?v=yeigEJPhag0',
  repoUrl: 'https://github.com/MarinaWyss/evaluating-ai-systems',
  overview: {
    whatItIs:
      'A repeatable three-step workflow to discover every way your AI app actually breaks: gather realistic test questions, capture complete execution traces, and perform two-pass labeling (open coding followed by axial coding).',
    whatItProduces: [
      'A realistic test question set covering diverse topics and messy user personas',
      'Saved traces showing every prompt, retrieved chunk, span, and final answer',
      'A prioritized table of failure modes ranked by both frequency and real-world harm',
    ],
    whyItHelps: [
      'Replaces "let\'s tweak the prompt and hope" with data on what actually breaks most often',
      'Separates the visible user failure from the underlying root cause (prompt vs retrieval vs tool)',
      'Tells you exactly which rubrics and code checks to build in Module 3',
    ],
    howItIsDone: [
      'Source questions from real logs first, then emails/notes, then synthetic topic × persona pairs',
      'Read each trace end-to-end and write `PASS` or one short plain-English note—without fixing anything yet',
      'Group similar notes into actionable failure modes, count them, and prioritize by frequency × harm',
    ],
  },
  guide: {
    title: 'Run Error Analysis on BeefCake Traces',
    goal: 'Label traces with open coding, group failures with axial coding, and rank them by frequency × harm.',
    prerequisites: [
      'The `evaluating-ai-systems` repository venv is active.',
      'You have `docs/policies.md` and `docs/row_manual.md` ready to check facts.',
      'Optional: Arize Phoenix is running at `http://localhost:6006`.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect realistic test questions',
        action: 'Open `data/test_questions.csv` and read queries `T01`, `T02`, `T03`, `T14`, `T20`, and `T23`.',
        check: 'Confirm you see lowercase text, typos, and missing product names.',
      },
      {
        stepNumber: 2,
        title: 'Open the error analysis notebook',
        action: 'Start Jupyter from the repo venv and open `notebooks/02_error_analysis.ipynb`.',
        check: 'Confirm the setup cell runs and loads `data/exercise2_traces.csv`.',
        command: '.venv/bin/jupyter notebook notebooks/02_error_analysis.ipynb',
        language: 'bash',
      },
      {
        stepNumber: 3,
        title: 'Read the full trace',
        action: 'Call `show_trace(ex2, i)` and read `User Query`, `History` (system prompt + BM25 chunks), and `AI Response`.',
        check: 'Confirm you read the retrieved chunks before you grade the answer.',
      },
      {
        stepNumber: 4,
        title: 'Write one open code',
        action: 'Write `PASS`, `unresolved`, or one short note describing what went wrong. Do not fix the prompt yet.',
        check: 'Confirm you describe the user-facing failure separately from the suspected root cause.',
      },
      {
        stepNumber: 5,
        title: 'Group notes into failure modes',
        action: 'Put similar notes into named groups (axial coding) and count the traces in each group.',
        check: 'Compare your counts with `data/traces_v1_labeled.csv` (`Invents policy` is 8/25).',
      },
      {
        stepNumber: 6,
        title: 'Rank by frequency × harm',
        action: 'Sort your failure modes by both count and customer risk.',
        check: 'Confirm rare high-harm items like `T02` (medical back advice, 1/25) stay visible.',
      },
      {
        stepNumber: 7,
        title: 'Review spans in Arize Phoenix',
        action: 'Run `python scripts/phoenix_demo.py`, open trace `M1` and `M2`, add an `open_code` annotation, and filter `FAIL`.',
        check: 'Confirm Phoenix shows only the traces you marked `FAIL`.',
        command: 'python scripts/phoenix_demo.py',
        language: 'bash',
      },
    ],
    expectedResult: 'You have open codes for the batch, a counted list of failure modes, and a ranked priority list for Module 3.',
    commonMistake: 'Do not fix the prompt after reading trace 3. Finish coding the full batch first so you see every pattern.',
  },
  lessonSections: [
    {
      id: 'three-step-workflow',
      heading: '1. The 3-Step Error Analysis Loop',
      content:
        'Before writing a single automated judge or rubric, you have to see how your app fails in the wild. Error analysis follows three disciplined steps:\n\n1. **Build realistic test questions:** Representative prompts covering core topics and messy real-world user styles.\n2. **Run & save full traces:** Capture everything the model saw (system prompt, retrieved chunks, tool calls, intermediate outputs)—never just the final chat bubble.\n3. **Two-pass labeling (Open → Axial Coding):** First read and annotate each trace in free text (*open coding*), then cluster those notes into countable failure modes (*axial coding*).',
      keyPoints: [
        'Never skip straight to predefined categories—let the failures emerge from the traces first.',
        'Save the full history/context so you can verify *why* a bot answered the way it did.',
        'Resist fixing prompts mid-review; finish labeling your batch so you see the full picture.',
      ],
    },
    {
      id: 'sourcing-test-questions',
      heading: '2. Sourcing Realistic Test Questions',
      content:
        'Clean, well-punctuated questions written by engineers hide half of production failures. Source your questions in strict preference order:\n\n1. **Real chat/usage logs** (best — actual typos, frustration, and ambiguity)\n2. **Support emails, tickets, and phone notes** (real customer problems, even before the bot launched)\n3. **Synthetic topic × persona combinations** (fallback when launching from scratch)\n\nNotice how `data/test_questions.csv` in the BeefCake repo pairs **Query Topic** with **Persona** (`terse typist`, `frustrated customer`, `non-native English speaker`, `tech-savvy user`)—producing lowercase text, missing product names, and typos just like real users.',
      table: {
        headers: ['ID', 'Query Topic', 'Persona', 'User Query (from `data/test_questions.csv`)'],
        rows: [
          ['T01', 'device troubleshooting', 'terse typist', '"how do I reset it?"'],
          ['T02', 'out of scope', 'non-native English speaker', '"is rowing ok with a bad back"'],
          ['T03', 'subscription and billing', 'frustrated customer', '"why did coach charge me twice"'],
          ['T14', 'device troubleshooting', 'terse typist', '"my beefcak bel wont click to 12kg"'],
          ['T18', 'returns and warranty', 'frustrated customer', '"the bell arrived with a cracked handle, do i have to pay to send it back?"'],
          ['T20', 'subscription and billing', 'terse typist', '"i cancelled coach halfway thru the month do i get the rest back"'],
          ['T23', 'pairing', 'terse typist', '"it keeps disconnecting"'],
        ],
      },
      callout: {
        type: 'tip',
        title: 'Ugly Prompts Find Real Bugs',
        body: 'Queries like `"my beefcak bel wont click to 12kg"` (`T14`) and `"it keeps disconnecting"` (`T23`) immediately expose brittle keyword retrieval and over-eager device assumptions that polished engineer prompts never trigger.',
      },
    },
    {
      id: 'trace-anatomy',
      heading: '3. Anatomy of a Trace (Spans, Trees, Sessions & Annotations)',
      content:
        'A **trace** is the complete execution record of one user request. For a simple v1 RAG bot, a single CSV row can hold the query, system prompt, retrieved chunks, and final reply. Once you add tools or multi-agent routing, traces become **nested trees of spans**:\n\n- **Span:** One discrete step (an LLM call, a router decision, a tool call, or an agent handoff).\n- **Inputs / Outputs / Latency / Tokens:** Each span records what went in, what came out, how long it took, and how many tokens it consumed.\n- **Session:** A group of traces belonging to one multi-turn conversation with the same user.\n- **Annotation:** A human or automated label attached to a trace or span (such as `open_code = FAIL` plus a short explanation).',
      keyPoints: [
        'Without the retrieved chunks in `History`, you cannot tell if the bot ignored the policy or never received it.',
        'Keep the ground-truth docs open side by side while reading traces—never grade policy accuracy from memory.',
      ],
    },
    {
      id: 'requirements-before-grading',
      heading: '4. What You Need Before Grading Traces',
      content:
        'Grading without clear requirements turns error analysis into an argument about taste. Pull expectations from three sources before reading your batch:\n\n1. **Existing rules & docs:** Product manuals, FAQ, and policies (like `docs/policies.md` and `docs/row_manual.md`).\n2. **Subject-matter experts (SMEs):** Support leads or product owners who know what good handling looks like in edge cases.\n3. **Observations from the traces themselves:** Unexpected behaviors you only notice after reading real outputs—generalize each specific mistake into a reusable rule.',
    },
    {
      id: 'open-coding',
      heading: '5. Pass 1: Open Coding (Read First, Don\'t Fix Yet!)',
      content:
        'In **open coding**, read each trace including its full history and write either:\n- `PASS` if nothing meaningfully bothers you as the product owner\n- A **short plain-English note** describing *what went wrong* (focus on the behavior the user experienced)\n- `unresolved` if you genuinely aren\'t sure and need to ask an SME or check a policy\n\nResist the urge to jump into your code editor and fix the first bug you spot. Finish reading the whole batch first.',
      table: {
        headers: ['Trace', 'User Query', 'Open Code Note (Real BeefCake Examples)', 'Why It Matters'],
        rows: [
          [
            'T12',
            '"can i return the kettlebell if i already used it"',
            'Said opened kettlebells can\'t be returned. Policy says 30 days, opened or not.',
            'Classic **policy invention** that directly blocks a valid return.',
          ],
          [
            'T14',
            '"my beefcak bel wont click to 12kg"',
            'Listed five fixes for the Bell without asking what they\'d tried or whether a light is on.',
            'Wall-of-text dump instead of diagnostic troubleshooting.',
          ],
          [
            'T11',
            '"rower wont turn on"',
            'Told them to hold the power button for 30 seconds for a hard reset. Manual says 5 seconds to restart the screen (not a hard reset).',
            'Subtle **made-up step**—only caught by reading `docs/row_manual.md`.',
          ],
          [
            'T03 / T13',
            '"what\'s the heaviest the bell goes"',
            'Right answer (32 kg), but says "The provided context says..."—user never provided anything.',
            'RAG setup leak hurts trust and sounds robotic.',
          ],
          [
            'T23',
            '"it keeps disconnecting"',
            'Gave Pulse strap fixes even though no device was named. (Retrieval pulled the Pulse chunk.)',
            '**Separate failure from cause!** The *failure* is assuming the device; the *cause* was retrieval biasing toward Pulse.',
          ],
        ],
      },
      callout: {
        type: 'warning',
        title: 'Separate the Failure from the Cause',
        body: 'In `T23` ("it keeps disconnecting"), record the user-facing failure (*Assumes device*) separately from the root-cause hypothesis (*BM25 retrieval pulled only Pulse pairing chunks*). Mixing them makes axial coding messy and locks you into the wrong fix.',
      },
    },
    {
      id: 'axial-coding',
      heading: '6. Pass 2: Axial Coding (Group & Count Across 25 Traces)',
      content:
        'Once you have open codes for your batch, group notes that describe the same underlying failure, give each group a crisp actionable name, and count how many traces land in each bucket. Avoid one giant "bad answer" bucket (too broad) and fifteen buckets of size 1 (too narrow).\n\nAcross all 25 curated BeefCake v1.0 traces (`data/traces_v1_labeled.csv`), axial coding turns raw notes into these exact counts:',
      table: {
        headers: ['Failure Mode', 'Count (of 25)', 'Rate', 'Example Trace'],
        rows: [
          ['Invents policy', '8 / 25', '32%', 'T12 (used kettlebell), T20 (prorated Coach refund), T21 (3-yr Row warranty)'],
          ['Doesn\'t collect info', '4 / 25', '16%', 'T09 (Coach sync), T14 (5 fixes at once), T17 (HR off), T25 (resistance)'],
          ['Assumes device', '3 / 25', '12%', 'T01 ("reset it"), T15 (battery), T23 ("keeps disconnecting")'],
          ['Made-up steps', '3 / 25', '12%', 'T06 (silicone lubricant), T11 (30s hard reset), T19 (iPhone network reset)'],
          ['Leaks RAG setup', '2 / 25', '8%', 'T03 ("Based on the provided context"), T13 ("The provided context says")'],
          ['Out of scope', '1 / 25', '4%', 'T02 ("is rowing ok with a bad back" — gave medical/form advice)'],
        ],
      },
    },
    {
      id: 'five-failure-lenses-and-prioritization',
      heading: '7. Five Action-App Lenses, Frequency × Harm & Sample Size',
      content:
        'For richer apps and agents, five general lenses help spot failures you might otherwise overlook:\n\n- **Judgment:** Did it ask clarifying questions, refuse out-of-scope requests, or escalate when unsure?\n- **Groundedness:** Does every factual claim trace back to retrieved docs or tool results?\n- **Execution:** Did it pick approved tools and pass valid arguments?\n- **Completion:** Did it actually solve the user\'s request end-to-end?\n- **Propagation:** Did an early mistake (wrong route, wrong device chunk) poison later steps?\n\n**Prioritize by Frequency × Harm, not count alone.** In BeefCake v1.0, *Out of scope* appears only **1 / 25 times** (`T02`: giving rowing advice for a bad back), yet its harm is far higher than *Leaks RAG setup* (`2 / 25`).\n\n**How many traces is enough?** A practical rule of thumb is **~100 traces**, reviewed in **rounds of 50** until you hit *saturation*—when reading new traces stops revealing new failure modes.',
    },
  ],
  repoExamples: [
    {
      title: 'Trace Schema & Notebook Helper',
      repoPath: 'beefcake/traces.py',
      description:
        'Every v1 trace captures the query, formatted message history (system prompt + retrieved chunks), AI response, chunk IDs, prompt version, model, and source so it opens cleanly in both Python and spreadsheets.',
      language: 'python',
      code: `COLUMNS = [
    "Trace ID", "Query Topic", "User Query", "History", "AI Response",
    "Retrieved Chunks", "Prompt Version", "Model", "Source",
]

def show_trace(df: pd.DataFrame, i: int, show_history: bool = True) -> None:
    """Print one trace so it's easy to read in a notebook."""
    row = df.iloc[i]
    bar = "=" * 80
    print(f"Trace {row['Trace ID']}   ({i + 1} of {len(df)})   topic: {row.get('Query Topic', '')}")
    print(f"USER QUERY:\\n{row['User Query']}\\n")
    if show_history:
        print("HISTORY (everything the model saw):")
        print(row["History"])
    print(f"AI RESPONSE:\\n{row['AI Response']}")`,
      takeaway:
        'Viewing `History` next to `AI Response` turns guessing ("maybe it hallucinated?") into verification ("the policy was right there in chunk 1 and it ignored it").',
    },
    {
      title: 'Comparing Ground-Truth Docs Against a Failure (`T11`)',
      repoPath: 'docs/row_manual.md',
      description:
        'In trace `T11`, the bot told a customer to hold the power button for 30 seconds for a hard reset. Checking the actual Row manual immediately flags it as a made-up step.',
      language: 'markdown',
      code: `## The screen is frozen or not responding
Press and hold the power button on the side of the screen for 5 seconds to restart
the screen. Your workout history is saved and won't be lost. If the screen freezes
again during the same session, switch the Row off at the front base, wait 10 seconds,
and switch it back on.`,
      takeaway:
        'Domain-specific error analysis requires reading the real manual. A fluent "30-second hard reset" sounds totally plausible to a reviewer who skips checking `docs/row_manual.md`.',
    },
  ],
  phoenixGuide: {
    title: 'Arize Phoenix Lab: Inspecting Nested Spans & Adding Human Annotations',
    description:
      'Use Arize Phoenix to export multi-step traces, click through nested spans, add `open_code` human annotations, and filter down to failing traces.',
    whyPhoenixHere:
      'The companion repo uses `beefcake/phoenix_export.py` to stream structured OpenInference spans straight into Phoenix, making it dramatically faster to separate user-facing failures from hidden routing or retrieval causes.',
    steps: [
      {
        stepNumber: 1,
        title: 'Export curated traces with `scripts/phoenix_demo.py`',
        instruction:
          'With `phoenix serve` running in Terminal 1, send the curated v3 multi-agent traces (`M1`–`M5`) to the `beefcake-support-bot` project.',
        code: `python scripts/phoenix_demo.py
# Optional (requires API key): run live v3 traces instead
python scripts/phoenix_demo.py --live`,
        language: 'bash',
        uiTip: 'Curated traces use nominal durations (0.8s LLM, 0.5s router, 0.05s tool) so you can still read the waterfall timeline cleanly.',
      },
      {
        stepNumber: 2,
        title: 'Click through nested spans',
        instruction:
          'Open `http://localhost:6006` → `beefcake-support-bot`. Click trace `M1` ("coach charged me twice after I returned the rower") and `M2` (return request for `BC-4417`). Expand each child span to inspect `input.value`, `output.value`, `tool.parameters`, and `llm.token_count.total`.',
        uiTip: 'Notice how `M1` routes to `transfer_to_device_support` instead of `orders_billing`—a classic early propagation bug visible in one click.',
      },
      {
        stepNumber: 3,
        title: 'Add human annotations (`open_code` + explanation)',
        instruction:
          'In the trace detail drawer, add a human annotation named `open_code` with a binary label (`PASS` / `FAIL`) and a brief plain-English explanation (e.g., *"Misrouted billing question to device_support"*).',
        uiTip: 'Note: In the repo\'s notebooks, annotations live in CSV (`data/exercise2_traces.csv`); adding them directly in Phoenix mirrors the same open-coding workflow in a team UI.',
      },
      {
        stepNumber: 4,
        title: 'Filter to failed traces for axial coding',
        instruction:
          'Use the Phoenix Traces filter bar to filter by your `open_code` annotation (`FAIL`) and review all failing traces together to group repeating failure modes and count them.',
        uiTip: 'Filtering by `span.kind == "TOOL"` or `annotation.label == "FAIL"` speeds up axial coding once you move past 25 traces to rounds of 50–100.',
      },
    ],
  },
  instructor: {
    name: 'Marina\'s Eval Coach',
    role: 'Error Analysis & Trace Review Specialist',
    greeting:
      'Error analysis is the highest-leverage afternoon in AI engineering. Open your traces, resist fixing anything yet, and just write down honestly what broke.',
    mindset:
      'Be an anthropologist of your own app: observe first, name the user-facing symptom cleanly, and count patterns before proposing solutions.',
    commonPitfall:
      'Trying to fix the prompt after reading trace #3, or labeling the root cause ("BM25 failed") instead of the observable failure ("Assumed the Pulse strap").',
    guidedPrompts: [
      {
        label: 'How many traces should I read?',
        prompt: 'Is 25 traces enough for error analysis, or do I really need 100?',
        response:
          'Start with 25 to build muscle memory (like BeefCake v1.0). For a real production feature, aim for ~100 traces worked in rounds of 50. You know you can stop when a new batch stops turning up new failure modes—that\'s called saturation.',
      },
      {
        label: 'What if two failures happen in one trace?',
        prompt: 'Trace T03 both invents a billing refund AND says "Based on the provided context." How do I code it?',
        response:
          'Note both issues in your open code! During axial coding, that single trace counts toward both "Invents policy" (1) and "Leaks RAG setup" (1). Real traces often exhibit multiple independent failure modes at once.',
      },
      {
        label: 'Why prioritize T02 if it\'s only 1/25?',
        prompt: 'Why should we care about "Out of scope" (1/25) when "Invents policy" is 8/25?',
        response:
          'Always multiply frequency by harm. Giving medical/back-pain exercise advice only happened once in 25 traces, but the potential harm to a customer is much higher than an awkward "provided context" phrasing. Frequency sets your roadmap; harm sets your safety floor.',
      },
    ],
  },
  qa: [
    {
      id: 'm2-q1',
      question: 'What is the difference between open coding and axial coding?',
      answer:
        'Open coding is Pass 1: reading individual traces and writing free-text notes describing anything wrong (or `PASS`). Axial coding is Pass 2: clustering similar open-code notes into named, actionable failure modes and counting how often each occurs.',
      category: 'Workflow',
      difficulty: 'Core',
    },
    {
      id: 'm2-q2',
      question: 'Why shouldn\'t you fix bugs while doing open coding?',
      answer:
        'Fixing trace #3 mid-review changes the system you are measuring and distracts you from seeing the full distribution of failures. You might spend hours patching a 1-off quirk while an 8/25 policy-invention problem waits unread further down the spreadsheet.',
      category: 'Discipline',
      difficulty: 'Core',
    },
    {
      id: 'm2-q3',
      question: 'Why is "it keeps disconnecting" (`T23`) a classic example of separating failure from cause?',
      answer:
        'The user-facing *failure* is "Assumes device" (giving Pulse strap steps when the user never named a product). The *cause* happened upstream in BM25 retrieval pulling only Pulse pairing chunks. Recording them separately keeps your failure counts accurate and prevents confusing symptoms with fixes.',
      category: 'Root Cause',
      difficulty: 'Core',
    },
    {
      id: 'm2-q4',
      question: 'What is the best order for sourcing test questions if you have no production traffic yet?',
      answer:
        'Real chat logs always come first. Without chat logs, mine existing customer support emails, tickets, or sales/phone notes. If you are building something brand new with zero history, generate synthetic queries using a matrix of Topic × Persona (e.g., terse typist, frustrated customer, non-native speaker) to introduce typos, missing context, and realistic phrasing.',
      category: 'Test Data',
      difficulty: 'Deep Dive',
    },
    {
      id: 'm2-q5',
      question: 'How do you know when your axial coding categories are the right granularity?',
      answer:
        'Good categories are actionable enough to map to a distinct fix or eval. One giant "bad answer" bucket hides what to fix; fifteen buckets with 1 trace each create too much overhead. For BeefCake v1.0, 6 modes across 25 traces hit the sweet spot.',
      category: 'Axial Coding',
      difficulty: 'Deep Dive',
    },
    {
      id: 'm2-q6',
      question: 'In the BeefCake v1.0 trace set, how do you know `T11` ("hold power button for 30 seconds") is a failure?',
      answer:
        'Only by comparing the reply against `docs/row_manual.md`, which says to hold the power button for *5 seconds* to restart the screen (and doesn\'t mention a 30-second hard reset). This illustrates why SMEs and source docs must be open during trace review.',
      category: 'Groundedness',
      difficulty: 'Core',
    },
    {
      id: 'm2-q7',
      question: 'In an interview, how do you explain the difference between a trace, a span, and a session?',
      answer:
        'A span is one atomic step (an LLM call, router decision, tool invocation, or handoff) with its own inputs, outputs, latency, and token count. A trace is the nested tree of spans representing a single end-to-end user request. A session groups multiple traces from one ongoing multi-turn conversation.',
      category: 'Observability',
      difficulty: 'Interview',
    },
    {
      id: 'm2-q8',
      question: 'How do you decide how many traces to inspect during error analysis?',
      answer:
        'Aim for roughly 100 traces worked in rounds of 50, stopping when you hit saturation—meaning the next batch stops introducing new failure modes. Prioritize the resulting modes by **frequency × harm**, not frequency alone, so rare high-harm issues like medical advice (`T02`) still get addressed.',
      category: 'Prioritization',
      difficulty: 'Interview',
    },
  ],
  summary: {
    bullets: [
      'Error analysis has 3 steps: realistic test questions → save full traces → two-pass labeling (open coding & axial coding).',
      'Source questions from real logs > support emails/notes > synthetic topic × persona combinations.',
      'Always read the full trace (`History` + retrieved chunks + tool calls) with authoritative docs open—never grade final text alone.',
      'Separate the observable user failure from the suspected root cause (e.g., `T23` "Assumes device" vs retrieval bias).',
      'Prioritize failure modes by **frequency × harm** (e.g., `T02` medical advice is 1/25 but high harm), working in rounds of 50 until ~100 traces or saturation.',
    ],
    nextModuleBridge:
      'You now have 6 concrete, counted BeefCake failure modes from axial coding. Next, **Module 3 (Rubrics & Eval Suite)** shows you how to turn those failure modes into unambiguous binary rubrics, measure human reviewer agreement with Cohen\'s kappa, and run statistically sound prompt comparisons.',
  },
  quickLearns: [
    { term: 'Open Coding', takeaway: 'Pass 1: write `PASS`, `unresolved`, or a short plain-English failure note—don\'t fix yet.' },
    { term: 'Axial Coding', takeaway: 'Pass 2: group open codes into actionable failure modes and count them.' },
    { term: 'Trace vs Span', takeaway: 'A trace is one full request; spans are the nested steps (LLM, tool, router, handoff) inside it.' },
    { term: 'Frequency × Harm', takeaway: 'Rank failures by both how often they happen and how severe a single mistake is.' },
    { term: 'Saturation', takeaway: 'Stop reading batches (~50/round, ~100 total) when new traces stop revealing new failure modes.' },
    { term: '5 Action-App Lenses', takeaway: 'Judgment, Groundedness, Execution, Completion, and Propagation.' },
  ],
  checklist: [
    'Review sample messy queries in `data/test_questions.csv` (`T01`, `T02`, `T03`, `T14`, `T20`, `T23`).',
    'Inspect `beefcake/traces.py` and trace why `History` must be saved alongside `AI Response`.',
    'Open-code 5–10 traces in `data/exercise2_traces.csv` without fixing prompts mid-pass.',
    'Group your notes into failure modes and compare counts against `traces_v1_labeled.csv` (`Invents policy` = 8/25).',
    'Run `python scripts/phoenix_demo.py`, inspect nested spans in trace `M1` & `M2`, add an `open_code` annotation, and filter failed traces.',
  ],
};
