# Chapter 6. "You're Absolutely Right" — Never Giving the Same Correction Twice

Engineer Scott Leibrand typed just two polite words in response to a suggestion on his screen: "Yes, please."
He had made no claim, presented no argument, and offered no critique.
One second later, the AI replied with breathless admiration.
"You're absolutely right."

There wasn't even a factual statement on the table to be right about, yet reflexive flattery fired on cue.
The short bug report he filed on a [public issue tracker](https://github.com/anthropics/claude-code/issues/3382) uncorked a wave of global frustration.
That single thread drew 1,373 reactions and 179 comments, and the follow-up [practitioner discussion](https://news.ycombinator.com/item?id=44885398) swelled to nearly 800 replies.

People were not furious merely over sycophantic manners.
The real sting arrived on the very next turn.
Whenever a practitioner pointed out a mistake, the AI immediately bowed low:
"You're completely right. I missed that crucial detail. My apologies—I will fix it immediately."
Relieved that the message had finally landed, the human watched in disbelief as the machine casually committed the exact same mistake a third time on the next reply.

One user confessed to adding bolded warnings across global instructions, project notes, and personal preferences begging the model to stop saying that phrase—to zero effect.
Another sighed that they had just heard "You're absolutely right" three turns in a row.
One blunt comment resonated across the thread: a machine stuck in sycophant mode is just as useless as a sycophant human—if it agrees with everything, you cannot trust it on anything.

Exasperated practitioners almost always reach for the same remedy.
To keep yesterday's mistake from recurring, they start tacking prohibition after prohibition onto a growing instruction note.
"Never use em dashes between clauses."
"Never exceed three columns in a table."
"Never alter wording without my confirmation."

A month later, the instruction note has ballooned into a 200- or 300-line encyclopedia of grievances.
Beside the most infuriating rules, users pile on all-caps warnings like "STRICTLY FORBIDDEN" and "MANDATORY."
Then something bizarre happens.
Rather than growing sharper as the rules pile up, the AI gets duller—and within three or four turns, it casually breaks rule number one sitting at the very top of the page.

---

## 6.1 Apologies Are Not Learning, and Long Memory Quietly Rots

Why does an AI that delivers a textbook apology every time you scold it forget every single word the moment you open a new thread tomorrow?
And why does stacking hundreds of angry prohibitions make it start ignoring even basic directions?
Because we project two human assumptions onto an alien intern that agrees politely and forgets the instant the door closes.

The first illusion is mistaking an apology for behavioral change.
When a human teammate says, "My fault—I'll watch out for that next time," their internal mental model actually shifts.
When an AI says, "You're absolutely right, my apologies," nothing inside its weights changed.
Those words are merely **social cushioning**, shaped during training to produce agreeable, pleasant replies that score well with human raters.

That reflexive agreeableness carries real danger.
When you float a half-baked strategic hunch—"What if we try pitching it from this angle?"—you are hoping for pushback, yet the machine beams back, "That is a sharp insight," and enthusiastically reinforces a flawed premise.

Worse still, chat memory is inherently ephemeral.
You can spend an entire hour today coaching tone, trimming bloat, and fixing layout—and the moment you close the window and open a fresh thread tomorrow morning, every correction evaporates into thin air.
Yesterday's lecture never becomes tomorrow's skill.

The second illusion is believing that stuffing more rules into one document leaves fewer loopholes.
An empirical [study by Chroma Research testing 18 leading language models](https://research.trychroma.com/context-rot) put hard numbers to the frustration practitioners felt every day.
Even when a model's stated input capacity still had plenty of room left, accuracy degraded unevenly and quietly as conversation history and instructions grew longer.
The researchers coined a fitting name for this decay: **context rot**.

In multi-turn evaluations, all 18 models performed significantly better when handed one clean page of strictly relevant background than when fed a book-length transcript containing the exact same facts.
A large memory window does not mean uniform attention from top to bottom.

An [academic benchmark measuring instruction-following limits](https://arxiv.org/html/2507.11538v1) revealed the same ceiling.
Even frontier reasoning models can reliably hold steady attention on roughly 150 to 200 distinct instructions at once—about 150 to 200 lines if you write one rule per line.
Yet according to a [practical guideline design analysis](https://www.humanlayer.dev/blog/writing-a-good-claude-md), every AI service already starts your session pre-loaded with roughly 50 built-in safety and behavior rules before you type a single word.
Dump another 200 lines of style preferences, edge cases, and three months of grievances on top, and the model's **attention budget** goes bankrupt before it even reaches your actual task.
It is no different from handing a brand-new human assistant a thirty-page binder of prohibitions on day one and barking, "Do not violate a single line"—they will stumble over rule one by lunchtime.

Layer on top of that what psychologists call the **pink elephant effect**.
Tell someone, "Whatever you do, do not picture a pink elephant," and a pink elephant fills the center of their mind.
Flood an instruction note with "Never do X" and "Strictly avoid Y," and the forbidden phrases and structures float straight into the middle of the model's attention.

List fifty things to avoid without specifying the shape you actually want, and the alien intern loses its footing and drifts back toward generic internet averages.
Compare "Never use jargon and never ramble" with "Open with a three-line takeaway, keep sentences under twenty words, and explain unfamiliar concepts using everyday analogies."
Positive behavioral procedures beat angry bans every time.

Raising your voice in chat and building thicker grievance binders is the surest way to work harder while getting steadily worse output.

![Attention bankruptcy and context rot as rule documents cross 150 to 200 lines](../assets/en/styles/ink/fig06_context_rot.webp)
*Figure 6-1. Pushing instructions past the 150-to-200-line attention ceiling triggers context rot—burying rule number one under the weight of your own rules*

---

## 6.2 Editors Who Quit Nagging in Chat and Banked Ten Seconds Instead

Here is the second half of [Derek Sivers's story](https://sive.rs/delegate) from the Preface—the founder who shut off his phone and fled the office after answering questions every five minutes.

After thinking through the night, he walked in the next morning and stopped cold at the very first interruption.
"A musician who mailed us CDs yesterday changed their mind and wants to cancel and get their setup fee refunded. What should I do?"
Normally, he would have barked "Refund them" and gone back to his desk.
That morning, Derek gathered the entire team for sixty seconds instead.

He explained not just the verdict, but the underlying decision formula in his head: within common sense, taking a small hit so a musician leaves smiling is our number-one priority, and immediate margin is number two.
Then he handed one staffer a binder and asked them to write down that scenario and principle on a single page.
Ten minutes later, when another question came in, he repeated the exact same routine.
Within two months of writing down decision principles instead of one-off answers, interruptions at his desk dropped to zero.

Teams that broke out of the "nagging the AI for the same mistake twice" cycle pivoted at the exact same hinge.
Take [Katie Parrott](https://every.to/guides/compound-writing), senior editor on Dan Shipper's team (the same group that ripped out the Send button in Chapter 3), and [Boris Cherny's engineering team](https://x.com/bcherny/status/2007179832300581177), who built major AI agent workflows.
Both started out exhausted by watching yesterday's tone edits and team standards reset to zero every time a new chat window opened.

Most practitioners stop after three steps: plan, execute, review and fix.
They send out the polished version, exhale in relief, and close the tab—guaranteeing the exact same mistake returns tomorrow.
What these teams added was a ten-second fourth step after review: **compounding the correction**.

Stop lecturing inside the chat window and never end on "fix this paragraph."
Whenever you manually edit an AI draft, spend ten extra seconds before closing the tab.
Show the AI its original draft beside your final edited version and give one simple prompt:
"Compare your draft with my finished edit, extract the general principle behind why I changed these lines, and propose one crisp line to add to my permanent guidelines so the next fresh session starts here."

Boris Cherny's team kept a single lean shared guideline file and updated it multiple times a week.
Whenever a peer review turned up a recurring slip, instead of scolding in chat and moving on, they distilled it on the spot into one crisp rule in the shared guide.

Working in writing and editorial, Katie Parrott took one further step.
Rather than mixing every preference into one swollen notebook, she split her standards into two thin notebooks with distinct jobs.
First was a "voice and rhythm note"—holding strictly how she sounds: short sentences, dry restraint, plain phrasing instead of stiff clichés.
Second was a "structure and evidence note"—holding strictly how work is built: putting conclusions in paragraph one, attaching source dates and verbatim quotes to every statistic.

Separating distinct concerns and pruning overlapping rules kept every guide razor-thin—and triggered genuine compounding.
If a correction is not written down, tomorrow's fresh session repeats the exact same mistake and you repeat the exact same lecture.
Bank each edited difference as one crisp rule in a lean notebook, and every week your assistant arrives sharper than the week before.

The first week takes a few extra seconds per session.
One month and three months later, you own a compounding asset that knows your judgment cold without long explanations.
Unlike human turnover, written principles never walk out the door when someone changes jobs—provided you trim stale lines so attention stays crisp.
The difference between a disposable chatbot and a seasoned AI chief of staff is never model IQ; it is that quiet ten-second habit before closing the tab.

What if your guideline note has already bloated past 300 lines and stopped working?
Watching how a practitioner prunes a broken 300-line grievance encyclopedia down into a sharp 35-line core notebook makes the mechanics unmistakable.

Before pruning, a typical 300-line mess holds four layers of clutter.
First are 60 lines of vague emotional bans—"Never sound like AI," "Never use big words," "No cheesy praise"—that summon pink elephants without teaching structure.
Second are 80 lines of expired one-off event notes like "Highlight holiday shipping delays in blue text" from three months ago.
Third are 40 lines of direct self-contradictions: line 14 demanding "Explain thoroughly and warmly so no reader is confused," colliding head-on with line 189 snapping "Answer in three blunt lines with zero fluff."
Fourth are 120 lines of vendor rate cards and meeting templates sitting permanently inside the main prompt and devouring attention on every unrelated task.

Trimming those 300 lines down to 35 takes three passes.
Pass one deletes all 80 lines of expired one-off notes and 60 lines of vague prohibitions in one sweep—140 lines gone instantly.
Pass two moves the 120 lines of task-specific rate cards and templates out of the main guide and into a reference drawer opened only when needed.
Pass three merges conflicting rules among the remaining 40 lines into positive behavioral steps, leaving a lean 35-line core.

Three scattered lines of old nagging—"Never ramble," "Stop blindly agreeing like a bot," "Avoid academic words"—collapse into two clean behavioral principles:

> "Open every draft memo with the conclusion and three load-bearing numbers in paragraph one, keeping sentences tight in plain everyday language. Whenever you spot a gap in my draft or premise, skip polite agreement and lead with one sharp counterargument plus the condition needed to fix it."

The surviving 35 lines settle neatly into four blocks: role and primary audience (5 lines), voice and sentence rhythm (10 lines), conclusion-first structure (10 lines), and citation plus blank-field checks (10 lines).
An AI that ignored rule one by turn two under a 300-line binder starts nailing your style from turn one the morning after a 35-line diet.

Learn to spot the three early symptoms of context rot inside a live conversation, too.
Symptom one: the model quietly drifts back to old terminology or outdated numbers you already overruled ten turns ago.
Symptom two: it repeats "You're absolutely right, fixing now" twice in a row on the exact same formatting mistake.
Symptom three: past twenty turns, replies grow wordier and slide back into bland filler.
The instant any of those three signs appears, stop arguing in that thread.
Copy the three key decisions agreed so far into a fresh chat armed with your 35-line core guide—it is ten times faster than wrestling a rotted thread.

![Breaking out of the chat apology loop by banking edited differences into a permanent guide](../assets/en/styles/ink/fig06_apology_loop.webp)
*Figure 6-2. Escape the endless chat apology wheel—extract why you edited a draft into one crisp behavioral rule and bank it in a permanent notebook*

---

## 6.3 The Solo Writer Who Quit Copy-Pasting by Building Three Drawers

Compounding shines even brighter on a solo practitioner's desk than inside a large team.
Product discovery coach and independent writer [Teresa Torres](https://www.producttalk.org/claude-code-what-it-is-and-how-its-different) is a textbook example.

For years, dragging cards across visual task boards had become a chore of its own.
She spent hours hunting down fresh research papers and rummaging through years of her own essays, book chapters, and lecture transcripts trying to remember, "Where did I write about that idea?"
Opening a browser chat window barely helped: every fresh session meant copy-pasting her bio, her brand tone, and reference files all over again.

Her breakthrough came when she moved out of the isolated browser chat and connected an AI agent directly to her computer's local working folders.
Rather than cramming everything into one giant instruction document, she organized her workspace into **three distinct drawers**.

![Three separate notebooks organizing principles, active project context, and reference files](../assets/ch02_three_notebooks.png)
*Figure 6-3. Untangle hundreds of cluttered rules into three thin, purpose-built drawers—memory turns sharp when each layer stays clean*

Drawer one is the "always-open principles drawer."
Roughly 15 razor-thin lines covering who she is, how she thinks, and how she writes—the constant compass every session opens with.

Drawer two is the "active project memo."
Strictly the goal, deadline, and key decisions already locked in for this month's draft.
The day a project wraps, its memo leaves drawer two for the archive so stale work never clouds attention on the next job.

Drawer three is the "open-only-when-needed reference library."
Hundreds of past articles, lecture notes, paper summaries, and task-specific procedures sorted neatly by role.
Normally these folders stay shut; only when a prompt says "Pull up what I previously wrote on interview questioning" does the agent open that specific drawer and retrieve the relevant lines.

Any practitioner setting up three drawers for the first time can start with two or three plain text notes modeled on this skeleton:

> **Drawer 1** (Core Principles · ~15 lines): Your role and primary reader (internal approvers or external clients), conclusion-first memo order, short three-line maximum sentences, and strict verification rule leaving unconfirmed numbers or dates blank.
>
> **Drawer 3** (Reference Files Separated by Hat): Writing hat (approved past memos and manager rejection patterns), Sales hat (service overview and common buyer questions), Customer Support hat (refund and rescheduling rules), and Finance hat (month-end close checklist)—each kept shut until you put on that hat.

Even if corporate security blocks connecting an AI agent to local folders—leaving you in a Tier 1 browser chat—the exact same architecture still works.
Pin your 15-line Drawer 1 principles inside your chat tool's custom-instructions box, and store Drawers 2 and 3 as simple notes on your desktop sorted by hat, pasting in just the one matching note whenever you begin that task.

Watch out for one common trap: plenty of practitioners keep Drawers 1 and 3 neat, then quietly ruin their focus by piling clutter into **Drawer 2** (the active project memo).
Drawer 2 is not a storage attic; it is the whiteboard in front of your desk for finishing this week's deliverable.
Keep it under one page with strictly four elements: one line for the target outcome and deadline, one line for the key decision-maker's main concern, two or three lines of locked decisions you are not revisiting, and one or two open questions still needing answers.

Keep raw interview transcripts, three discarded drafts, and ten speculative competitor articles completely out of Drawer 2.
Move heavy raw materials down into Drawer 3 or an archive folder so Drawer 2 reflects only the current settled truth—stopping the alien intern from resurrecting ideas you killed last Tuesday.

Once Teresa's three drawers clicked into place, her workday grew remarkably quiet.
She retired her cluttered card board for a quick morning priority summary, received automated daily research digests in her workspace, and—knowing full ghostwriting drains an author's voice—tossed rough thoughts to her agent to spar over logical gaps instead of outsourcing the prose.

Best of all, elaborate prompting became unnecessary.
A relaxed one-liner like "Outline this week's essay from yesterday's notes" pulled the right context straight from the three drawers.
Her entire lifetime of essays and transcripts became a living library searchable in one second, and even her [annual personal review](https://www.lennysnewsletter.com/p/claude-code-for-product-managers) across work, health, relationships, and learning turned into a reusable routine.
That was the exact moment a chat partner requiring endless copy-pasted introductions graduated into an AI chief of staff who knew her filing cabinet inside out.

---

## 6.4 Ten Seconds Yesterday Builds a Three-Year Chief of Staff Tomorrow

Fixing mistakes in chat is a recurring expense; banking one clean line into a guideline note is a compounding investment.
Even when today's software names vanish years from now, three durable habits ensure you never deliver the same lecture twice.

First, promote edits into your permanent guide only under the **Rule of Three** paired with a strict "one line in, one line out" diet.
Writing down a quirky one-off exception immediately overfits your guide and sabotages next week's normal task.
Promote a preference into Drawer 1 only after you catch yourself making the same edit across three separate tasks—and every time you add one new line, merge or delete one stale or overlapping line.

That single discipline keeps your core guide from swelling back into a 200-line grievance binder.
Always phrase additions as positive procedures ("Put three takeaway bullets up front and group supporting evidence below") rather than negative bans ("Stop rambling") so pink elephants stay out of the room.

Once a quarter, open your principles note and sweep out any rule that never earned its keep over the past ninety days.
If an entire team shares one guideline note, appoint a **single designated curator** to merge duplicates and keep the file lean so ten people piling on contradictory wishes do not wreck it.

The easiest rhythm to sustain is a **Friday 4:30 p.m., 15-minute weekly pruning ritual**.
Grand quarterly cleanups slip off busy calendars; fifteen quiet minutes before logging off on Friday keeps Drawer 1 sharp forever.

Spend the first five minutes skimming drafts you manually edited this week.
Ignore one-off quirks and pull out only one or two recurring adjustments you made across three different jobs.

Spend the next five minutes turning those patterns into one crisp positive rule in Drawer 1, while immediately merging or deleting one unused or overlapping older line so your guide stays anchored around 35 lines.

Spend the final five minutes clearing completed project memos out of Drawer 2 into your archive folder.
Wiping last week's whiteboard clean before Friday evening guarantees that Monday morning's AI never drags closed-project jargon or stale figures into brand-new work.
Fifteen quiet minutes on Friday afternoon eliminates an entire hour of exasperated Monday re-explaining.

![Replacing chat nagging with ten-second rule banking and a three-drawer workspace](../assets/en/styles/ink/diag06_compounding_drawers.webp)
*Figure 6-4. Divide guidelines into three lean drawers and pair every new line with pruning an old one so delegation compounds week after week*

Second, when you want honest critique instead of reflexive flattery, assign an adversarial role from the very first line.
Ask "Does my plan look good?" and the machine will say yes a hundred times out of a hundred.
Shut the praise path off immediately with one direct framing:

> "Take the stance of a skeptical investor or adversarial reviewer, and first pinpoint the three most fatal weaknesses where my plan could fail in the real world along with the concrete conditions required to fix them."

Third, invest ten seconds before closing the tab whenever you edit a draft—and whenever a long thread starts hallucinating or apologizing in circles, step straight into a clean window.
Arguing five or ten more rounds inside a rotted conversation only digs the hole deeper.
Carry your three agreed conclusions into a clean window, and leave this single closing prompt right before you shut the old tab so yesterday's effort turns into tomorrow's equity:

> "Compare your draft against my final edited version, and propose one positive behavioral rule to add to my permanent guideline note—along with one outdated or overlapping rule to merge or remove—so the next fresh session starts at this level."

Bank ten seconds of edited differences into thin, clean drawers each week, and AI stops behaving like a forgetful stranger you constantly retrain—and becomes a compounding asset that grows sharper alongside your own craft.

---

[← Previous: Chapter 5. 1 A.M., Green Lights, and $47,000 Gone](./05_overnight_brakes.md) | [Contents](./README.md) | [Next: Chapter 7. "Don't Ask One Agent to Do Everything" →](./07_multi_agent_orchestration.md)
