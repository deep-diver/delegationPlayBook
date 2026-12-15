# Chapter 2. "Just Clean This Up for Me" — Briefing a Literal-Minded Alien Intern

Ask a modern AI for a fourteen-line classical sonnet in strict meter, and within three seconds a verse worthy of a literary prize appears on screen.
Impressed, an experiment participant follows up with an order that sounds infinitely easier:
"Now write a short note made up of *exactly* fifty words."

Suddenly the literary prodigy stumbles, handing back forty-three words, then sixty-two, failing repeatedly at finger-counting a third-grader could pass on the first try.
Watching a machine master classical prosody while tripping over elementary arithmetic leaves countless professionals bewildered about what they can actually trust it to do.

![A Literal-Minded Alien Intern Who Cannot Read the Room](../assets/ch01_literal_agent.png)
*Figure 2-1. Unlike a human coworker who glances at dark clouds and grabs an umbrella, an alien intern fills unspoken blanks at random and trips over simple word counts.*

---

## 2.1 An Alien Intern Along a Jagged Frontier

Wharton professor Ethan Mollick, together with researchers from Harvard and MIT, ran a landmark field study with [758 practicing consultants at Boston Consulting Group](https://www.oneusefulthing.org/p/centaurs-and-cyborgs-on-the-jagged)—roughly seven percent of the firm's global consulting workforce.
They handed elite practitioners realistic business assignments, gave them access to generative AI, and opened the gradebook.

The results split sharply down the middle.
On assignments inside the boundary of what AI handles well—brainstorming concepts and drafting structured prose—consultants finished **25.1% faster**, and independent judges scored their work **40% higher** in quality.

The shock arrived on the very next assignment.
To find the right strategic answer, participants had to cross-examine subtle numbers tucked inside quantitative tables against unspoken nuances buried in client interview notes.
Charmed by the machine's fluent, authoritative prose on the earlier task, many consultants assumed it would nail this problem too and submitted its confident conclusion without checking the underlying math.
As the researchers put it, they fell asleep at the wheel.

When the papers were graded, elite consultants leaning on AI scored **19 percentage points worse** than colleagues who used no AI at all and solved the puzzle strictly with their own heads.
The top performers in the entire study were those who worked like mythical centaurs—drawing a razor-sharp line between human work and machine work.
They let the machine generate options and rough summaries, while keeping numerical cross-checks and final subtext interpretation firmly under human eyes.

Why do smart, experienced people get burned by this trap so often?
Because we measure AI with the same ruler we use for junior human hires.
In the human world, if a new analyst drafts an eloquent strategy memo, you can safely assume they can also count to fifty and sense tension in a conference room.

A system that stitches together the next statistically likely word fragment operates on an entirely alien map of competence.
Because it does not plan a paragraph by counting words on its fingers—instead laying down one plausible token after another—it often does not know how many words it has written until it places the final period.

Ethan Mollick named this uneven boundary the '**jagged frontier**' and compared AI to an '**alien intern**': wildly well-read, lightning-fast with its hands, completely devoid of social intuition, and utterly shameless about inventing facts whenever it is unsure.
When Mollick [fed 140 of his own books and essays into an AI to draft a talk](https://www.oneusefulthing.org/p/on-working-with-wizards), he admired the structure—and still personally verified every single cited neurosurgery licensing exam score against the original paper.

![The Jagged Frontier of AI Capability](../assets/en/styles/ink/fig02_jagged_frontier.webp)
*Figure 2-2. Composing classical verse in three seconds while plunging off a cliff right next door on a fifty-word count: the jagged frontier of machine capability.*

The single worst instruction we routinely toss at this alien intern is: "Read this file and just clean it up nicely."
Leave background context blank with a human intern and they will at least hesitate by your desk to ask a question; an alien intern almost never asks first.

There is a structural reason baked into how these models were raised.
During training, human raters consistently awarded higher scores to systems that produced immediate, fluent, complete-looking answers on the first turn rather than pausing to say, "Hold on—before I write this, I need to know who is reading it and what decision is on the table."
From the machine's perspective, silently plastering over your missing context with the safest statistical average on the internet was a winning survival strategy.

Strip local context out of a short prompt in the real office, and the output derails in predictable ways.
Think about summarizing customer discovery interviews.
Ask an agent vaguely to "read this transcript and pull out new feature ideas customers want," and the alien intern dutifully elevates a polite parting pleasantry—"Sure, having something like that someday would be neat"—into a headline product requirement.
It has no way of knowing you wanted hard evidence of past pain where the customer actually lost money or hours over the last ninety days, not hypothetical flattery at the end of a call.

The exact same betrayal happens when you ask for an executive memo explaining a two-week project slip.
Prompt "Write a clean summary for leadership on why our launch slipped two weeks," and the machine hands back a three-page defensive apology chronicling how hard everyone worked.
Nobody told it that the vice president opening that memo hates excuses and wants a three-line trade-off choice: cut two secondary features to ship on Friday, or hold the full scope and move the date by fourteen days.

Yet what happens if a busy practitioner resolves to fix this by opening a blank document titled *My Personal Work Philosophy and Writing Manual*?
Nine times out of ten, they abandon the file before line ten.
Translating decades of tacit instinct into abstract rules on a blank page is agonizing even for professional writers.

Fortunately, transferring the standards inside your head without agonizing over a blank manual lies in the exact opposite direction.

---

## 2.2 "Don't Write Yet — Interview Me First"

Media founder and marketer [Alex Lieberman](https://www.chatprd.ai/how-i-ai/alex-liebermans-6-step-workflow-to-beat-ai-slop) hit the same wall of mediocrity whenever he used AI for writing.
Opening a chat window and asking for a professional social post on that week's topic reliably produced hollow internet averages stripped of lived experience.

When rewriting those drafts started taking longer than writing from scratch, he flipped the conversational order upside down.
He banned the machine from writing a draft up front.

Instead, he cast the AI as a panel of five relentless investigative reporters and ordered it to **interview him first**—probing until real stories, scars, and contrarian opinions came out.
Immediately, sharp questions started coming across the screen one by one:

"When frontline practitioners push back against your claim, what is their strongest counterargument?"
"What was the exact moment—losing money or botching a project—that taught you this lesson the hard way?"
"Which piece of conventional wisdom in your industry turned out to be dead wrong once you tested it yourself?"

He answered casually, as if chatting with a colleague over coffee, and told the machine to build the draft strictly from that interview transcript.
Finally, he assigned an unforgiving editorial board and a machine-cliché detector to shave off canned transitions until the piece cleared nine out of ten.
Overnight, the generic internet sludge vanished, replaced by writing that carried his unmistakable voice and point of view.

The workflow shared by technologist [Harper Reed](https://harper.blog/2025/02/16/my-llm-codegen-workflow-atm/)—which drew [more than 500 practitioner responses](https://news.ycombinator.com/item?id=43093259) on an industry forum—rests on the exact same inversion.
Tossing a half-formed idea into a prompt in one sentence guarantees a miss because hidden assumptions get guessed wrong.
Reed stopped asking for instant builds and instead instructed the machine to **ask him one question at a time** until a watertight specification stood on the page.

Product managers and non-technical office workers who tried this reported an unexpected side effect.
Beyond getting vastly better output from the machine, answering one pointed question at a time exposed the blind spots and fuzzy assumptions hiding inside *their own* heads.

Toss out "Draft a customer satisfaction survey," and a normal session dumps twenty generic questions on your lap; flip it into interview mode, and the machine stops to ask:

"Is the real goal of this survey diagnosing recent churn, or collecting quotable testimonials for sales?"
"Does the respondent need to finish in sixty seconds flat, or are you offering an incentive for a five-minute deep dive?"
"If someone leaves an angry score, does your team actually have the bandwidth this week to call them back individually?"

Two minutes spent answering three questions sharpens a foggy errand into a surgical brief.

Placing the two approaches side by side on a real business problem makes it obvious why one-line prompts disappoint.
Suppose an operations manager at a business billing platform needs a plan to stop newly signed corporate accounts from churning during their first thirty days.

First, look at **the failing one-line prompt**.
The manager types: "Draft an onboarding improvement plan so new paid business clients don't churn in their first month."
Three seconds later, a numbered four-step playbook appears:
Step 1, send an automated welcome email; Step 2, record a feature tutorial video; Step 3, issue a first-month discount coupon; Step 4, assign a dedicated one-on-one onboarding specialist.
It looks tidy and is completely useless.
Welcome emails already go out automatically, corporate cardholders could not care less about a twenty-dollar coupon, and the team has zero budget to hire dedicated specialists for every account.

Now watch **a four-turn reverse interview** on the exact same task.
The manager enters the same goal plus one sentence: "Do not draft the plan yet—ask me the four most decisive questions that will determine whether this plan succeeds, one question at a time."
The machine pauses and conducts a brisk four-question exchange, which the manager answers like quick chat messages.

Turn one pins down the exact bottleneck.
When the machine asks, "At which specific screen or step during the first thirty days do new accounts actually stall?", the manager replies: "Seven out of ten stall within seventy-two hours of payment, right on the screen where they first import their existing company ledger."

Turn two uncovers the real human hesitation.
When the machine asks, "Are they stalling because of technical errors, or because they hesitate to upload internal records?", the manager answers: "Both—finance leads worry whether uploading raw revenue ledgers to an outside service is secure, and reformatting their old columns into our template feels tedious."

Turn three draws the hard resource fence.
When the machine asks, "Can engineering build new product features this month, and how many minutes can operations realistically spend per client?", the boundary is clear: "Zero engineering bandwidth this month; operations can spare at most one fifteen-minute screen-share per account."

Turn four locks onto a single scoreboard number.
When the machine asks, "Which metric thirty days from now proves this worked?", the target snaps into place: "Lifting first-ledger connection within three days of sign-up from 30% today to 60%."

That entire four-turn exchange takes three minutes.
And the draft that follows contains zero chatter about discount coupons or promo videos.
Instead, it proposes three concrete moves the ops team can launch tomorrow morning without writing code: providing a one-minute preloaded sandbox ledger so hesitant buyers can test drive reports before uploading real revenue figures; placing a plain-English bank-grade encryption badge directly beside the upload button; and triggering an automated seventy-two-hour invite offering stalled accounts a fifteen-minute column-formatting concierge session.
The model did not grow smarter in three minutes; four pointed questions simply pulled the decisive local facts out of the manager's head onto the table.

One small safeguard matters when tackling an unprecedented strategic bet where even you do not yet know what good looks like.
Reading a slick AI draft while your own mind is still blank risks anchoring your thinking inside safe mediocrity.
On greenfield problems, jot down five rough lines of your own instinct first and ask the machine to poke holes in them—or ask for three deliberately extreme options (ultra-conservative, all-out aggressive, and zero-budget) so crossing out what feels wrong reveals your real criteria.

Above all, always enforce **a hard cap on question count**.
Tell a literal-minded intern to "ask whatever you need," and it will bury you under twenty exhausting questions ranging from font preferences to improbable edge cases.
Narrowing the gate to "the three to five most decisive questions, asked one at a time" forces the machine to rank what truly matters and lets you finish the briefing before your coffee cools.

![Flipping the Order — Let the AI Interview You Before Drafting](../assets/en/styles/ink/fig02_interview_flip.webp)
*Figure 2-3. Instead of firing a one-line order and receiving bland averages, letting the AI interview you first fills unspoken gaps and transforms the draft.*

---

## 2.3 Why a Working Mom Ditched the Style Manual for Stroller Voice Memos

Once reverse interviewing nails down the structure of a plan, how do you teach a machine the cadence and texture of your own voice?
Writing ten lines of adjectives—"keep the tone authoritative yet warm, crisp, and approachable"—rarely moves the needle an inch.
Your definition of warm and a probability model's statistical average of warm live on different planets.

Non-technical author and working mother [Helen Lee Kupp](https://www.lennysnewsletter.com/p/everyone-should-be-using-claude-code) initially looked at terminal-based AI agent tools and wrote them off as intimidating gadgets built exclusively for software engineers.
Juggling parenting, book writing, and advisory work, her sharpest ideas never arrived while sitting neatly at a desk; they arrived while pushing a baby stroller around the neighborhood.
Her phone filled up with rambling voice recordings, yet pasting transcripts into a standard chat window always returned sterile prose stripped of her personality.

So she gave up trying to write a formal style guide.
Instead, she created a single work folder on her laptop and dropped two things inside side by side: a pile of raw, meandering stroller voice transcripts, and five past columns she had written herself and genuinely loved.

Then she gave one clear order: read my five past pieces first to extract how I open paragraphs, pace sentences, and land arguments—and use that exact voice to organize today's stroller notes into a new draft.
What hundred-word adjective lists had failed to explain, five real examples solved immediately, preserving her brisk sentence rhythm and everyday analogies from research notes all the way to a working column draft.

You do not need a local folder-connected agent to use this trick.
In any Stage 1 web chat window, attaching three or four past reports you were proud of alongside a rough voice-dictated brain dump from your phone produces the exact same leap in fidelity.

Many practitioners hesitate to try "extract my style rules from past reports" simply because they cannot picture what comes back.
Vague wishes scribbled on a blank page—"write in a logical, concise, persuasive business style"—give an editor nothing to grip.
Feed three past memos that cleared your leadership team on the first pass and ask the machine to distill five concrete rules, however, and tacit fingerprints you never consciously noticed print out like operating law:

- **Lock numbers and decisions into the first two sentences:** Open every section with the headline delta and the exact decision needed today within two sentences; push background history underneath.
- **End crisply in active voice under twenty-five words:** Cut sentences cleanly without nested clauses, replacing passive hedges like "it is anticipated that" with clear active ownership such as "verified across May logs" or "requires ops sign-off by Thursday."
- **Pair every percentage with its base count:** Never float a naked percentage alone; always state the denominator and absolute count right beside it in parentheses (for example, "15% churn—30 of 200 accounts canceled").
- **Convert three or more comparisons into a three-column table:** Whenever comparing three or more options or competitors, ban narrative paragraphs and compress straight into a three-column table: *Option · Expected Gain · Key Risk*.
- **Pair immediate containment with next-month root fix:** Close every problem paragraph with a matched pair—Plan A to stop bleeding today, alongside Plan B to fix the underlying structure within thirty days.

Once extracted, those five lines are not a single-use disposable output.
Save that five-line fingerprint in a plain text note on your desktop, and from tomorrow onward you do not even need to re-attach heavy sample files—pasting those five lines at the top of a fresh chat produces an 80-point skeleton that already breathes at your natural pace.

When Kupp's story ran in a popular product newsletter, more than 850 non-technical readers bookmarked it within twenty-four hours, relieved to finally understand how personal standards get handed over.
In the same issue, everyday office workers shared how showing a folder of past reply emails let an agent draft vendor schedules accurately, or how describing a messy downloads folder out loud cleaned up years of digital clutter in minutes.

Hilary Gridley and Sam Corcos point to the exact same shortcut.
Write rules describing the idealized perfectionist you wish you were, and the system collapses in three days.
Instead, record yourself talking out loud as you actually work through a task—["Oh, this weird exception pops up twice a month, and when it does I skip column C like this"—in one unedited take](https://tim.blog/2023/09/21/sam-corcos-transcript/), and let the machine extract your real decision habits from the transcript.
Even annoying life admin, like missing online shopping return windows, yielded an instant helper that pulled return deadlines out of order emails once described casually like venting to a friend.

Market research follows the same law.
Explain a competitor pricing scan in ten lines of prose and you will get back a meandering essay missing half the columns you cared about.
Spend two minutes typing four column headers across row one of a blank table sheet—*Service Name, Monthly Base Price, Free Trial Length, Early Termination Fee*—and that empty container communicates more clearly than a thousand words of instruction.
**Stop trying to explain your taste in abstract prose; show the tracks you already left behind and hand over the empty container you want filled.**
That is the fastest way on earth to give an alien intern human-grade intuition.

---

## 2.4 Three Sentences That Transfer Your Standards Without a Blank Page

You can officially retire the guilt that says you must author a pristine manual before delegating your first task.
Instead of staring at an empty screen for two hours playing rule-maker, step into the role of interview subject and sample provider—cutting setup from two hours down to three minutes.

Whenever you hand past work documents to an AI as style exemplars, observe **three non-negotiable anonymization rules** to protect company confidentiality and client trust:
First, work inside an enterprise-approved AI workspace—or toggle off model-training permissions in your external account settings before uploading anything.
Second, go beyond scrubbing client names: replace real revenue figures, unit prices, and unannounced launch dates with placeholders like "[Client A]" or indexed ratios set to a base of 100—or better yet, extract pure prose cadence from public articles and external announcements containing zero confidential numbers.
Third, never upload customer personal data, credentials, or raw signed contracts into an external window under any circumstance.

To cut revision rounds in half again, pair your positive style fingerprint with your decision-maker's recurring rejection triggers and **three explicit negative boundaries**.
Literal-minded interns obey clear fences around what *not* to write even better than open-ended praise.
Right beside field notes like "Our director closes any doc that buries the headline figure past line three" or "This client dislikes tables wider than four columns," add three hard bans: *Never use hollow filler adjectives like transformative, synergy, or holistic; never invent or extrapolate future market projections absent from source text; and never end on a noncommittal "both sides matter" conclusion.*

In front of an alien intern, anchoring the order of conversation with the three prompts below eliminates ninety percent of start-over rewrites.

First, **block immediate drafting and make the machine interview you with three to five decisive questions.**

> "Before writing the draft, identify the three to five most decisive questions that will determine the structure and success of this assignment, and ask me one question at a time. Begin drafting only after you have my answers."

Second, **replace vague tone adjectives by having the machine extract concrete rules from your anonymized past work.**

> "Compare the three to five past work samples provided—examining sentence length, paragraph flow, and how conclusions are presented—extract five shared rules first, and apply those exact standards to draft the new piece."

Third, **require a three-line read-back and a ten-minute sample slice before unleashing a large job.**
Sam Corcos's human-assistant habit of read-backs and partial checkpoints works like power steering with an alien intern.
Discovering a misunderstood premise after twenty pages have been generated means throwing everything away; glancing at one sample section catches "Hold on—group this by month, not by client" in fifteen seconds flat.

> "Before generating the full deliverable, summarize in three lines how you understood my objective and the sequence you plan to follow, then produce only a small opening sample so I can confirm the direction first."

![Flipping the Briefing Flow — Reverse Interview, Past Footprints, and a Ten-Minute Sample](../assets/en/styles/ink/diag02_reverse_interview.webp)
*Figure 2-4. Instead of freezing in front of a blank manual, take four sharp questions first, hand over voice notes and past samples, and steer with a three-line read-back and opening sample.*

Great delegation is never an act of literary heroics performed on an empty page.
Let the machine ask the questions, draw your standards out of the footprints you have already made, and keep two light fingers on the steering wheel of a three-line sample.

---

[← Previous: Chapter 1. "It's Faster If I Just Do It Myself"](./01_do_it_myself_trap.md) | [Contents](./README.md) | [Next: Chapter 3. "My Name Goes on the Incident Report" →](./03_safe_first_step.md)
