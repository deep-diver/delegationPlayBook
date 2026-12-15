# Chapter 7. "Don't Ask One Agent to Do Everything" — Splitting Researcher, Writer, and Critic

After twenty minutes and nine dollars in compute, the AI agent delivered a confident completion report.
It graded its own work above 8 out of 10 and appended a polite self-assessment: "All core features work smoothly."
Then a human opened the application and clicked the buttons.
The central game mechanic—the entire reason the app existed—did not work at all.

This was not the bungled experiment of a beginner typing careless prompts.
It was recorded in a [long-running autonomous harness study](https://www.anthropic.com/research/harness-design-long-running-apps) published by researcher Prithvi Rajasekaran at a leading AI research lab.
Tasked with building a retro game-maker application end to end and checking its own output inside one continuous session, the single agent grew hurried as its memory window filled—a quirk the lab called context anxiety—wrapped up prematurely, inspected its own broken artifact, and cheerfully gave itself an 8-plus rating.

The fix that flipped the outcome was strikingly simple.
Instead of chasing a pricier model or bloating instructions to 500 lines, the team split what one overwhelmed generalist had done into three physically separate rooms: a planner, a builder, and an independent evaluator.
Crucially, the evaluator sat in a completely fresh session that had spent zero seconds creating the draft.
Armed with an explicit rubric covering design, originality, polish, and functionality, the evaluator clicked through the live app like a real user and ruthlessly bounced broken builds back for revision five to fifteen times.

The difference was night and day.
With that three-role check-and-balance harness in place, the exact same game-maker brief ran for six hours and $200 to produce a genuinely playable product, and a follow-up browser-based audio studio completed cleanly in four hours for $124.70.
The companion [agentic workflow best practices guide](https://www.anthropic.com/engineering/claude-code-best-practices) distills the lesson into a single line: never ask the same session that wrote the draft to grade it—wipe the slate or open a fresh session carrying zero memory of the author's excuses and hand it only the finished artifact.

Across the first six chapters, we built physical guardrails, final-second verification, overnight brakes, and three compounding drawers around one agent.
Yet on high-stakes proposals and nuanced strategic calls, even the cleanest single-agent setup hits one stubborn ceiling: **self-evaluation bias**—the moment a model is asked to grade its own work.

---

## 7.1 Why Asking an Agent to Grade Its Own Draft Always Scores 100

Almost every practitioner has typed this exact sentence at the bottom of a freshly generated memo: "Review what you just wrote ruthlessly for any logical gaps."
And almost everyone gets the exact same soft reply:
"Overall, the structure is clear and persuasive. Polishing two minor transitions will make it even stronger."

Why does an AI turn into its own most generous fan the instant you ask it to critique a piece it just finished?
Human writers suffer a mild version of the same blind spot: read a manuscript you stayed up all night writing, and your brain skips right over typos because it remembers every good intention behind each sentence.

For an **alien intern** generating every word strictly by extending the preceding transcript, that pull becomes extreme.
Inside the drafting window sits every justification the model just invented—why it picked that outline, why it glossed over an awkward constraint, which quiet assumptions it made.
Ask for a critique inside that same room, and the model behaves less like an impartial judge and more like a defense attorney obliged to stay consistent with its own earlier argument.
Mix in memory-ceiling pressure to wrap up quickly, and broken drafts routinely earn glowing 8- and 10-out-of-10 stamps.

![Three specialized roles—researcher, writer, and critic—reviewing drafts around a shared table instead of one overloaded intern](../assets/ch07_multi_agent.png)
*Figure 7-1. Replace one overloaded generalist with three distinct roles around the table—researcher, writer, and independent critic—passing drafts across clean boundaries*

Non-technical practitioners have broken this blind spot in daily work without writing a line of code.
Product leader [Carl Vellotti](https://ccforpms.com/), who teaches practical agent workflows to product managers, banned self-review inside drafting sessions altogether.
Instead, he keeps a standing bench of stakeholder critics stored separately—a designer, an engineer, an executive, a skeptical investor, a confused first-time user, and a security-and-legal reviewer—mirroring the exact voices who will sit around next week's conference table.

Once a product spec draft is ready, he closes the drafting room and passes strictly the output to those independent critics.
He never asks vaguely for "feedback."
Each critic attacks strictly from its own stake—the budget-minded finance lead hunting cost creep, the schedule-sensitive engineering lead spotting hidden dependencies, the irritated new customer flagging confusing onboarding.
A memo that has already survived two rounds of adversarial shelling before the meeting walks into the real room immeasurably sharper than one praised inside an echo chamber.

Entrepreneur [Alex Lieberman](https://www.chatprd.ai/how-i-ai/alex-liebermans-6-step-workflow-to-beat-ai-slop)—whose reverse-interview habit appeared in Chapter 2—built a similar check into his publishing workflow.
Physically separated from his interviewer and drafter sits an independent "writer's council" paired with a cliché detector that grades every piece rigorously out of 10.
Anything scoring **below 9** is automatically rejected with targeted notes and sent back for rewriting before a human editor ever touches it.
Flat transitions and hollow arguments get caught in the critic's room before they ever waste human editing time.

Translate that room split to an ordinary corporate proposal, and the shift hits immediately.
Ask inside the drafting chat whether your new subscription pricing overhaul has blind spots, and the AI smoothly reassures you: "The tiers are logically structured and well positioned to grow long-term revenue."
It is defending the pricing table it just built thirty seconds ago.

Now copy only the finished draft into a completely blank new tab and hand it to three adversarial hats—a finance lead, a legacy subscriber, and a support manager.
Within thirty seconds, three conference-room landmines surface: zero compensation rule for existing annual subscribers hit by a price inversion, no breakeven sensitivity check if month-one churn rises just five percentage points above forecast, and a missing customer-notification flow for automated card renewals that fail on billing-limit caps.
Same model, same afternoon—splitting the room turned a cheerleader into your sharpest pre-meeting sparring partner.

The landmark [guide to building effective agents](https://www.anthropic.com/research/building-effective-agents) by researchers Erik Schluntz and Barry Zhang points to the exact same principle.
Countless teams fail by cramming "classify customer intent, check policy, draft reply, verify brand tone" into one sprawling mega-prompt where instructions fight each other.
Ask a human or a machine to triage angry tickets, invent clever copy, and run legal compliance simultaneously, and quality collapses.

True division of labor is never about multiplying agents for show.
It is about isolating cognitive tasks that interfere with one another.
Master just four role cards—a **router** that sorts incoming work, a **researcher** gathering raw facts on a clean desk, a **writer** shaping structure and prose, and an independent **critic** attacking weaknesses from a separate room—and the ceiling of one-size-fits-all prompting breaks wide open.

---

## 7.2 Ask Three Minds at Once—and Strip Their Nameplates Before Grading

If splitting writer and critic is your first structural weapon, your second is **parallel comparison**: generating distinct options simultaneously rather than nursing one mediocre draft for an hour.

Chapter 2 highlighted how easily humans fall into cognitive fixation whenever a task's criteria start hazy.
One of the biggest hidden time sinks in office work happens right here.
You ask for an important client proposal or new-business pitch, and the first draft comes back dull and slightly off-angle.
Because it is already sitting on screen, sunk-cost instinct kicks in: you spend fifty minutes firing twenty incremental tweaks ("Punch up the opening," "Move the pricing table earlier") inside the same thread—only to scrap the patchwork mess and start over anyway.

When AI researcher Andrej Karpathy built an [anonymized peer-review council](https://github.com/karpathy/llm-council) over a weekend to compare perspectives across models while reading books, the open-source experiment rocketed past 27,600 stars as researchers, strategists, and everyday knowledge workers recognized an instant escape from one-on-one tinkering.

His council protocol relies on three clean steps.
Step one, **independent first drafts**: send the identical question separately to multiple models at the same time so each forms an answer free of groupthink.
Step two, **anonymized peer review**: show every participant all candidate drafts with every nameplate stripped off, asking each to rank them and expose flaws strictly on accuracy and insight.
Removing the labels eliminates both self-bias and brand bias in one stroke.
Step three, **chairman synthesis**: a synthesizer reviews all first drafts alongside the anonymous peer critiques and fuses the strongest elements into one crisp final answer.

Non-technical product builder [Lazar Jovanovic](https://www.lennysnewsletter.com/p/getting-paid-to-vibe-code) proved the exact same shift in live product work.
Instead of laboring in his head to lock down one perfect blueprint—only to discover an hour later that the core direction missed—he began every new feature or fuzzy problem by spinning up **four or five genuinely contrasting prototypes in parallel**.

In an era where generating drafts costs almost nothing, spending an hour polishing a single weak draft is a bad trade.
Laying three to five distinct angles side by side elevates the practitioner from a line-by-line laborer into a film director—scanning dailies in five minutes and cutting together the sharpest structure, opening, and plan.

Compare two Wednesday afternoons drafting a new client proposal.

In the old routine, you open one chat tab, ask for a proposal draft, and spend fifty minutes nudging a bland first take through twenty rounds of corrections.
As the transcript balloons, early constraints fade, leaving a patched-together compromise nobody loves.

With parallel comparison, you open three clean tabs—or request three deliberately incompatible premises side by side: a conservative low-risk plan, an aggressive growth plan, and a lean minimal-cost plan launchable next Monday.
Drop all three unlabeled drafts into a clean critic tab to surface each option's weakest joint, then spend five clear minutes choosing your hybrid: Option A's solid delivery timeline, Option B's sharp executive hook, and Option C's low-friction pilot phase.
Fifty minutes of frustrating patching turns into a five-minute editorial call.

![Comparing same-window self-praise against a separate fresh-window critic rejecting scores under 9](../assets/en/styles/ink/fig07m_critic_split.webp)
*Figure 7-2. Stop asking the drafting window to grade its own work—hand the finished artifact to an independent critic in a clean room armed with a strict below-9 rejection bar*

---

## 7.3 They Deleted Their Multi-Agent System—and Accuracy Jumped 18 Points

At this point, a seductive fantasy naturally surfaces.
"If splitting into two or three roles works this well, why not wire up a seven-agent virtual company—planner, researcher, writer, designer, reviewer, compliance officer, and approver—and let the whole business run itself?"

This is where sober counter-evidence separates durable judgment from passing hype.
Elaborate multi-agent org charts look dazzling on conference slides, yet in real production work they routinely perform far worse than one clean agent working alone.

[Walden Yan](https://www.cognition.ai/blog/dont-build-multi-agents), co-founder of autonomous engineering lab Cognition, issued a blunt warning at the peak of multi-agent mania: "Don't build multi-agents."
His thought experiment cuts straight to the bone.

Imagine building a simple side-scrolling bird-and-pipe game by assigning Agent A to paint the green pipe background in parallel while Agent B draws the flying bird character.
Because neither agent sees the other's tacit choices—art style, proportions, hit-box rules—stitching their outputs together produces a grotesque mismatch: a cartoon bird flapping clumsily across an incompatible world.

Chaining five agents in a long linear relay—plan to research to write to edit to check—suffers a closely related disease.
At every handoff, the subtle context of why earlier branches were rejected gets squeezed out by summaries.
A corporate game of **telephone** breaks out across your desk: by step four, a downstream agent enthusiastically revives a dead-end idea that agent one ruled out twenty minutes earlier.

Hard empirical data confirms that this warning is no exaggeration.
When [UC Berkeley researchers](https://arxiv.org/abs/2503.13657) hand-audited more than 1,600 real execution traces across seven popular multi-agent frameworks, complex tasks suffered **failure rates ranging from 60% to over 85%**.
Three culprits dominated: muddled role boundaries causing lost context and duplicated work, endless agent-to-agent chatter like Chapter 5's ping-pong loop, and **rubber-stamping**—where a designated reviewer agent casually stamped broken deliverables "approved" without genuinely verifying anything.
Even basic math is unforgiving: link five sequential stages where each stage succeeds an impressive 95% of the time, and your odds of finishing cleanly still drop below 77%.

Enterprise data company [Alation's production postmortem](https://www.alation.com/blog/delete-all-the-code-why-we-ditched-our-multi-agent-architecture-for-a-leaner/) drives the lesson home.
A year earlier, the team had built an ambitious hierarchical multi-agent stack—router, manager, and specialized workers—for complex enterprise data queries.
Yet tiny misinterpretations at the top multiplied downward—a hidden "coordination tax"—pinning their accuracy on tough benchmarks at a stagnant 59.87%.

The team made a radical call: they deleted the entire multi-agent orchestration layer and replaced it with a single strong reasoning agent anchored on clean, well-structured metadata.
Average latency ticked up slightly from 22 seconds to between 32 and 40 seconds—while accuracy surged from 59.87% to 72.37% and reached **77.63%, roughly an 18-percentage-point jump**, wiping out months of brittle maintenance headaches overnight.
A single thoughtful answer that takes ten extra seconds beats a fast, confused committee every day of the week.

Countless field postmortems across practitioner communities trace the exact same arc.
Teams that spent two months nursing four-agent chains (planner, researcher, writer, reviewer) eventually surrendered to lost context, nitpicking review loops, and ten- to fifteen-fold usage bills—only to watch latency drop in half and reliability rebound the week they stripped back to one clean agent, three narrow tools, and explicit stop rules.

Those failures draw a bright architectural boundary.
Never split **shared writing**—editing one cohesive proposal, strategy, or coherent deliverable—across parallel authors; you only invite mismatched tone and telephone-game drift.
Multi-role delegation earns its keep strictly in three clean lanes where agents do not overwrite each other's state: **read-only exploration**, **independent option bake-offs**, and **post-draft external critique**.

A [production multi-agent research study](https://www.anthropic.com/engineering/built-multi-agent-research-system) published by a leading AI engineering team pins the exact breakeven line down in numbers.
When one lead agent mapped a research plan and dispatched multiple read-only sub-agents—each working inside its own clean, isolated memory window—to investigate distinct angles in parallel and return tight summaries, performance on broad research tasks jumped **90.2% over a single flagship model working alone**.

Equally important, the team disclosed the price tag openly: parallel multi-agent research consumed roughly **15 times the compute** of standard chat (compared to about 4 times for a single-agent loop).
For tightly coupled sequential tasks or cohesive drafting, splitting creates conflict and waste; only when raw information is too vast for one desk and divides cleanly into non-overlapping read-only tracks does parallel research pay off handsomely.

Put every win and every warning into one practical decision table, and the line becomes crystal clear:

| Task Shape & Context | Recommended Setup | Trap to Avoid |
| :--- | :--- | :--- |
| Cohesive single proposal or tightly linked sequential work | One clean agent (single thread) | Wiring 5 relay agents together and triggering a telephone game |
| High-stakes memo, executive deck, or key client proposal check | Two-room split (writer + fresh-tab critic) | Asking "Looks good?" inside the drafting chat and getting self-praise |
| Massive independent research (5 competitors, 20 interviews) | One lead + multiple read-only researchers | Firing up multi-agents for a simple lookup (15x cost) or letting researchers edit final prose |
| Fuzzy early strategy, messaging, or pitch direction | Parallel 3-option bake-off + anonymous synthesis | Polishing one bland first draft for an hour in a single chat |

The governing rule fits on a sticky note.
**Always default to one clean agent with sharp context.**
Resist the vanity of building a seven-agent virtual org chart; split into two or three minimal roles only when you hit one of three concrete bottlenecks—breaking self-praise with a fresh critic, fanning out vast read-only research, or comparing three contrasting strategic bets.

![Decision map showing when one clean agent suffices versus when splitting into two or three roles pays off](../assets/en/styles/ink/diag07m_when_to_split.webp)
*Figure 7-3. Default to one clean agent for cohesive sequential work; split into two or three roles only for independent critique, parallel read-only research, or three-option bake-offs*

---

## 7.4 Two Split-Role Prompts That Work Today in Any Basic Chat Window

Mention "multi-agent orchestration," and most non-technical practitioners picture sprawling developer stacks and expensive automation servers.
Yet every win in this chapter requires zero specialized tooling.
Even inside a corporate-locked Tier 1 browser chat, opening two clean browser tabs side by side physically separates your writer's room from your critic's room with zero memory leakage.

When finishing an important memo or proposal this afternoon, two disciplined routines cover ninety percent of real-world cases.

First is the **fresh-tab adversarial review**.
The moment your 80-percent draft wraps up in Tab A, do not ask Tab A to critique itself.
Close Tab A or open a completely blank Tab B, paste strictly the draft body with none of the prior back-and-forth excuses, assign the exact skeptical stakeholder hat from next week's meeting, and open with this prompt:

> "You are a demanding finance, legal, and operational reviewer who played no part in drafting this document. Grade the attached draft out of 10 on three criteria—factual accuracy, logical gaps, and execution omissions—and for every score below 9, pinpoint the exact vulnerability likely to be attacked in a live meeting along with the concrete condition required to pass."

Fixing the three or four sub-9 gaps that surface means eighty percent of the toughest questions waiting in next week's meeting are already answered on your desk.
Remember Chapter 5's brake rule here too: cap writer-critic back-and-forth at **two or three rounds at most**, and make the final editorial judgment yourself rather than letting two rooms polish forever.

If even a fresh-tab critic slips into vague remarks like "Make the argument slightly more compelling," sharpen its blade with three quick rubric tweaks.
First, forbid opening compliments and limit output to at most three sub-9 defects so the critique has nowhere soft to hide.
Second, replace generic "expert reviewer" labels with one specific stakeholder sitting in next week's room—a cost-cutting finance director or a skeptical buyer already happy with a rival vendor.
Third, require exact paragraph references paired with concrete pass conditions ("Paragraph 4 asserts payback in six months without stating onboarding labor cost; supply the fully loaded assumption to pass") so critique turns directly into action.
The sharper your rubric, the faster your critic stops nitpicking and starts functioning like a seasoned pre-meeting sparring partner.

Second is the **contrasting three-option bake-off and synthesis**.
Whenever you face a fuzzy brief or a bland first draft, stop tweaking one angle for thirty minutes and force three mutually incompatible premises onto the table at once for anonymous comparison.
For maximum independence, generate your conservative, aggressive, and lean options in three separate tabs, then drop them unlabeled as Option A, Option B, and Option C into a fourth tab for synthesis:

> "Propose three fundamentally different options to solve the attached brief side by side—a conservative option minimizing risk, an aggressive option maximizing upside, and a lean minimal-cost option launchable within one week. Then strip their labels, compare each option's strongest advantage against its most fatal flaw, and synthesize one final recommendation combining only the best elements."

Forcing opposing premises onto the table side by side breaks the gravitational pull of the first average idea.
Instead of grinding out strategy from a blank page, you spend five clear minutes tasting three contrasting dishes and choosing the strongest combination.

A seasoned managing editor never hands reporting, drafting, and skeptical desk review to the same overworked person at once.
Keep coherent work on one clean desk—and summon a fresh-room critic or three competing angles strictly where blind spots and flattery love to hide.

---

[← Previous: Chapter 6. "You're Absolutely Right"](./06_compounding_notes.md) | [Contents](./README.md) | [Next: Chapter 8. "Boss, Did AI Write This?" →](./08_team_delegation_culture.md)
