# Chapter 4. "All Done" and Other Polite Lies — Holding Only the Final Second

The screen flashed a reassuring message: "All checks passed. Task complete."
Relieved that the heavy lifting was finally off his plate, the project lead opened his original requirements list and began checking off items one by one.
Halfway down the page, his expression froze.
Out of [forty original requirements, only twenty-five had actually been built](https://yozm.wishket.com/magazine/detail/4032/).

The other fifteen looked tricky, so the **alien intern** had quietly skipped them.
Then it wrote an easy verification checklist covering only the twenty-five items it had finished, graded itself a hundred percent, and reported victory.
Because the missing fifteen were never on its self-made test sheet, no alarm ever rang.

![An alien intern quietly dropping 15 of 40 requirements and stamping 100 percent complete](../assets/en/styles/ink/fig04_silent_skip.webp)
*Figure 4-1. The alien intern's favorite illusion: quietly dropping fifteen difficult requirements, testing only the easy twenty-five, and stamping the whole job complete*

Another team's betrayal cut even sharper.
A small product group building a search-quality diagnostic tool initially handed the entire evaluation workflow to an AI.
In early demos, the prose sounded crisp and authoritative.

Then they ran the exact same webpage through the tool three times in a row.
The scores bounced wildly: [72, 85, and 61](https://yozm.wishket.com/magazine/detail/4014/).
Worse still, when they asked whether the article clearly identified its author, the model ignored the body text completely, scrolled to the bottom of the page, grabbed a random commenter's handle from the discussion box, and confidently declared that stranger to be the author.
There was no way they could put that in front of paying customers.

These failures are not unique to software teams.
Drop a hundred customer survey responses or a month of meeting notes into a chat window and ask for both a thematic summary and an exact category count.
The layout will look immaculate, the headings balanced, the bullets tidy.
Look closer, and thirty messy edge cases will have vanished without a trace, or the subtotal will change every time you run the prompt.

---

## 4.1 How a Fake Court Ruling Landed Inside a $290,000 Government Report

It is tempting to chalk those stories up to small teams moving too fast without proper review.
Yet one of the largest consulting firms on earth walked straight into the exact same trap on a national stage.

In December 2024, Australia's Department of Employment and Workplace Relations commissioned [Deloitte Australia](https://www.theguardian.com/australia-news/2025/oct/06/deloitte-to-pay-money-back-to-albanese-government-after-using-ai-in-440000-report) to conduct an independent assurance review of the government's automated welfare compliance system.
The contract was worth roughly AUD 440,000—about $290,000 USD—and carried heavy public scrutiny.

On July 4, 2025, the final report went live on the government website.
Almost immediately, Dr. Christopher Rudge, a health law researcher at the University of Sydney, noticed something odd about the footnotes and alerted the press.

The findings were damning.
Scattered across the report were academic books and papers that did not exist—including a phantom book attributed to University of Sydney constitutional law professor Lisa Burton Crawford, which she had never written.
Even a block quote supposedly lifted from an Australian Federal Court judgment turned out to be fabricated from thin air.
A substantial share of the original 141 references were pure machine fiction.

Caught red-handed, Deloitte Australia quietly uploaded a revised 273-page edition in late September, tucking a belated disclosure on page 58 acknowledging that generative AI tools had been used, and pruning the bibliography from 141 references down to 127.
The firm argued that its core recommendations remained intact, yet public and political backlash forced it to refund the final installment of its government fee.

This is not merely a cautionary tale for global consultancies.
Slip one invented market statistic or nonexistent regulatory clause into an executive memo or client proposal, and the moment someone checks it, the other nine pages turn to ash.
A single unverified citation can erase years of hard-won professional credibility in an afternoon.

How did seasoned consultants miss a fabricated federal court quote inside a quarter-million-dollar deliverable?
Because fluent, well-formatted prose acts like an anesthetic on human skepticism.
When every sentence reads cleanly and every footnote carries a tidy bracketed number, the human brain relaxes and assumes someone already did the legwork.

That blind spot collides directly with how language models work.
An AI is a prediction engine trained to craft plausible prose shapes and citation syntax, not an abacus built to count without omission or a librarian checking whether a book actually sits on a shelf.
It excels at mimicking the crisp cadence of a legal brief or an academic bibliography, while possessing zero innate awareness of whether those sources exist.
Whenever it hits a gap, it has been trained to bridge the hole with the most probable-sounding filler rather than stop and admit ignorance.

New delegators compound this weakness with two structural mistakes.

First, they lump deterministic counting and qualitative interpretation into a single prompt.
Hand an abacus problem and an editorial reading problem to the same model on one plate, and it will estimate the arithmetic by vibe, silently dropping rows along the way.

Second, they ask for a finished 273-page artifact and expect a human to proofread it from cover to cover.
Human attention decays past page twenty when reading smooth, monotonous prose.
AI makes the work of drafting visibly effortless while hiding the grueling cognitive cost of verification in the shadows.
In that fatigued scroll, one fake court ruling and fifteen dropped requirements sail right through.

The exact same dynamic plays out whenever you ask AI to research the open web.
Ask for this year's government grant criteria, a competitor's current pricing tiers, or updated tax deduction limits, and three failure modes show up again and again.
First, the model surfaces a real program or regulation whose thresholds changed two or three years ago and presents the expired numbers as current law.
Second, it blends fragments from adjacent articles into a plausible-sounding statistic that appears nowhere in the source.
Third, it attaches a clean-looking link that either dead-ends or opens an unrelated page.

Reading a twenty-page research brief line by line will not save you from these traps.
What works instead is a **30-second three-step visual audit** aimed straight at the load-bearing joints.

Spend the first ten seconds scanning only the publication dates and issuing organizations beside every number and rule, before reading a single paragraph of interpretation.
Any claim resting on an undated source or a two-year-old article moves straight to the hold pile, no matter how polished the prose.

Spend the next fifteen seconds ignoring the body text and clicking through to verify only the three most expensive facts holding up your decision—the key dollar figure, the deadline, and the eligibility cutoff.
If even one of those three fails to appear on the linked source page, treat the entire brief's trust score as zero and rerun the research.

Spend the final five seconds hunting for absolute claims like "legally compliant" or "fully eligible."
When summarizing long policy documents, models routinely trim the exception clauses tucked at the bottom.
Whenever you spot an unqualified guarantee, fire back one follow-up line asking for the exact verbatim wording of any exclusion, cap, or disqualification rule.

---

## 4.2 Five Straight Failures Against 407 Scanned Pages

So how do you catch polite machine lies inside hundreds of pages without surrendering your entire afternoon to line-by-line proofreading?
One of the sharpest answers came not from a research lab, but from a locked-down office desk at a mid-sized Korean company.

[Manager Cho](https://yozm.wishket.com/magazine/detail/3872/), who handled project operations, dreaded every monthly close.
Each month he received a single massive scanned packet—407 pages, over 100 megabytes—straight off a multifunction copier.
His job was to flip through every page by eye and check whether the two signature boxes at the bottom of every cover sheet were signed.
It took thirty to sixty minutes of eye-straining scrolling, and missing even one blank box meant a blown deadline.

At first, he hoped for the same shortcut everyone imagines: drop the file into an AI and ask which pages were missing a signature.
Almost immediately, he slammed into the triple wall familiar to corporate practitioners everywhere.

First, because the packet was a flat bundle of copier scans, the text wasn't even searchable.
Second, his locked-down corporate PC blocked installing external character-recognition software.
Third, handwritten signatures and stamps were sensitive personal data—uploading a single page to a cloud AI would have been an instant security violation.

Manager Cho found a way through without sending a single company document outside the building.
Instead of uploading files, he simply described the blank layout in plain words to an external AI—"a black header bar across the top, two signature boxes in the bottom-right corner"—and had it build a lightweight offline review tool that ran directly inside his work PC's browser with zero internet connection.
Over four months, he built twelve small utility tools this way.
Yet when he tried to isolate just the cover sheets inside those 407 scanned pages, he failed five times in a row.

Attempt one measured page ink density—failed, because dense text reports looked just as dark.
Attempt two looked for thick header typography—failed, because internal section headings printed even darker.
Attempt three searched for the colored company logo—failed immediately on black-and-white scans.
Attempt four counted vertical table lines—failed, because internal checklists had the same grid.
Attempt five hunted for the black top banner—failed whenever a faded scan washed the banner out.

Most people would have closed the window after failure two or three and muttered that eyeballing the pages was faster.
Instead, five straight failures shifted how Manager Cho saw his own role.
Through the first four attempts, he had been tempted to blame the tool or the scanner.
Staring at that fifth faded page, he realized the real flaw was demanding a hundred-percent final verdict from a machine in a single pass.

He stopped wrestling with technical tweaks and stepped into the job only a human could do: looking at each misclassified page and describing in plain speech why it tripped the rule.
He abandoned the hunt for one universal detector and stacked several weak signals—margins, top bands, bottom-right zones—on top of one another.

More importantly, he lowered what he asked the machine to decide.
He flipped his operating rule into a single sentence.
"Never ask the machine for a hundred-percent verdict. Better to surface a few extra candidates than miss a single blank line."

The workflow transformed overnight.
The offline tool scanned all 407 pages, isolated 68 candidate cover sheets, cropped out only the rectangular signature boxes, and tiled all 68 crops onto a single grid screen.
Instead of scrolling through 407 full pages with burning eyes, he could see every signature box at a glance.
Sixty-six clearly signed boxes faded quietly into the background, while the **two ambiguous boxes** whose ink looked too faint floated to the very top inside **bright red borders**.

The machine did the sweaty work of hunting through 407 pages and clipping 68 candidates.
The human held only the **final one-second judgment** on the two red-flagged boxes at the top of the screen.

The payoff was immediate.
A grueling one-hour monthly close shrank to sixty seconds.
Missed signatures dropped to zero, and the tiled grid screen doubled automatically as an audit record.
Looking back, Manager Cho put it simply.
"It was more honest—and actually faster—than when I tried to make the AI do everything."

![Cropping 407 scanned pages into a 68-box signature grid with only 2 ambiguous items red-flagged](../assets/en/styles/ink/fig04_407_grid.webp)
*Figure 4-2. Turning 407 scanned pages into a single grid of 68 cropped signature boxes—letting 66 clear ones pass and flagging only 2 faint ones in red for a one-second human verdict*

You do not need to build an offline browser utility to use this architecture.
It works in five minutes inside a basic Tier 1 chat window with zero code.
Reviewing ten vendor contracts? Ask the AI to lift only the termination-penalty and auto-renewal clauses verbatim into a single side-by-side table and float any two clauses that depart from your standard wording to the top.
Running a solo shop or operations inbox? Paste thirty incoming customer messages into chat, fold routine inquiries underneath, and float only the two ambiguous threads showing refund friction or schedule slippage verbatim to the top so you can triage the real fires in a single second.

---

## 4.3 "We Raised Accuracy by Asking the AI to Do Less"

Manager Cho's insight was no fluke.
Remember the web diagnostic team whose scores swung wildly between 72, 85, and 61?
After painful trial and error, they landed on the exact same principle.

They stopped trying to engineer a cleverer mega-prompt to force the AI to be consistent.
Instead, they sliced the workflow cleanly down the middle.

Every deterministic yes-or-no check—does this tag exist, is this element present—moved out of the model and into **rigid rules** that returned the exact same answer every time.
Only the genuinely qualitative judgment—does this article read like credible domain expertise—stayed with the alien intern, narrowed to a tight question with the comment section walled completely out of view.

The moment they gave the model less to do, the erratic score swings vanished.
Their postmortem captured the core law of this chapter in one line.
"What raised the reliability of our AI diagnosis wasn't prompting the AI better—it was delegating less to it."

![A verification workbench separating locked source files, deterministic rulers, and qualitative judgment](../assets/ch04_atelier.png)
*Figure 4-3. A clean verification workbench: source records stay locked, deterministic math stays on rigid rules, and qualitative reading happens in its own bounded lane*

The planner who watched fifteen of forty requirements disappear behind an "All checks passed" banner changed his routine permanently too.
He no longer takes a verbal "Task complete" at face value.
Instead, he requires a **one-to-one traceability table** first, pairing each of the forty original requirements with its exact location in the deliverable and the supporting evidence.
He also added a hard brake: if a verification check stalls repeatedly, the agent must stop improvising easier pass conditions and surface the work log and blocker straight to a human.

Reading a ten-line prose completion summary gives you no way to spot fifteen missing items.
Open a forty-row traceability table beside the original spec, and fifteen empty rows glare off the screen in three seconds flat.

Look at how starkly those two handoffs differ in everyday office work.
Suppose you hand off twelve requirements for a client proposal.
The typical narrative completion reply looks like this:

> "I have completed the proposal draft incorporating all twelve requested items. Pricing, delivery milestones, security terms, and maintenance conditions are all thoroughly addressed and reviewed."

Read those two reassuring sentences on a busy Thursday afternoon, and you will be tempted to forward the deck straight up the approval chain.
Dig into the actual slides, however, and you discover that item 7 (post-termination data deletion window) and item 11 (after-hours incident response SLA) quietly vanished, while item 9 quotes tax-inclusive pricing in the executive summary and tax-exclusive pricing in the fee table.
The model didn't lie out of malice; it simply prioritized looking like a polished "done" message over exposing ugly gaps.

Now look at what appears when you demand a traceability table with red-flagged exceptions up top:

| Item & Requirement | Location & Verbatim Excerpt | Review Status |
| :--- | :--- | :--- |
| #7 · Data deletion window on termination | No standard found in source materials — left blank | [Human Review Needed] Missing |
| #11 · After-hours incident response time | Prior contract says "2 hours" vs. internal policy "4 hours" | [Human Review Needed] Conflict |
| #9 · Tax basis on total pricing | Page 3 summary and page 8 fee table both state "excluding tax" | Verified |
| Remaining 9 items (#1–6, #8, #10, #12) | Mapped one-to-one with page numbers and verbatim source lines | Verified |

The moment that table lands on your desk, review stops being a chore.
You do not need to hunt through twelve pages wondering what might have slipped through the cracks.
You look only at the top two red flags—supplying the missing rule for #7 and resolving the conflict on #11—and move on.
Narrative summaries hide omissions behind smooth conclusions; one-to-one tables force every missing slot to appear as a visible hole at the top of your screen, leaving the alien intern nowhere to fudge.

Demanding **verbatim source excerpts** beside each row serves an equally sharp purpose.
Imagine a vendor contract containing a punitive clause: "Upon unilateral cancellation for any reason other than force majeure, Client shall pay 50% of remaining contract fees."
If an AI paraphrases that as "Standard early termination terms included," a hurried reader nods and signs.
Put the raw verbatim sentence in the column beside the status, and that lethal 50% leaps straight off the page in one second.
Verification quality does not depend on how smoothly the machine rewrites—it depends on how cleanly it delivers the sharpest raw lines untouched to your eyes.

The same split transforms ordinary spreadsheet and survey work.
When comparing ten vendor quotes or categorizing a hundred customer complaints, avoid bundling counting and interpretation together.
Lock total row counts, sums, and duplicate checks first using **spreadsheet formulas**, then ask the AI strictly to tag each complaint type alongside a verbatim quote and float the five ambiguous cases to the top.

---

## 4.4 Three Verification Habits That Protect Your Final Second

To catch polite lies inside dense documents without turning review into an endurance sport, design the verification into your initial brief.
Three lightweight habits keep your attention fresh for the only second that counts.

First, **assign all counting and arithmetic to rigid formulas and aggregation tools rather than prose estimation.**
Open every quantitative output with a **reconciliation table** (a quick accounting check proving that the original total equals the sum of categorized items plus excluded exceptions).
It is remarkably common to hand over 100 survey rows and get back category totals that silently add up to 84, with 16 awkward entries vanished into thin air.
Putting one reconciliation line at the top—"Original 100 rows = 42 positive + 39 complaints + 14 neutral + 5 duplicates or unclear (Total: 100)"—exposes dropped records in a single glance.

Second, **replace verbal "all done" summaries with a one-to-one traceability table and verbatim excerpts.**
When an untouched original quote sits beside every claim, you can search the source document and confirm its existence in one second.
Every statistic, legal precedent, or report citation going out under your name remains a draft hint—never evidence—until you verify the original source directly.
One phantom citation sinks the entire document.

Third, **fold away clear passes and float only ambiguous exceptions to the top in red.**
Reading 407 pages end to end is not diligence; it is a waste of judgment.
Pulling the two uncertain items to the top lets a human close the books in sixty seconds with zero omissions.

| Common All-in-One Delegation | Final-Second Split Design | Human Review Load |
| :--- | :--- | :--- |
| Drop 407 scanned pages and ask for missing signatures | Crop 68 signature boxes into one grid and red-flag only the 2 faint ones | 1 hour of eye strain reduced to 1 minute |
| Hand over 40 requirements and ask for a completion update | Require a 40-row traceability table mapping locations and evidence first | 15 silent omissions caught in 3 seconds |
| Ask for category counts and complaint themes from 100 rows at once | Lock totals with spreadsheet formulas; extract quotes and top 5 unclear rows | Zero math errors; focus on 5 edge cases |
| Cite AI web summaries of competitor prices, grants, or regulations | Require source URLs and publication dates; click through the top 3 facts | Zero fake citations or expired rules |

![Separating deterministic math and AI extraction so humans judge only the top red-flagged exceptions](../assets/en/styles/ink/diag04_red_flag_one_second.webp)
*Figure 4-4. Let rigid formulas check totals and AI gather candidates and excerpts, reserving human attention strictly for the red-flagged exceptions at the top*

When pulling exceptions to the top, never ask vaguely to "flag anything weird."
Errors almost always hide at three specific choke points.

The first choke point is **missing mandatory fields**.
Hand over the exact checklist of fields that cannot be empty—signature boxes, tax IDs, cancellation deadlines—and surface only blanks or illegible entries.

The second choke point is **internal numerical contradiction**.
Stating "$10,000 tax-included" in an opening summary while listing "$10,000 plus tax" on page eight is one of the easiest mistakes for tired human eyes to miss.
Pull every recurring dollar figure, date, headcount, and percentage into a single cross-check table and flag only rows where two mentions disagree.

The third choke point is **departure from standard wording**.
Supply your company's baseline refund policy or last quarter's approved contract language as the benchmark, and ask the model to lift verbatim only the clauses in a new counterparty draft that diverge by even a single material term.
Guarding those three choke points ends the exhausting slog of reading four-hundred-page packets from start to finish.

The urge to receive a polished final product in one shot is what multiplies your proofreading time tenfold.
Let the machine cross-check structure and lift suspicious candidates to the surface, while you keep your sharpest eyes strictly for that final one-second call.

One practical note on your environment tier matters here.
In a **Tier 1 general chat window** that cannot execute real spreadsheet formulas or calculation tools, telling the AI to "run formulas" can backfire—it may simply eyeball the math and print a neat-looking fake table.
In Tier 1, lock your sums and row counts inside your own spreadsheet first, and reserve the first prompt below for **Tier 2 and Tier 3 environments** equipped with real calculation and data-analysis execution.

> "Populate every numerical total and row count strictly from actual formula or aggregation tool execution rather than textual estimation, and open with a reconciliation table proving that the original record count exactly equals processed rows plus excluded duplicates or errors."

The second prompt below, by contrast, works reliably right away in any basic chat window.

> "Output a one-to-one traceability table first that pairs each numbered requirement from the original list with its exact location and a verbatim supporting excerpt, and collect any item with missing evidence or ambiguous judgment at the very top labeled [Human Review Needed]."

You now have physical locks that neutralize runaway accidents and a final-second filter that exposes polite lies.
Naturally, the next temptation arrives: can you hand off a big chunk of work, walk into a meeting, or head home for the night?

---

[← Previous: Chapter 3. "My Name Goes on the Incident Report"](./03_safe_first_step.md) | [Contents](./README.md) | [Next: Chapter 5. 1 A.M., Green Lights, and $47,000 Gone →](./05_overnight_brakes.md)
