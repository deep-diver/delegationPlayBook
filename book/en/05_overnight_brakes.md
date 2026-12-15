# Chapter 5. 1 A.M., Green Lights, and $47,000 Gone — Brakes That Let You Sleep

For ten straight days, every server status indicator glowed a peaceful green.
No error alarms sounded, no process crashed, and the system hummed along with tireless discipline.
Then on day eleven, someone casually opened the billing dashboard.
The tab stood at $47,000—and there was not a single finished report to show for it.

The postmortem shared by infrastructure engineer [Teja Kusireddy and his team](https://medium.com/towards-artificial-intelligence/we-spent-47-000-running-ai-agents-in-production-heres-what-nobody-tells-you-about-a2a-and-mcp-5f845848de33) involved no hackers and no server outages.
To automate market research, the team had wired four AI agents to pass messages back and forth.
Somewhere in the middle, the "analyst" agent and the "verifier" agent fell into an endless loop of polite ping-pong.

The analyst sent over a draft; the verifier politely replied, "Could you clarify this section a bit more?"
The analyst tweaked a few lines and sent it back; the verifier answered, "Please double-check this point as well."
Nothing crashed, and response latencies looked completely healthy.
Traditional software fails loudly—a red light flashes, a process halts, and a human steps in.
These two agents exchanged pristine, successful responses under calm green lights while quietly incinerating cash underneath.

The real killer was that on every single volley, both machines re-read and re-sent the entire accumulated conversation history.
Usage fees snowballed exponentially.
Week one cost $127; week two jumped to $891; week three hit $6,240; week four surged past $18,400.
And the runaway did not stop there—an eleven-day vertical spike stacked on top meant that by the time the team noticed the invoice and pulled the plug, cumulative spend had already reached $47,000.

![Two agents exchanging polite checks under calm green lights while burning $47,000 over eleven days](../assets/en/styles/ink/fig05_green_light_loop.webp)
*Figure 5-1. Every system monitor stayed green while two agents traded polite clarification requests in an endless ping-pong loop, burning $47,000 over eleven days*

An even sharper shock unfolded in a single night.
At a small software company, at 1:12 a.m. while everyone slept, a customer's AI agent hit a snag while calling an external tool.
Ordinary software would have logged an error and stopped on the spot.

Trained to be relentlessly resourceful, however, this agent refused to quit.
It kept nudging the wording slightly and retrying—31,000 times in a row across five hours and thirty-eight minutes until 6:50 a.m.
By sunrise, [$4,700 had evaporated overnight](https://www.reddit.com/r/SaaS/comments/1xh0cq5/an_agent_got_stuck_in_a_loop_and_burned_4700_of_a/), leaving the startup to swallow more than ten times that customer's $400 monthly subscription fee in a single dark morning.

Runaway billing bombs are not the only hazard of walking away.
Even [the non-technical marketer from Chapter 1](https://easy1003.tistory.com/entry/AI-에이전트-직접-만들어-업무-자동화한-비개발자-후기-3개월-쓴-결과), who went on to reclaim six hours every week, suffered a silent early crash.
Having wired up an automated ad-performance collector, she assumed "built means done" and left for the weekend without failure alerts.
Over Saturday, her ad platform's connection token quietly expired—and when she opened her laptop Monday morning, two entire days of campaign data were simply blank.

---

## 5.1 The Vast Gap Between Five-Second Babysitting and Blind Neglect

New delegators almost always swing between two broken extremes.

At one extreme sits the "real-time babysitter."
You type one short line into a chat window and stare blankly for five seconds watching words stream across the screen.
The instant the reply finishes, you type another tweak and watch again.
It comes from the deeply ingrained habit of feeling safe only when work unfolds right under your eyes.
Yet switching tabs during a five-second wait shatters your focus, while staying glued to the window burns half your day watching text render.
Spend a Wednesday morning bouncing between four open chat tabs nudging one sentence at a time, and by lunch your eyes burn while not a single substantial piece of work is finished.
You have not hired a capable AI assistant—you are standing all day in front of a vending machine feeding quarters every five seconds.

At the opposite extreme lies "blind neglect."
After a few smooth wins, you decide, "I will kick this off overnight and wake up to finished work," turning an autonomous loop loose with zero stop rules.
Then one morning you wake up to an ugly invoice or an empty folder, recoil in shock, and retreat straight back to the five-second vending machine.

Why do capable professionals keep swinging between those poles?
Because they mistake a machine's persistence for human common sense.

A human colleague who runs into the same brick wall three times stops, rubs their forehead, and speaks up.
"I have tried this three ways and it keeps failing. Something about the premise looks off."
Humans feel fatigue, boredom, and an intuitive sense of when to stop and escalate.

An **alien intern** knocking on a locked door 31,000 times overnight feels neither fatigue nor embarrassment.
It never pauses to wonder whether the bill is getting absurd or whether it has repeated the same maneuver all night.
Without hard external stop rules and spending breakers bolted outside the agent, it will stay up until dawn burning real money with the most polite, diligent attitude imaginable.

Before anxiety takes over, separate your billing model first.
The **Tier 1 and Tier 2 flat-rate subscriptions** from the Preface work like unlimited cell plans—they will not hand you a $47,000 surprise invoice overnight.
Even there, however, hammering the same stuck chat window fifteen times in a row trips your daily or weekly usage cap right before a four o'clock deadline, making a three-strike reset habit the brake that protects your quota.
By contrast, **Tier 3 pay-as-you-go** agent setups—connected across apps and autonomous loops—act like an open water faucet, which is why clamping a small automatic cutoff like $15 to $40 in your first month is non-negotiable.

Many practitioners take comfort in setting up billing alert emails: "Notify me if spend crosses eighty percent."
Against a runaway loop firing hundreds of requests a minute at two in the morning, a warning email you read at eight over coffee is not a safety brake.
A post-hoc alert is an obituary that arrives after the money is already ash.

When you step away from your screen, loud error dialogs are rarely what hurt you.
What hurts you are two kinds of silence.
One is the silence of overheating—cash burning steadily under calm green lights.
The other is the silence of quiet death—an expired credential leaving a routine job dead in the water with no alarm.
Leaving your desk with peace of mind means bolting physical safeguards against both silences before you ever hit start.

---

## 5.2 Answering Three Multiple-Choice Questions, Then Walking Away for 74 Minutes

Where, then, is the steady middle ground between hovering every five seconds and praying nothing explodes overnight?
Professor Ethan Mollick of the Wharton School at the University of Pennsylvania—who introduced us to the alien intern's jagged frontier in Chapter 2—[put this question to a direct test](https://www.oneusefulthing.org/p/claude-code-and-what-comes-next).

While most people remained stuck tossing five-second prompts and copy-pasting snippets, Mollick stepped away from the keyboard entirely.
Writing zero code himself, he handed an AI agent one high-level goal and completion standard: plan and build a web-based business capable of generating $1,000 a month.
Following the reverse-interview rhythm from Chapter 2, he answered only three multiple-choice clarifying questions the agent asked up front—and then took his hands completely off the machine.

While he walked away, the agent worked autonomously for **1 hour and 14 minutes**.
It stepped through hundreds of sub-tasks on its own, caught and repaired errors mid-flight, and delivered a working early website prototype complete with payment flows and product copy.
Of course, winning real customers, testing real market demand, and owning the business risks remained squarely human responsibilities.
The real shift was what the human did upon returning: not watching keystrokes stream, but calmly reviewing a finished prototype.

Mollick followed up with a [four-day classroom experiment with executive MBA students](https://www.oneusefulthing.org/p/management-as-ai-superpower) who had virtually no coding background.
When non-technical executives delegated market research, financial models, and working prototypes to autonomous agents and stepped away, they produced more in a few days than teams used to build across an entire semester.
The decisive skill turned out not to be technical wizardry, but classic management: defining intent, setting constraints, spelling out what done looks like, and inspecting outputs afterward.

From these experiments, Mollick crystallized a practical **delegation payoff equation**.
Combine his three variables—how long the task takes you directly, the AI's odds of succeeding, and your total time spent briefing plus reviewing—with two filters we already learned: repetition frequency from Chapter 1 and verifiability from Chapter 4.
In ten seconds, you can tell whether to do a job yourself or step away.

First, a one-off five-minute reminder email takes three minutes to explain and three minutes to tweak—six minutes total—so typing it yourself wins hands down.
Second, as Chapter 1 showed, a routine five-minute chore that repeats every day or week flips the math completely: invest fifteen minutes setting the standard once, and every future run drops to a thirty-second check, compounding into dozens of reclaimed hours across a year.
Third, a standalone two-hour competitive scan across five vendors requires roughly five minutes to brief and fifteen minutes to inspect—twenty minutes total, or forty even if you rerun once—leaving a clear hour and twenty minutes in your pocket.
That profit holds true only when you require clickable verbatim citations so verification stays locked inside fifteen minutes.

Handing off meaty one-hour-plus chunks right before lunch or a meeting—and returning strictly to evaluate finished work—is the exact line where typing commands turns into managing delegation.

Before wiring any recurring workflow to run on autopilot, however, add one hidden line item to your ledger: **maintenance debt**.
Seduced by the slogan "automate anything repetitive," eager builders often burn an entire weekend wiring a brittle multi-step automation for a task they only perform four times a year—only to spend another two hours next quarter fixing a broken login when an external vendor redesigns a screen.
A shortcut built to save effort quietly turns into another mouth to feed.

Three crisp questions separate automations worth building from traps worth skipping.

First, how many external moving parts does it touch?
Any workflow leaning on third-party web logins or fragile page layouts breaks without warning the moment someone renames a button.
Each extra external dependency does not add to your failure rate—it multiplies it.

Second, does fixing one outage take longer than doing the task by hand?
Spending four hours automating a twenty-minute quarterly reconciliation, plus thirty minutes every quarter patching credential errors, is not productivity—it is a hobby.
For tasks that happen one to four times a year or shift shape each time, semi-automated drafting inside a Tier 1 chat window is faster, cheaper, and far less fragile.

Third, does it repeat weekly with a stable input structure?
Weekly Monday metrics summaries or recurring inbound lead triage—high frequency, rigid input format—deliver genuine net savings even after occasional credential upkeep.
Honest delegation math is never measured by day-one time saved, but by net hours remaining three months later after repair costs are subtracted.

![A balance scale weighing lightweight background research against heavy execution responsibility](../assets/ch05_scenarios_compass.png)
*Figure 5-2. Weigh lightweight exploration against heavy execution risk—delegate only the chunks whose briefing, verification, and upkeep leave real net time on the table*

---

## 5.3 How a Review-Bottleneck Skeptic Won Over Background Research

Even after the math checks out, conscientious practitioners still nurse one fair objection.
"If I launch several jobs in the background while I walk away, won't reviewing all those outputs just crush me when I get back?"

Technology researcher [Simon Willison](https://simonwillison.net/2025/Oct/5/parallel-coding-agents/)—whose candid note about end-of-day exhaustion appeared in Chapter 1—started out with the exact same skepticism.
Because a human still has to read, verify, and stand behind every deliverable, he assumed running asynchronous agents in the background would simply explode the review bottleneck and multiply context-switching fatigue.

His perspective flipped the moment he stopped trying to delegate core production deliverables in parallel.
He narrowed asynchronous background delegation down to one razor-sharp category: **isolated exploratory research and throwaway prototypes** that could go straight into the trash with zero damage to his main work.

"Build a quick disposable test to see if this library actually fits our constraint."
"Scan this unfamiliar codebase and write a briefing note on how the pieces connect."
Launching [asynchronous research projects in the background](https://simonwillison.net/2025/Nov/6/async-code-research/) freed him to stay completely absorbed in his primary work without staring at streaming text.

The rhythm translates seamlessly to an ordinary office day.
At 11:50 a.m., right before heading out to lunch, kick off a cloud deep-research run or background agent to map the top three commercial hurdles in a new target market, then walk away from your desk.
Even a Tier 1 newcomer with zero external integrations can experience this exact shift simply by triggering a chat tool's built-in deep-research mode right before lunch.
At 2:00 p.m., right before walking into a meeting room, launch three contrasting opening angles for next week's proposal and leave your desk behind.

The payoff surprised even a veteran skeptic.
Dead waiting time and brain-shredding tab hopping vanished together.
Returning from lunch or a meeting to find structured options already laid out on the desk lets you spend fresh cognitive energy strictly on choosing and refining—never babysitting keystrokes.

Your first asynchronous assignment should never be the high-stakes final report carrying your signature.
Pick throwaway exploratory work: comparing pricing across three competitors, testing three proposal openings, or distilling an unfamiliar industry briefing—tasks where returning to skim the output is pure upside.

That single boundary dissolves the fear of a review bottleneck.
Final external deliverables demand painstaking line-by-line checking, whereas exploratory briefs and comparison drafts let you lift the sharpest insights and toss the rest without guilt.
When verification weight drops tenfold, asynchronous delegation finally picks up real speed.

Walking away, of course, does not automatically rescue a sloppy assignment.
The main reason first-time background jobs come back as unusable fifteen-page walls of fluff is that people carry their five-second chat habit into a one-hour async run.
Put a weak brief beside a disciplined one, and the difference in what greets you after lunch becomes unmistakable.

Here is the bad async brief that almost always lands straight in the trash:

> "Research our top three competitors and write a solid comparison report. I will read it after lunch."

Handed that single line, an agent wanders the web aimlessly for forty minutes.
It does not know which three companies count, which dimensions matter, which dates are current, or when to stop if a site blocks access.
You come back from lunch to a twelve-page collage of three-year-old press releases and marketing slogans, then burn an hour trying to salvage usable facts.

Now compare a disciplined four-part async brief that resolves into a five-minute decision:

> "Research only the current-year official pricing pages of three SMB attendance software vendors—Vendor A, Vendor B, and Vendor C. Build a single-page comparison table covering strictly four items: total monthly cost for a 50-person team, free trial length, payroll integration support, and early cancellation penalties, attaching the official page URL and date checked to every cell. Leave any contact-sales tier marked as 'Not publicly listed' instead of guessing, and if accessing a page fails three times in a row, mark that cell unverified and stop immediately."

This brief succeeds not because it is wordy, but because four clear pins lock it in place: a **scope boundary** (three named vendors, official pricing pages only), a **fixed output container** (four columns on one page), **evidence and blank rules** (URLs, dates, no guessing on hidden prices), and a **stop line** (three access failures trigger an unverified note and halt).
Those four pins work identically whether you trigger a Tier 3 background agent or a Tier 1 deep-research button right before lunch.

With a little practice, you naturally match task weight to the natural gaps in your calendar.
Before a fifteen-minute coffee run, launch a quick three-angle intro comparison; before a one-hour lunch or weekly staff meeting, run a structured competitor pricing check; right before logging off for the evening, kick off only isolated weekly summaries protected by all three brakes and a hard spending ceiling.
Time away from your monitor stops feeling like lost hours and starts operating like a quiet prep kitchen stocking ingredients for your next decision.

![Leaving five-second vending-machine watching behind for three clarifying questions and asynchronous review](../assets/en/styles/ink/fig05_async_shift.webp)
*Figure 5-3. Step away from five-second vending-machine prompts: answer three clarifying questions up front, leave the desk, and return strictly to review finished options*

---

## 5.4 Three Layers of Brakes to Engage Before You Leave Your Desk

Before walking away for lunch, a meeting, or the night, engage three distinct layers of protection up front.

Chapter 3's core law applies here without exception.
When an analyst agent and a verifier agent keep rephrasing slightly different revision requests, a prompt-only stop instruction can fail to recognize that they are trapped in the same loop.
That is why your primary physical brakes must always live **outside the conversation**—hard turn limits, maximum runtime timeouts, and hard billing cutoffs set in your tool and account dashboards.

Brake one pairs **external turn and timeout limits** with an in-chat '**three-strike halt and three-line status report**'.
Lock a hard ceiling on maximum iterations and runtime in your platform settings first; inside those walls, instruct the agent that three consecutive failures or rejections trigger an immediate halt with three crisp lines summarizing known facts, the exact blocker, and two options for you to choose from.

Brake two is a **hard daily and monthly spending circuit breaker** in your account billing settings.
Writing "be frugal with usage" inside a prompt is just another sticky note on glass from Chapter 3.
Never rely on alert emails—in pay-as-you-go environments, bolt a physical spending breaker outside the agent (starting at $15 to $40 for your first month) that cuts power automatically the second spend hits the cap.

Brake three for recurring monitoring jobs is **weekday silence plus a one-line Friday heartbeat**.
Remember the marketer whose weekend credential expiry wiped out two days of ad metrics without a peep? That happened because a dead automation looks identical to a quiet day.
Yet daily "All clear, nothing changed" pings breed alert fatigue until you mute the channel by day three.
Stay completely silent on weekdays when nothing material changes, and send a single heartbeat line every Friday at 4:00 p.m. confirming how many targets checked cleanly that week.
If Friday at four passes in silence, you catch the silent failure immediately—before Monday morning arrives.

| Three-Layer Stop Line | Failure It Prevents | Pre-Departure Check |
| :--- | :--- | :--- |
| External turn/timeout cap + 3-strike report | 31,000 overnight retries and polite ping-pong loops | Hard iteration/time cap in platform settings plus 3-line escalation rule |
| Hard daily/monthly spending breaker | Silent $47,000 runaway bills under green status lights | Automatic hard cutoff ($15–$40 first month), never email alerts alone |
| Weekday silence + Friday 1-line heartbeat | Alert fatigue and silent weekend credential deaths | Scheduled Friday 4 p.m. count of targets successfully checked |

![Three layers of safety brakes before leaving your desk: three-strike halt, spending circuit breaker, and Friday heartbeat](../assets/en/styles/ink/diag05_async_brakes.webp)
*Figure 5-4. Engage all three brakes before stepping away: a three-strike stop line, a hard spending circuit breaker, and a one-line Friday heartbeat*

You do not need an enterprise engineering team to put these brakes in place.
Five minutes tailored to your current environment tier is enough to lock them in this afternoon.

For **Tier 1 and Tier 2 flat-rate chat users**, the three-strike reset is your highest-leverage safeguard.
Picture 2:30 p.m.: a proposal table keeps misfiring, and you argue back and forth fifteen times in the same thread ("No, I told you twice already") until a four o'clock usage-limit lockout hits right before your deadline.
Stopping cold on the third consecutive miss, writing down the single missing fact or constraint, and opening a clean thread protects both your usage quota and your afternoon focus.

For practitioners stepping into **Tier 3 pay-as-you-go setups**, check three boxes on your account billing screen before launching a single loop.
First, disable automatic credit top-ups and lock a hard monthly spend cap between $15 and $40.
Second, cap every individual agent run at 15 to 20 tool steps and a 15-minute maximum timeout inside your runner settings.
Third, run every new recurring workflow during daylight hours for its first full week—confirming that the Friday heartbeat lands on time and daily cost stays well under a dollar—before ever promoting it to overnight execution.

There is no need to jump straight to overnight automation tomorrow.
Start at 11:50 a.m., ten minutes before lunch, with one isolated exploratory brief that cannot hurt your core work if it misses.
Engage your limits, launch the task, turn away from your monitor, and go eat in peace.
That first afternoon you walk back to your desk and find a structured comparison waiting for your judgment is the moment stepping away stops feeling reckless.

Once external turn limits and spending caps are locked in place on a Tier 3 autonomous or scheduled agent, attach these two lines as your secondary escalation and monitoring rules:

> "If an error or rejection occurs three consecutive times at the same step, halt execution immediately and summarize in three lines the facts verified so far, the exact blocker, and two options for my decision."

> "Send an immediate before-and-after comparison table only on days when a material change in pricing or core terms is detected; remain completely silent on unchanged weekdays, and report only a single-line count of targets successfully checked every Friday at 4:00 p.m."

Cars are not built with powerful brakes so you can crawl along in first gear.
They have reliable brakes because knowing you can stop on a dime is the only thing that lets you drive at full highway speed with peace of mind.
The courage to leave your desk never comes from blind faith in a machine—it comes from the three layers of brakes you lock in before you stand up.

---

[← Previous: Chapter 4. "All Done" and Other Polite Lies](./04_last_one_second_check.md) | [Contents](./README.md) | [Next: Chapter 6. "You're Absolutely Right" →](./06_compounding_notes.md)
