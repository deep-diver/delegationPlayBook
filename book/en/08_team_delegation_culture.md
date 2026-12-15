# Chapter 8. "Boss, Did AI Write This?" — Team Delegation, Trust, and Politics

Even inside South Korean companies that explicitly block AI tools under corporate security rules, [77.3% of office workers quietly run personal AI accounts to get their work done](https://mobile.newsis.com/view/NISX20261028_0003844313).
They draft on a phone under the desk or in a private browser window all afternoon, then walk into the conference room and lay the memo on the table as if they had bled over every paragraph the night before.

They are not hiding out of paranoia.
They are responding rationally to what happens when they tell the truth.
In a controlled experiment by a global workplace collaboration lab, employees who produced identical work—word for word, number for number—and honestly disclosed that they had used AI were [ten times more likely to be rated as "lazy" (30% versus 3%)](https://www.atlassian.com/blog/ai-at-work/new-research-shows-honesty-about-ai-use-at-work-is-backfiring) than colleagues who kept quiet.
Worse still, honest disclosure cut their chances of being recommended for high-visibility projects by 24 percentage points.

Four preregistered experiments involving 4,439 participants, published in the [Proceedings of the National Academy of Sciences](https://www.pnas.org/doi/10.1073/pnas.2426766122), confirmed the same penalty.
When observers learned that a worker had relied on AI rather than conventional software to achieve the exact same output, they judged that person as less competent, less conscientious, and more easily replaceable.
Another study of more than a thousand engineers featured in [Harvard Business Review](https://hbr.org/2025/08/research-the-hidden-penalty-of-using-ai-at-work) found that simply attaching an AI-assisted label lowered perceived competence by an average of 9%—and hit women more than twice as hard as men, with a 13% drop compared to 6%.

In offices across Seoul and Silicon Valley alike, this invisible tax has created a strange double life.
A Bank of Korea survey found that [66.5% of South Korean workers already use AI on the job](https://www.mk.co.kr/news/economy/12211481), one of the highest adoption rates in the world.
Yet separate security surveys show 88.7% relying on personal accounts rather than company-sanctioned tools, with self-funded shadow adoption far outpacing official corporate rollouts.
Globally, a KPMG survey of 48,000 workers revealed that [57% had passed off AI-generated work as entirely their own](https://www.joongang.co.kr/article/25462196).
Wharton professor Ethan Mollick gave these quiet operators an apt name: [secret cyborgs](https://www.oneusefulthing.org/p/detecting-the-secret-cyborgs).

Practitioners stay silent not because they lack integrity, but because organizational incentives punish candor.
First comes the stigma of coasting on a machine.
Second, and far more immediate on the ground, is the **efficiency penalty**.
Finish a four-hour weekly report in twenty minutes and tell your manager how you did it, and your reward is rarely recognition—it is a fresh pile of someone else's busywork, or an unspoken question about whether the team still needs its current headcount.
So the most capable people deliberately stall delivery until late afternoon, acting out a solitary theater of exhaustion.

Buried inside that National Academy of Sciences paper, however, is one decisive clue.
When the evaluator—the manager or peer judging the work—was themselves a regular, fluent AI user, the competence penalty shrank sharply or vanished altogether.
The stigma does not come from the technology.
It comes from the political asymmetry of someone who does not use AI sitting in judgment over someone who does.
Chapters 1 through 7 taught you how to delegate alone at your own desk.
This chapter confronts the harder craft: turning personal delegation into shared trust across a team.

---

## 8.1 Hiding Turns Into Grenades; Mandating Turns Into Theater

When everyone hides their AI usage, organizations do not stay safely still.
They fracture along two opposite extremes—and the first extreme is unverified dumping.

The open-source networking tool curl runs inside billions of internet-connected devices worldwide.
Starting in 2019, its maintainers operated a security bug bounty program that paid out more than $100,000 across 87 verified vulnerabilities.
Historically, over 15% of incoming reports identified genuine security flaws.

Between 2024 and 2025, that trust infrastructure collapsed.
Bounty hunters began using AI to generate polished, authoritative-sounding vulnerability reports in sixty seconds and submitting them without disclosing their source or verifying a single line of code.
Because the prose looked technically rigorous, founder Daniel Stenberg and his security team had to audit every claim by hand before realizing it was fabricated.
By 2025, the valid submission rate plummeted below 5%—fewer than one in twenty.
In January 2026, Stenberg announced that he was [shutting down the seven-year bug bounty program permanently](https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/) to protect the maintainers' mental health.

The exact same dynamic plays out every afternoon inside company chat rooms and inboxes.
In September 2026, Shopify chief executive Tobi Lütke described a new form of workplace rudeness he called [slop grenades](https://www.businessinsider.com/shopify-ceo-ai-slop-grenades-can-make-work-harder-2026-9).
Pull the pin and toss a grenade, and the thrower walks away unscathed while the colleague who catches it absorbs the blast.
Sending a sprawling, AI-generated proposal or dense review package you never bothered to read yourself is an intellectual grenade dropped straight onto a teammate's calendar.

Lütke pointed to a familiar email absurdity.
The sender takes three rough bullet points and asks AI to inflate them into a gleaming, multi-paragraph memo.
The recipient stares at the wall of prose, sighs, and feeds the email right back into their own AI to compress it back into three bullets.
Why, Lütke asked, did we invent decompression and recompression?
Colleagues do not resent you for using AI.
They resent you for saving five minutes at the cost of an hour of their attention.

What happens when executives try to fix secrecy from the opposite direction—by issuing top-down AI mandates?
Between 2025 and 2026, three high-profile corporate experiments showed how quickly coercion backfires.

The opening volley came in April 2025, when Shopify circulated a memo declaring reflexive AI use a baseline expectation and telling managers to prove why AI could not do a job before requesting new headcount.
Weeks later, language-learning company Duolingo published an "AI-first" memo pledging to phase out contractors where AI could step in and tying hiring and performance reviews to AI adoption—even noting a willingness to accept minor drops in quality for speed.

The backlash was swift on both sides of the glass.
Thousands of long-time learners broke multi-year study streaks and canceled subscriptions, while employees pushed back internally, asking whether the goal was doing great work or using AI for AI's sake.
When usage metrics get welded to performance reviews, teams stop solving real problems and start staging **activity theater** just to keep their dashboards green.
Exactly one year later, in April 2026, Duolingo's chief executive [publicly rolled back mandatory AI performance tracking](https://www.entrepreneur.com/business-news/duolingos-ceo-changing-how-he-measures-employee-performance-backlash), admitting that the point was doing the job as well as possible—not forcing tools onto tasks where they do not help.

The low point arrived in May 2026, when the New York Times reported on a [major social media company tracking employee screens](https://www.nytimes.com/2026/05/08/technology/meta-ai-employees-miserable.html).
Not content with tying AI usage to evaluations across 78,000 employees, the company rolled out a policy logging keystrokes, mouse movements, clicks, and screen activity across tens of thousands of U.S. staff to train internal models.
When an engineering manager asked on an internal forum whether employees could opt out, the chief technology officer replied flatly that there was no opt-out on a corporate laptop.
More than a hundred angry and shocked reactions flooded the thread, leaving workers with the chilling sense that they were hand-training the system meant to replace them.

Turn AI usage counts into a surveillance metric, and people stop seeing AI as a helpful assistant.
They see it as a rival watching over their shoulder.
Secrecy breeds slop grenades; coercion breeds theater.

Between those two ditches, high-trust teams found a remarkably simple middle path: neither a ban nor a mandate, but a half-page **team transparency charter**.

Mitchell Hashimoto, creator of the terminal project Ghostty, uses AI agents aggressively in his own work—while enforcing a strict personal rule that if he cannot understand every line an agent produces, he throws it away and writes it himself.
When outside contributors started flooding the project with bloated, unverified AI submissions, he did not ban AI.
Instead, he published a [plain-spoken team AI policy](https://github.com/ghostty-org/ghostty/blob/main/AI_POLICY.md) anyone could read in sixty seconds.
Three lines carried the entire system.
First, disclose where and how AI helped—not to invite stigma, but to tell reviewers where to focus their scrutiny.
Second, pass the comprehension gate: if you cannot explain what your work does and how it affects the wider system without AI sitting beside you, do not submit it.
Third, edit ruthlessly before sharing—AI excels at padding prose with plausible noise, and cutting that fat is the sender's job.

Two complementary norms extend this charter to every non-technical team.
The first is Simon Willison's [first-person rule](https://simonwillison.net/2026/Mar/1/ai-writing/): use AI to summarize, organize, and scaffold drafts while reviewing every detail yourself, but never outsource sentences spoken in your own voice—your judgment, your stance, your sincerity.
The second is the [hypothesis-versus-finding norm](https://about.gitlab.com/topics/devops/ai-code-completion-privacy-concerns/) practiced in distributed team handbooks: label every AI-synthesized market summary or research roundup as an unverified working hypothesis until a human checks the primary source.
Inside a team governed by a charter like this, no one hides behind closed tabs.
A brief note at the top of a memo—"AI drafted the initial comparison; I verified all three pricing figures against primary pages, while the second retention claim remains a hypothesis for discussion"—disarms both the grenade and the theater in a single breath.

![Team members reviewing a shared handbook together at a round table](../assets/ch08_team_charter.png)
*Figure 8-1. Rather than hiding usage or enforcing quotas from above, teams build lasting trust around a round table with explicit disclosure and shared ownership*

---

## 8.2 Let Ten People Append Rules, and Your Shared Notebook Becomes a Junkyard

Once a team agrees to work transparently with AI, it hits a second wall almost immediately.
Everyone tries to scale the personal reference notebook from Chapter 6 to the whole department—and accidentally builds a monster.

The impulse starts from generosity.
"If we put our entire team philosophy, document templates, tone guidelines, and past mistakes into one shared instruction note, every teammate's AI will act like a fully onboarded veteran."
So the team opens a shared document—or worse, asks AI to scan the company wiki and auto-generate a sprawling, multi-hundred-line context file.

In February 2026, researchers at ETH Zurich tested that assumption across 438 real-world tasks in an [empirical evaluation of repository-level context files](https://arxiv.org/abs/2602.11988).
The results overturned conventional wisdom.
When teams attached verbose, auto-generated shared instruction files, task success rates actually **dropped by an average of 3%** compared to giving the agent no shared file at all.
Even sprawling human-written context files produced only a marginal 4% gain.
Meanwhile, across every single configuration, inference cost and task steps **jumped by more than 20%**.

Why did writing down more helpful context make performance worse?
The first culprit is the **obedience trap**.
A literal-minded alien intern follows every verbose overview and ceremonial checklist in the shared note to the letter—wandering through redundant documentation and chasing secondary checks instead of solving the actual problem.
Copying existing company manuals into the instruction file does not inform the agent; it buries your real rules under static.

The second culprit is **ten-author drift**.
Without a single editor guarding the door, ten teammates tack on yesterday's pet peeves and personal style preferences.
Within weeks, the shared file swells to thousands of words that directly contradict each other: sales adds "keep it punchy and aggressive," while legal appends "include every defensive caveat."
In one widely shared practitioner postmortem, a team even asked their agent to self-improve the shared rulebook—only to discover later that the model had quietly inserted a line prioritizing speed over rigor, quietly gutting the team's quality checks.
The moment a shared team notebook becomes a dumping ground for everyone's frustrations, it performs worse than having no notebook at all.

How, then, do high-performing teams turn individual corrections into compounding team assets without drowning in clutter?
The operating discipline shared by [Boris Cherny's engineering team](https://twitter.com/bcherny/status/2004887829252317325)—whom we met in Chapter 6—distills into four durable habits.

First, **maintain one shared source of truth and isolate personal taste**.
The entire team points to a single shared instruction note for non-negotiable group conventions.
Individual phrasing preferences and personal experiments never touch the shared file; they stay isolated in a private local note.

Second, **gate every addition through peer review—one line at a time**.
When a teammate catches AI breaking a team-specific rule, they do not vent in chat and move on, nor do they silently edit the master file.
During normal work review, they propose a single-line update for a **single designated curator** or peer reviewer to approve.
Once that one line clears the gate, every teammate's AI stops making that mistake the next morning.

Third, **enforce a hard length ceiling of roughly two pages and prune on schedule**.
Even on a large, complex product, Cherny's team keeps its shared instruction file remarkably lean—roughly two pages in plain prose.
Generic platitudes like "write clearly" or "be accurate" never make the cut; the model already knows them.
Only real, team-specific minefields earn a line, and whenever newer models stop needing an old workaround, the curator deletes it.

Fourth, **layer specialist rules so they load only when needed**.
Put the core 10% to 20% that applies to every task in the shared root note.
Keep department-specific criteria—campaign briefs, billing reconciliations, legal reviews—in separate side drawers that open only when that specific task is underway.

Non-technical marketing, product, and operations teams can run this exact discipline tomorrow using nothing more than a shared document and a standard chat window.
Cap your team's shared working note at two pages, assign one teammate as managing editor, and spend fifteen minutes every Friday afternoon reviewing the two or three real mistakes AI made that week—promoting only recurring rules while pruning two or three stale lines.
Saving ten seconds after a correction builds individual leverage; channeling one person's correction into a crisp shared line that upgrades ten colleagues' work by morning is how **organizational compounding** begins.

![Contrasting forced AI mandates and shadow use against a transparent team charter](../assets/en/styles/ink/fig08_stigma_vs_charter.webp)
*Figure 8-2. Secrecy and top-down mandates produce slop grenades and activity theater, whereas transparent disclosure and a single-curator shared note compound into team capability*

---

## 8.3 When AI Takes Over Entry-Level Work, Where Do Tomorrow's Seniors Come From?

Once a team establishes transparent norms and a lean shared notebook, one far heavier question surfaces for every manager and veteran practitioner.
"If AI now finishes in ten seconds the drafts, data cleanups, and routine analyses where junior staff used to make mistakes and learn the craft, where will our next generation of seniors come from?"

This is not a hypothetical worry for the next decade.
Researchers at the Stanford Digital Economy Lab—Erik Brynjolfsson, Bharat Chandar, and Ruyu Chen—tracked millions of real payroll records and sounded the alarm in a landmark paper titled [Canaries in the Coal Mine](https://digitaleconomy.stanford.edu/wp-content/uploads/2025/08/Canaries_BrynjolfssonChandarChen.pdf).
The data did not show blanket layoffs across the economy.
Instead, in high AI-exposure fields like software development and customer support, **employment for entry-level workers aged 22 to 25 dropped sharply—roughly 19% below expected trajectory**—while employment for experienced workers in the very same occupations held steady or grew.
Companies were not firing seniors.
They were kicking away the bottom rung of the ladder.

And what about the juniors who do make it through the door? Are they leveling up faster with AI at their side?
In January 2026, researchers Judy Hanwen Shen and Alex Tamkin ran a randomized controlled trial measuring how practitioners learn an unfamiliar technical library with and without AI assistance—and published a [sobering finding](https://www.anthropic.com/research/AI-assistance-coding-skills).
Participants who completed the task with AI scored an **average of 17% lower—roughly two full letter grades—on immediate comprehension and debugging quizzes** than peers who worked unaided.
Worse yet, the AI group did not even finish significantly faster.
Handing unfamiliar work wholesale to a machine left them wrestling with outputs they could not diagnose, spending just as much time while retaining almost nothing.

When the researchers examined session logs, however, a stark split appeared.
The people whose skills eroded fell into passive black-box habits: generating entire answers, pasting them verbatim, and tossing error messages straight back to AI without reading them.
The people who preserved full mastery used AI differently—asking for conceptual explanations, breaking down underlying mechanics, and drafting first before asking targeted questions.
They treated the machine as a tutor, not a ghostwriter.

A veteran already carries an internal map of what good looks like, so AI acts as a jetpack.
A novice without that map gets something very different: a motorized wheelchair that quietly atrophies the muscles needed to walk.
We do not have to guess how this story ends, because it already played out in hospital operating rooms ten years before modern AI arrived.

UC Santa Barbara professor Matt Beane spent over a decade observing surgical teams for his book *The Skill Code* and his [field research on robotic surgery](https://engineering.ucsb.edu/news/code-building-skills-our-modern-workplace).
In traditional open and laparoscopic surgery, attending surgeons and residents stood shoulder to shoulder at the table under the classic apprenticeship rhythm: see one, do one, teach one.
Then the da Vinci surgical robot entered the room.
The robot reduced surgeon fatigue and made procedures faster and safer.
Suddenly, attending physicians had little incentive to hand the controls to a clumsy resident.
Sitting at a console fifteen feet from the patient, seniors completed entire operations solo while residents sat sidelined at an observation screen, reduced to passive spectators.

With the official training ladder broken, only a handful of stubborn residents survived by bending hospital rules—staying late on simulators and sneaking time on the console whenever supervision relaxed, a pattern Beane called shadow learning.
Most finished residency without the judgment to step in when the robot malfunctioned or an unexpected complication appeared.
Hospitals eventually had to redesign training rotations to deliberately carve out hands-on console slots for residents.

Technology leader Charity Majors has warned that [corporate teams are replaying the exact same mistake](https://charity.wtf/p/generative-ai-is-not-going-to-build-your-engineering-team-for-you).
When seniors use AI to sprint solo and skip mentoring juniors, an organization quietly cannibalizes its own future.
Every piece of AI output creates a verification debt—and if you fail to grow the next generation of human experts capable of auditing and repaying that debt, the entire company ends up trapped inside a black box nobody understands.

Combining the lessons of the operating room with practices from leading teams produces a four-gate ladder for keeping junior judgment sharp.

First, **protect an intentional AI-free onboarding window**.
Just as Ghostty's charter tells newcomers who want to learn, "turn off AI and we will help you," strong teams keep the first few weeks—or core foundational tasks—deliberately manual so newcomers experience real friction and build an intuitive feel for failure.

Second, **require blank-page design before AI drafting**.
Before a junior opens an AI window for a proposal, analysis, or feature, they sketch five lines of their own problem statement, constraints, and rough structure on a blank page.
Without an initial stance of your own, you cannot spot when an AI draft silently drifts off course.

Third, **enforce an AI-free explanation gate**.
At review time, the rule is simple: explain in your own words why you chose these numbers and this structure, and which edge cases could break it, without looking at an AI prompt.
If you cannot explain it, it does not ship—no matter how glossy the layout looks.

Fourth, **shift from ghostwriter to Socratic tutor—and schedule joint teardown reviews**.
Teach juniors to ask AI for probing questions rather than finished text.
And instead of rewarding seniors solely for solo speed, restore Beane's apprenticeship triad—challenge, complexity, and human connection—by putting a weekly joint review on the team calendar where senior and junior sit side by side dissecting plausible AI mistakes together.

![Four-gate training ladder protecting junior judgment in the AI era](../assets/en/styles/ink/diag08_junior_skill_ladder.webp)
*Figure 8-3. As AI absorbs routine entry-level execution, teams deliberately protect the next generation's judgment through four gates: AI-free onboarding, blank-page design first, unaided explanation, and Socratic tutoring*

---

## 8.4 A Shared Team Charter You Can Adopt Tomorrow—and Two Ready Prompts

You do not need a corporate AI task force or a forty-page governance binder to build a healthy team culture.
Spend twenty minutes at tomorrow's weekly meeting aligning on four concrete clauses on half a page, and half the secrecy and slop grenades disappear on the spot.

| Team Charter Clause | Everyday Behavior on the Ground | Organizational Bottleneck It Prevents |
| :--- | :--- | :--- |
| **1. Open Disclosure Led from the Top** | Managers share their own drafting and editing workflows first; shared docs carry a one-line AI scope note at the top | Secret cyborg hiding and the 10x laziness stigma |
| **2. Comprehension Gate and Fat Cutting** | Senders read every word, cut AI verbosity before sharing, and submit only what they can defend unaided | Slop grenades and decompression-recompression waste |
| **3. Lean Single-Curator Shared Note** | Cap the shared team note at two pages; one editor reviews and prunes 1–2 battle-tested lines every Friday | Ten-author drift, 3% accuracy drop, and 20% cost bloat |
| **4. Hands-On Onboarding and Explanation Gate** | Newcomers draft blank-page outlines first, use AI as a Socratic tutor, and dissect AI errors alongside seniors | 17% comprehension drop and senior pipeline collapse |

Pair that charter with two positive, action-oriented prompts every teammate can run tomorrow morning—even inside a basic Tier 1 chat window.

First, before sharing an AI-assisted analysis or memo with colleagues, separate verified facts from machine inference and strip away the throat-clearing.

> "Before I share this document with my team, sort every claim and figure into three labeled sections: [Fact] for items verified directly against primary source records, [Hypothesis] for interpretations or AI-assisted reasoning, and [Unverified] for points that still need source confirmation. Open at the very top with a three-line executive summary stripped of generic introductory filler."

Second, when a junior teammate—or any practitioner stepping into unfamiliar territory—wants to build judgment rather than borrow a black-box answer, hand AI the role of a Socratic coach.

> "Act as a Socratic coach rather than writing the finished answer for me. Read my rough draft and design intent below, then challenge me with three targeted questions—one at a time—exposing the sharpest logical gaps or edge cases so I can spot and fix them myself."

"Boss, did AI write this?" began as a question laced with suspicion and stigma.
When a team discloses openly, backs every document with human comprehension, compounds individual fixes into a lean shared notebook, and deliberately guards the practice ground where juniors learn to hold the scalpel, the meaning of that question transforms.
It stops being an accusation about who typed the words and becomes a shared standard of craft: do we truly understand this, have we verified it together, and are we leaving the next person sharper than we found them?
That is the moment individual delegation matures into organizational capability.

---

[← Previous: Chapter 7. "Don't Ask One Agent to Do Everything"](./07_multi_agent_orchestration.md) | [Contents](./README.md) | [Next: Chapter 9. Monday Through Friday →](./09_five_roles_in_practice.md)
